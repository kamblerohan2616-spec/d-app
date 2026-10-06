/**
 * WebRTC Peer-to-Peer Media Service
 * Handles RTCPeerConnection lifecycle, local/remote media tracks,
 * ICE candidates buffering, permissions, and device controls.
 */

const DEFAULT_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export class WebRTCService {
  constructor({
    iceServers = DEFAULT_ICE_SERVERS,
    onIceCandidate,
    onRemoteStream,
    onConnectionStateChange,
    onError,
  } = {}) {
    this.iceServers = iceServers && iceServers.length > 0 ? iceServers : DEFAULT_ICE_SERVERS;
    this.onIceCandidate = onIceCandidate;
    this.onRemoteStream = onRemoteStream;
    this.onConnectionStateChange = onConnectionStateChange;
    this.onError = onError;

    this.peerConnection = null;
    this.localStream = null;
    this.remoteStream = new MediaStream();
    this.iceCandidateQueue = [];
    this.isRemoteDescriptionSet = false;

    this.isAudioMuted = false;
    this.isVideoMuted = false;
  }

  setIceServers(servers) {
    if (servers && servers.length > 0) {
      this.iceServers = servers;
    }
  }

  /**
   * Acquire local media stream with graceful degradation
   */
  async acquireLocalStream(callType = 'AUDIO') {
    const isVideo = callType === 'VIDEO';

    let constraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: isVideo
        ? {
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 },
            facingMode: 'user',
          }
        : false,
    };

    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      return { stream: this.localStream, videoAvailable: isVideo, permissionState: 'granted' };
    } catch (err) {
      console.warn('Initial getUserMedia failed:', err.name, err.message);

      // If video was requested and camera permission failed or device is busy, fallback to audio only
      if (isVideo) {
        try {
          console.info('Attempting audio-only fallback after video acquisition failure');
          this.localStream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true },
            video: false,
          });
          return { stream: this.localStream, videoAvailable: false, permissionState: 'video_denied_audio_granted' };
        } catch (audioErr) {
          console.error('Audio-only fallback also failed:', audioErr);
          if (this.onError) this.onError('Microphone permission denied or device unavailable.');
          throw audioErr;
        }
      }

      if (this.onError) {
        this.onError('Microphone permission denied: ' + (err.message || 'Access blocked'));
      }
      throw err;
    }
  }

  /**
   * Initialize RTCPeerConnection and attach tracks
   */
  initPeerConnection() {
    if (this.peerConnection) {
      this.cleanup();
    }

    const config = {
      iceServers: this.iceServers,
      iceCandidatePoolSize: 2,
    };

    this.peerConnection = new RTCPeerConnection(config);
    this.remoteStream = new MediaStream();
    this.isRemoteDescriptionSet = false;
    this.iceCandidateQueue = [];

    // Track handler
    this.peerConnection.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        event.streams[0].getTracks().forEach((track) => {
          this.remoteStream.addTrack(track);
        });
      } else if (event.track) {
        this.remoteStream.addTrack(event.track);
      }

      if (this.onRemoteStream) {
        this.onRemoteStream(this.remoteStream);
      }
    };

    // ICE Candidate handler
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate && this.onIceCandidate) {
        this.onIceCandidate(event.candidate);
      }
    };

    // Connection state listeners
    this.peerConnection.oniceconnectionstatechange = () => {
      const state = this.peerConnection ? this.peerConnection.iceConnectionState : 'closed';
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(state);
      }
    };

    this.peerConnection.onconnectionstatechange = () => {
      const state = this.peerConnection ? this.peerConnection.connectionState : 'closed';
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(state);
      }
    };

    // Attach local stream tracks to connection
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        this.peerConnection.addTrack(track, this.localStream);
      });
    }

    return this.peerConnection;
  }

  /**
   * Generate SDP Offer
   */
  async createOffer() {
    if (!this.peerConnection) {
      this.initPeerConnection();
    }

    const offerOptions = {
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    };

    const offer = await this.peerConnection.createOffer(offerOptions);
    await this.peerConnection.setLocalDescription(offer);
    return this.peerConnection.localDescription;
  }

  /**
   * Process incoming SDP Offer and generate SDP Answer
   */
  async handleOffer(offer) {
    if (!this.peerConnection) {
      this.initPeerConnection();
    }

    const sessionDesc = new RTCSessionDescription(offer);
    await this.peerConnection.setRemoteDescription(sessionDesc);
    this.isRemoteDescriptionSet = true;
    await this.flushBufferedIceCandidates();

    const answer = await this.peerConnection.createAnswer();
    await this.peerConnection.setLocalDescription(answer);
    return this.peerConnection.localDescription;
  }

  /**
   * Process incoming SDP Answer
   */
  async handleAnswer(answer) {
    if (!this.peerConnection) return;

    const sessionDesc = new RTCSessionDescription(answer);
    await this.peerConnection.setRemoteDescription(sessionDesc);
    this.isRemoteDescriptionSet = true;
    await this.flushBufferedIceCandidates();
  }

  /**
   * Add ICE candidate with queuing to prevent premature add before remote description
   */
  async addIceCandidate(candidateData) {
    if (!candidateData) return;

    const candidate = new RTCIceCandidate(candidateData);

    if (this.peerConnection && this.isRemoteDescriptionSet) {
      try {
        await this.peerConnection.addIceCandidate(candidate);
      } catch (err) {
        console.warn('Error adding ICE candidate:', err);
      }
    } else {
      // Buffer until remote description is set
      this.iceCandidateQueue.push(candidate);
    }
  }

  async flushBufferedIceCandidates() {
    if (!this.peerConnection || !this.isRemoteDescriptionSet) return;

    while (this.iceCandidateQueue.length > 0) {
      const candidate = this.iceCandidateQueue.shift();
      try {
        await this.peerConnection.addIceCandidate(candidate);
      } catch (err) {
        console.warn('Error processing buffered ICE candidate:', err);
      }
    }
  }

  /**
   * Mute / Unmute microphone
   */
  toggleAudio(enabled) {
    if (!this.localStream) return false;
    const audioTracks = this.localStream.getAudioTracks();
    audioTracks.forEach((track) => {
      track.enabled = enabled !== undefined ? enabled : !track.enabled;
    });
    this.isAudioMuted = audioTracks.length > 0 ? !audioTracks[0].enabled : true;
    return !this.isAudioMuted;
  }

  /**
   * Enable / Disable camera video
   */
  toggleVideo(enabled) {
    if (!this.localStream) return false;
    const videoTracks = this.localStream.getVideoTracks();
    videoTracks.forEach((track) => {
      track.enabled = enabled !== undefined ? enabled : !track.enabled;
    });
    this.isVideoMuted = videoTracks.length > 0 ? !videoTracks[0].enabled : true;
    return !this.isVideoMuted;
  }

  /**
   * Clean up all tracks and connections
   */
  cleanup() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        try { track.stop(); } catch (_) {}
      });
      this.localStream = null;
    }

    if (this.peerConnection) {
      try {
        this.peerConnection.ontrack = null;
        this.peerConnection.onicecandidate = null;
        this.peerConnection.oniceconnectionstatechange = null;
        this.peerConnection.onconnectionstatechange = null;
        this.peerConnection.close();
      } catch (_) {}
      this.peerConnection = null;
    }

    this.remoteStream = new MediaStream();
    this.iceCandidateQueue = [];
    this.isRemoteDescriptionSet = false;
    this.isAudioMuted = false;
    this.isVideoMuted = false;
  }
}

export default WebRTCService;
