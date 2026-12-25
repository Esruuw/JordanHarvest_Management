import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AuditLogDto, RoleDto, UserDto } from '../types/api';

function utcDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const UsersAuditPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const isAdmin = hasPermission('Users and role assignment');
  const canViewAuditLogs = hasPermission('Audit logs');

  const [users, setUsers] = useState<UserDto[]>([]);
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [auditDate, setAuditDate] = useState(() => utcDateString(new Date()));
  const [visibleLogCount, setVisibleLogCount] = useState(10);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const [auditData, userAndRoleData] = await Promise.all([
        canViewAuditLogs ? api.getAuditLogs(undefined, 500, auditDate, auditDate) : Promise.resolve([]),
        isAdmin ? Promise.all([api.getUsers(), api.getRoles()]) : Promise.resolve(null),
      ]);
      setLogs(auditData);
      if (userAndRoleData) {
        setUsers(userAndRoleData[0]);
        setRoles(userAndRoleData[1]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load administration data.');
    }
  };

  useEffect(() => {
    setVisibleLogCount(10);
    load();
  }, [auditDate]);

  const toggleRole = (roleId: number) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await api.createUser(username, fullName, password, selectedRoleIds);
      setUsername('');
      setFullName('');
      setPassword('');
      setSelectedRoleIds([]);
      setSuccess('User created successfully.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><ShieldCheck size={24} /></div>
          <div>
            <h1 className="page-title">Users, Roles &amp; Audit Trail</h1>
            <p className="page-subtitle">Role-based access control and system transaction accountability</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {isAdmin && (
        <div className="split-grid" style={{ marginBottom: 16 }}>
          <div className="card">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Create System User</h3>
            <form onSubmit={handleCreateUser} className="form-grid">
              <div className="form-field">
                <label>Username</label>
                <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <div className="form-field">
                <label>Full Name</label>
                <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="form-field full">
                <label>Password</label>
                <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
              </div>
              <div className="form-field full">
                <label>Roles</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {roles.map((r) => (
                    <label key={r.roleId} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500 }}>
                      <input
                        type="checkbox"
                        checked={selectedRoleIds.includes(r.roleId)}
                        onChange={() => toggleRole(r.roleId)}
                      />
                      {r.roleName}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-dark-green">
                  <UserPlus size={15} /> Create User
                </button>
              </div>
            </form>
          </div>

          <div className="card table-card">
            <div className="table-header">
              <div className="table-title">System Users ({users.length})</div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Full Name</th>
                    <th>Roles</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.userId}>
                      <td style={{ fontWeight: 700 }}>{u.username}</td>
                      <td>{u.fullName}</td>
                      <td>{u.roles.join(', ') || '—'}</td>
                      <td>
                        <span className={`pill ${u.isActive ? 'pill-green' : 'pill-gray'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {canViewAuditLogs && (
      <div className="card table-card">
        <div className="table-header">
          <div className="table-title">Audit Logs for Selected Day ({logs.length})</div>
          <div className="period-field">
            <label htmlFor="audit-date">Day (UTC)</label>
            <input
              id="audit-date"
              type="date"
              className="date-input"
              value={auditDate}
              onChange={(e) => setAuditDate(e.target.value)}
            />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Timestamp (UTC)</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No audit logs recorded for this day.
                  </td>
                </tr>
              ) : (
                logs.slice(0, visibleLogCount).map((l) => (
                  <tr key={l.logId}>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(l.createdAt).toLocaleString(undefined, { timeZone: 'UTC' })}</td>
                    <td style={{ fontWeight: 600 }}>{l.username ?? 'System'}</td>
                    <td><span className="pill pill-gray">{l.action}</span></td>
                    <td>{l.entityName ? `${l.entityName} #${l.entityId}` : '—'}</td>
                    <td>{l.details ?? '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {logs.length > visibleLogCount && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 14 }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setVisibleLogCount((count) => Math.min(count + 10, logs.length))}
            >
              See more ({logs.length - visibleLogCount} remaining)
            </button>
          </div>
        )}
      </div>
      )}
    </div>
  );
};
