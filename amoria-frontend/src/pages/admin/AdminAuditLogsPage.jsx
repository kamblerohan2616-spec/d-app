import React, { useState, useEffect } from 'react';
import { FileText, Download } from 'lucide-react';
import api from '../../api/client';
import adminApi from '../../api/adminApi';
import { SecondaryButton } from '../../components/ui/Buttons';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';

export const AdminAuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/audit-logs?page=0&size=50');
      if (res.success && res.data) {
        setLogs(Array.isArray(res.data) ? res.data : res.data.content || []);
      } else {
        setError(res.message || 'Unable to retrieve audit trail.');
      }
    } catch {
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Administrative Audit Trail</h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Immutable records of governance actions, role modifications, and payment verifications.
          </p>
        </div>
        <SecondaryButton
          onClick={() => adminApi.downloadExport('audit-logs')}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Download size={15} />
          <span>Export Audit CSV</span>
        </SecondaryButton>
      </div>

      {loading ? (
        <SkeletonLoader count={4} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchLogs} />
      ) : logs.length === 0 ? (
        <div
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
          }}
        >
          <FileText size={36} color="var(--color-text-tertiary)" style={{ margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '700' }}>No Audit Records Found</h3>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            System audit entries will log here as administrative decisions are recorded.
          </p>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-subtle)',
            overflow: 'hidden',
          }}
        >
          {/* Desktop Table */}
          <div className="admin-audit-desktop" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-canvas)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Timestamp</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Admin Actor</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Action</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Target Entity</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, idx) => (
                  <tr key={log.id || idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-tertiary)' }}>
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: '600' }}>
                      {log.adminEmail || log.actor || 'System'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: 'var(--color-primary-soft)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {log.targetType} #{log.targetId}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>
                      {log.details || log.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="admin-audit-mobile" style={{ padding: '12px', display: 'none', flexDirection: 'column', gap: '12px' }}>
            {logs.map((log, idx) => (
              <div
                key={log.id || idx}
                style={{
                  padding: '14px',
                  backgroundColor: 'var(--color-canvas)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                    }}
                  >
                    {log.action}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                  </span>
                </div>

                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                  <strong>Admin:</strong> {log.adminEmail || log.actor || 'System'}
                </div>

                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                  <strong>Target:</strong> {log.targetType} #{log.targetId}
                </div>

                {log.details && (
                  <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', fontStyle: 'italic', marginTop: '2px' }}>
                    {log.details || log.notes}
                  </div>
                )}
              </div>
            ))}
          </div>

          <style>{`
            @media (max-width: 768px) {
              .admin-audit-desktop { display: none !important; }
              .admin-audit-mobile { display: flex !important; }
            }
          `}</style>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLogsPage;
