import React, { useState, useEffect, useRef } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import jsQR from 'jsqr';
import {
  QrCode,
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Users,
  Search,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { meetupApi } from '../../api/meetupApi';
import { useToast } from '../../context/ToastContext';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Buttons';
import '../../styles/meetups.css';

export const AdminCheckInPage = () => {
  const { id } = useParams();
  const toast = useToast();

  const [meetup, setMeetup] = useState(null);
  const [loading, setLoading] = useState(true);

  // Camera & Scanner State
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);
  const scanningLock = useRef(false);

  // Manual Entry State
  const [manualCode, setManualCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  // Scan Result State
  const [scanResult, setScanResult] = useState(null);
  const [recentScans, setRecentScans] = useState([]);

  // Load Meetup Information
  const fetchMeetup = async () => {
    try {
      const res = await meetupApi.getAdminMeetupDetail(id);
      if (res.data?.data) {
        setMeetup(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load meetup', err);
      toast.error('Could not load event detail');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetup();
  }, [id]);

  // Start Camera Stream
  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.play();
        scanLoop();
      }
    } catch (err) {
      console.error('Camera access denied or unavailable', err);
      toast.warning('Camera access unavailable. You can use manual ticket code entry below.');
      setCameraActive(false);
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    setCameraActive(false);
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Continuous QR Scan Loop using jsQR
  const scanLoop = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code && code.data && !scanningLock.current) {
        scanningLock.current = true;
        handleCheckIn({ qrPayload: code.data, method: 'QR_SCAN' });
        // Release lock after 2.5 seconds to prevent spam
        setTimeout(() => {
          scanningLock.current = false;
        }, 2500);
      }
    }

    animationFrameId.current = requestAnimationFrame(scanLoop);
  };

  // Process Check-in API Call
  const handleCheckIn = async (data) => {
    setVerifying(true);
    try {
      const res = await meetupApi.checkIn(id, data);
      const result = res.data?.data;
      setScanResult(result);

      if (result.success) {
        toast.success(`Entry Verified: ${result.attendeeName}!`);
        // Beep or sound if available
      } else {
        toast.error(`Check-in Alert: ${result.message}`);
      }

      setRecentScans((prev) => [
        { ...result, timestamp: new Date().toLocaleTimeString() },
        ...prev.slice(0, 19),
      ]);
      fetchMeetup(); // Refresh capacity counts
    } catch (err) {
      console.error('Check-in error', err);
      const msg = err.response?.data?.message || 'Check-in validation failed';
      setScanResult({
        success: false,
        status: 'ERROR',
        message: msg,
      });
      toast.error(msg);
    } finally {
      setVerifying(false);
      setManualCode('');
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleCheckIn({ ticketNumber: manualCode.trim().toUpperCase(), method: 'MANUAL_ENTRY' });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div className="spinner-romantic" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--color-text-secondary)' }}>Opening Entrance Gate Console...</p>
      </div>
    );
  }

  const checkedInCount = meetup?.totalCapacity ? meetup.totalCapacity - meetup.remainingCapacity : 0;

  return (
    <div style={{ padding: '24px 20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Back & Title Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <NavLink to="/admin/meetups" style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center' }}>
            <ArrowLeft size={18} />
          </NavLink>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: '800', margin: 0, color: 'var(--color-text-primary)' }}>
              Entrance Check-In Gate
            </h1>
            <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              {meetup?.title} ({meetup?.city})
            </div>
          </div>
        </div>

        <NavLink to={`/admin/meetups/${id}/attendees`}>
          <SecondaryButton size="sm" icon={Users}>
            View Attendees Roster
          </SecondaryButton>
        </NavLink>
      </div>

      {/* Real-time Result Banner */}
      {scanResult && (
        <div
          style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '20px',
            backgroundColor: scanResult.success ? '#EBFBEE' : '#FFF5F5',
            border: `1.5px solid ${scanResult.success ? '#2D8A66' : '#E03131'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            animation: 'scaleIn 0.2s ease-out',
          }}
        >
          {scanResult.success ? (
            <CheckCircle2 size={32} color="#2D8A66" style={{ flexShrink: 0 }} />
          ) : (
            <XCircle size={32} color="#E03131" style={{ flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '16px', fontWeight: '800', color: scanResult.success ? '#2D8A66' : '#C92A2A' }}>
              {scanResult.message}
            </div>
            {scanResult.attendeeName && (
              <div style={{ fontSize: '13px', color: 'var(--color-text-primary)', marginTop: '4px' }}>
                Attendee: <strong>{scanResult.attendeeName}</strong> ({scanResult.ticketTypeName || 'Standard Pass'})
              </div>
            )}
            {scanResult.ticketNumber && (
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>
                Ticket: {scanResult.ticketNumber}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Camera Viewfinder */}
      <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', marginBottom: '24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Camera size={18} color="var(--color-primary)" /> Live QR Camera Scanner
          </h2>
          <button
            onClick={cameraActive ? stopCamera : startCamera}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: cameraActive ? '#FFF5F5' : 'var(--color-primary-soft)',
              color: cameraActive ? '#E03131' : 'var(--color-primary)',
              fontWeight: '600',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            {cameraActive ? <CameraOff size={14} /> : <Camera size={14} />}
            {cameraActive ? 'Turn Off Camera' : 'Turn On Camera'}
          </button>
        </div>

        {cameraActive ? (
          <div className="checkin-viewfinder-wrap">
            <video ref={videoRef} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <div className="checkin-viewfinder-overlay">
              <div className="checkin-scan-target" />
            </div>
          </div>
        ) : (
          <div
            onClick={startCamera}
            style={{
              padding: '40px 20px',
              background: 'var(--color-surface, #F8F7F5)',
              borderRadius: 'var(--radius-xl)',
              border: '2px dashed var(--color-border)',
              cursor: 'pointer',
            }}
          >
            <QrCode size={48} color="var(--color-primary)" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              Click to Activate Camera
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
              Position attendee's Let's Meet QR Pass inside the viewfinder to verify entrance.
            </div>
          </div>
        )}
      </div>

      {/* Manual Fallback Entry */}
      <div style={{ background: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <KeyRound size={18} color="var(--color-accent-gold, #C5A059)" /> Manual Ticket Code Entry
        </h2>
        <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter AMR-TK-XXXX code..."
            style={{ flex: 1, padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '14px', outline: 'none', fontFamily: 'monospace' }}
          />
          <PrimaryButton type="submit" loading={verifying} disabled={!manualCode.trim()}>
            Verify Entry
          </PrimaryButton>
        </form>
      </div>

      {/* Recent Session Scans */}
      {recentScans.length > 0 && (
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '12px', color: 'var(--color-text-secondary)' }}>
            Recent Activity in this Session
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recentScans.map((scan, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: '#FAF9F6',
                  fontSize: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {scan.success ? (
                    <CheckCircle2 size={14} color="#2D8A66" />
                  ) : (
                    <XCircle size={14} color="#E03131" />
                  )}
                  <strong>{scan.attendeeName || scan.ticketNumber || 'Scanned Pass'}</strong>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>({scan.status})</span>
                </div>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>{scan.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCheckInPage;
