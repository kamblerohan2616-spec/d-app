import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, Download } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import { SecondaryButton } from '../../components/ui/Buttons';
import { SkeletonLoader, ErrorState } from '../../components/ui/Feedback';

export const AdminUsersPage = () => {
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async (pageIdx = page, searchQuery = search) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getUsers(pageIdx, 15, searchQuery);
      if (res.success && res.data) {
        if (Array.isArray(res.data)) {
          setUsers(res.data);
          setTotalPages(1);
        } else if (res.data.content) {
          setUsers(res.data.content);
          setTotalPages(res.data.totalPages || 1);
        }
      } else {
        setError(res.message || 'Unable to retrieve user directory.');
      }
    } catch {
      setError('Connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page, search);
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchUsers(0, search);
  };

  const handleToggleStatus = async (userItem) => {
    const userId = userItem.id || userItem.userId;
    const newStatus = userItem.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';

    setUpdatingId(userId);
    try {
      const res = await adminApi.updateUserStatus(userId, newStatus);
      if (res.success) {
        toast.success(`User status changed to ${newStatus}.`);
        setUsers((prev) =>
          prev.map((u) => ((u.id || u.userId) === userId ? { ...u, status: newStatus } : u))
        );
      } else {
        toast.error(res.message || 'Failed to update user status.');
      }
    } catch {
      toast.error('Network error.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800' }}>Member Directory</h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Inspect authenticated member accounts, identity status, and account suspension controls.
          </p>
        </div>
        <SecondaryButton
          onClick={() => adminApi.downloadExport('users')}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Download size={15} />
          <span>Export Users CSV</span>
        </SecondaryButton>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', maxWidth: '440px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email or name..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 12px 0 38px',
              fontSize: '13px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              outline: 'none',
              backgroundColor: '#FFFFFF',
            }}
          />
        </div>
        <SecondaryButton type="submit" size="sm">Search</SecondaryButton>
      </form>

      {/* Users Table */}
      {loading ? (
        <SkeletonLoader count={4} type="card" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchUsers(page, search)} />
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
          {/* Desktop Table View */}
          <div className="admin-users-desktop" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-canvas)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Member</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Role</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Status</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Verification</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: 'var(--color-text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                      No members matched criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const userId = u.id || u.userId;
                    const name = u.firstName ? `${u.firstName} ${u.lastName || ''}`.trim() : u.email;
                    const isActive = u.status === 'ACTIVE';

                    return (
                      <tr key={userId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '600', color: 'var(--color-text-primary)' }}>{name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{u.email}</div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ fontSize: '12px', fontWeight: '600' }}>
                            {u.role?.replace('ROLE_', '') || 'MEMBER'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: isActive ? 'var(--color-success-soft)' : 'var(--color-danger-soft)',
                              color: isActive ? 'var(--color-success)' : 'var(--color-danger)',
                            }}
                          >
                            {u.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {u.isVerified ? (
                            <span style={{ color: 'var(--color-accent-gold)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <CheckCircle size={14} /> Verified
                            </span>
                          ) : (
                            <span style={{ color: 'var(--color-text-tertiary)' }}>Unverified</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <SecondaryButton
                            onClick={() => handleToggleStatus(u)}
                            disabled={updatingId === userId}
                            size="sm"
                            style={isActive ? { color: 'var(--color-danger)' } : { color: 'var(--color-success)' }}
                          >
                            {isActive ? 'Suspend' : 'Activate'}
                          </SecondaryButton>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="admin-users-mobile" style={{ padding: '12px', display: 'none', flexDirection: 'column', gap: '12px' }}>
            {users.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: '13px' }}>
                No members matched criteria.
              </div>
            ) : (
              users.map((u) => {
                const userId = u.id || u.userId;
                const name = u.firstName ? `${u.firstName} ${u.lastName || ''}`.trim() : u.email;
                const isActive = u.status === 'ACTIVE';

                return (
                  <div
                    key={userId}
                    style={{
                      padding: '14px',
                      backgroundColor: 'var(--color-canvas)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--color-text-primary)' }}>{name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{u.email}</div>
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isActive ? 'var(--color-success-soft)' : 'var(--color-danger-soft)',
                          color: isActive ? 'var(--color-success)' : 'var(--color-danger)',
                        }}
                      >
                        {u.status || 'ACTIVE'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      <span>Role: <strong>{u.role?.replace('ROLE_', '') || 'MEMBER'}</strong></span>
                      <span>
                        {u.isVerified ? (
                          <span style={{ color: 'var(--color-accent-gold)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle size={13} /> Verified
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-text-tertiary)' }}>Unverified</span>
                        )}
                      </span>
                    </div>

                    <div style={{ marginTop: '6px' }}>
                      <SecondaryButton
                        onClick={() => handleToggleStatus(u)}
                        disabled={updatingId === userId}
                        size="sm"
                        style={{ width: '100%', ...(isActive ? { color: 'var(--color-danger)' } : { color: 'var(--color-success)' }) }}
                      >
                        {isActive ? 'Suspend Member Account' : 'Activate Member Account'}
                      </SecondaryButton>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <style>{`
            @media (max-width: 768px) {
              .admin-users-desktop { display: none !important; }
              .admin-users-mobile { display: flex !important; }
            }
          `}</style>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', padding: '14px' }}>
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: '#FFFFFF', cursor: 'pointer' }}
              >
                Previous
              </button>
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: '#FFFFFF', cursor: 'pointer' }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
