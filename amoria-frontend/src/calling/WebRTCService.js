/**
 * WebRTC Peer-to-Peer Media Service
 * Handles RTCPeerConnection lifecycle, local/remote media tracks,
 * ICE candidates buffering, permissions, and device controls.
 */

const DEFAULT_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export const isSetSinkIdSupported = () => {
  return typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;
};

export const isWebRTCSupported = () => {
  return (
    typeof window !== 'undefined' &&
    typeof window.RTCPeerConnection !== 'undefined' &&
    !!navigator.mediaDevices &&
    !!navigator.mediaDevices.getUserMedia
  );
};

export const applyAudioOutput = async (mediaElement, isSpeakerOn) => {
  if (!mediaElement) return { success: false, supported: false };

  if (isSetSinkIdSupported()) {
    try {
      if (navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioOutputs = devices.filter((d) => d.kind === 'audiooutput');

        if (audioOutputs.length > 1) {
          const speaker = audioOutputs.find((d) =>
            d.label.toLowerCase().includes('speaker') || d.label.toLowerCase().includes('lautsprecher')
          ) || audioOutputs[0];

          const alternate = audioOutputs.find((d) =>
            d.deviceId !== speaker.deviceId
          ) || audioOutputs[audioOutputs.length - 1];

          const chosenDeviceId = isSpeakerOn ? speaker.deviceId : alternate.deviceId;
          await mediaElement.setSinkId(chosenDeviceId);
          return { success: true, supported: true, deviceId: chosenDeviceId };
        } else if (audioOutputs.length === 1) {
          await mediaElement.setSinkId(audioOutputs[0].deviceId || '');
        }
      }
    } catch (err) {
      console.debug('Audio sink selection fallback:', err?.message);
    }
  }

  // Graceful fallback: adjust element volume & muted status
  try {
    mediaElement.muted = !isSpeakerOn;
    mediaElement.volume = isSpeakerOn ? 1.0 : 0.0;
    return { success: true, supported: isSetSinkIdSupported() };
  } catch (err) {
    console.debug('Fallback volume control encountered:', err?.message);
    return { success: false, supported: false };
  }
};

export class WebRTCService {
  constructor({
    iceServers = DEFAULT_ICE_SERVERS,
    onIceCandidate,
    onRemoteStream,
    onConnectionStateChange,
    onError,
  } = {}) {
    this.iceServers = this.cleanIceServers(iceServers);
    this.onIceCandidate = onIceCandidate;
    this.onRemoteStream = onRemoteStream;
    this.onConnectionStateChange = onConnectionStateChange;
    this.onError = onError;

    this.peerConnection = null;
    this.localStream = null;
    this.remoteStream = new MediaStream();
    this.iceCandidateQueue = [];
    this.addedCandidateSignatures = new Set();
    this.isFlushingCandidates = false;
    this.isRemoteDescriptionSet = false;

    this.isAudioMuted = false;
    this.isVideoMuted = false;
  }

  cleanIceServers(servers) {
    if (!Array.isArray(servers) || servers.length === 0) return DEFAULT_ICE_SERVERS;
    return servers.map((srv) => {
      const clean = {
        urls: Array.isArray(srv.urls) ? srv.urls : [srv.urls],
      };
      if (srv.username && String(srv.username).trim()) {
        clean.username = String(srv.username).trim();
      }
      if (srv.credential && String(srv.credential).trim()) {
        clean.credential = String(srv.credential).trim();
      }
      return clean;
    });
  }

  setIceServers(servers) {
    if (servers && servers.length > 0) {
      this.iceServers = this.cleanIceServers(servers);
    }
  }

  /**
   * Acquire local media stream with graceful degradation
   */
  async acquireLocalStream(callType = 'AUDIO') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const err = new Error('Your browser does not support audio/video calling.');
      if (this.onError) this.onError(err.message);
      throw err;
    }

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
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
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
        this.onError('Microphone access is required to place or receive calls.');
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
    this.addedCandidateSignatures.clear();
    this.isFlushingCandidates = false;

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
   * Controlled ICE restart
   */
  async restartIce() {
    if (!this.peerConnection) return null;
    try {
      const offer = await this.peerConnection.createOffer({ iceRestart: true });
      await this.peerConnection.setLocalDescription(offer);
      return this.peerConnection.localDescription;
    } catch (err) {
      console.warn('ICE restart error:', err?.message);
      throw err;
    }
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
   * Add ICE candidate with validation, deduplication, and queue buffering
   */
  async addIceCandidate(candidateData) {
    if (!candidateData || typeof candidateData !== 'object') return;
    if (typeof candidateData.candidate !== 'string') return;

    // Deduplication check
    const sig = `${candidateData.candidate}|${candidateData.sdpMid || ''}|${candidateData.sdpMLineIndex ?? ''}`;
    if (this.addedCandidateSignatures.has(sig)) return;
    this.addedCandidateSignatures.add(sig);

    // If connection is closed or not initialized, safely drop candidate
    if (!this.peerConnection || this.peerConnection.signalingState === 'closed') {
      return;
    }

    if (this.isRemoteDescriptionSet && this.peerConnection.remoteDescription) {
      try {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidateData));
      } catch (err) {
        console.debug('Handled error adding ICE candidate:', err?.message);
      }
    } else {
      // Buffer until remote description is applied
      this.iceCandidateQueue.push(candidateData);
    }
  }

  async flushBufferedIceCandidates() {
    if (!this.peerConnection || !this.isRemoteDescriptionSet || !this.peerConnection.remoteDescription) return;
    if (this.isFlushingCandidates) return;
    this.isFlushingCandidates = true;

    try {
      while (this.iceCandidateQueue.length > 0) {
        const candidateData = this.iceCandidateQueue.shift();
        try {
          await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidateData));
        } catch (err) {
          console.debug('Handled error flushing ICE candidate:', err?.message);
        }
      }
    } finally {
      this.isFlushingCandidates = false;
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

    if (this.remoteStream) {
      this.remoteStream.getTracks().forEach((track) => {
        try { track.stop(); } catch (_) {}
      });
      this.remoteStream = new MediaStream();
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

    this.iceCandidateQueue = [];
    this.addedCandidateSignatures.clear();
    this.isFlushingCandidates = false;
    this.isRemoteDescriptionSet = false;
    this.isAudioMuted = false;
    this.isVideoMuted = false;
  }
}

export default WebRTCService;
