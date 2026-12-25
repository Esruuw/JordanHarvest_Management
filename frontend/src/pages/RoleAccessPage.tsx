import React, { useEffect, useState } from 'react';
import { BarChart3, Check, Crown, KeyRound, Leaf, Pencil, RefreshCw, Save, ShieldCheck, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AuditLogDto, RoleDto, UserDto } from '../types/api';

const permissions = [
  { name: 'Dashboard & production reports', description: 'View analytics and production summaries', roles: ['System Administrator', 'Harvest Registrar', 'Supervisor', 'Management'] },
  { name: 'View groups and baskets', description: 'Browse group and basket records', roles: ['System Administrator', 'Harvest Registrar', 'Processing Registrar', 'Supervisor', 'Management'] },
  { name: 'Manage groups', description: 'Create, update, activate, and deactivate groups', roles: ['System Administrator'] },
  { name: 'Manage baskets', description: 'Create, update, and delete baskets', roles: ['System Administrator', 'Harvest Registrar', 'Processing Registrar', 'Supervisor', 'Management'] },
  { name: 'Register harvest', description: 'Record new harvest data', roles: ['System Administrator', 'Harvest Registrar'] },
  { name: 'View harvest history', description: 'Review harvest records', roles: ['System Administrator', 'Harvest Registrar', 'Processing Registrar', 'Supervisor', 'Management'] },
  { name: 'Pending processing', description: 'View harvested lots waiting for processing', roles: ['System Administrator', 'Harvest Registrar', 'Processing Registrar', 'Supervisor', 'Management'] },
  { name: 'Register cleaning', description: 'Record cleaning and sorting results', roles: ['System Administrator', 'Processing Registrar'] },
  { name: 'View processing history', description: 'Review cleaning and sorting records', roles: ['System Administrator', 'Harvest Registrar', 'Processing Registrar', 'Supervisor', 'Management'] },
  { name: 'Rejection and disposal', description: 'View records; record disposal as authorized', roles: ['System Administrator', 'Processing Registrar', 'Supervisor'] },
  { name: 'Users and role assignment', description: 'Create users and assign system roles', roles: ['System Administrator'] },
  { name: 'Audit logs', description: 'Review system activity history', roles: ['System Administrator', 'Supervisor'] },
] as const;

const rolePresentation: Record<string, { shortName: string; tone: string; icon: React.ElementType }> = {
  'System Administrator': { shortName: 'Administrator', tone: 'admin', icon: Crown },
  'Harvest Registrar': { shortName: 'Harvest Registrar', tone: 'harvest', icon: Leaf },
  'Processing Registrar': { shortName: 'Processing Registrar', tone: 'processing', icon: KeyRound },
  Supervisor: { shortName: 'Supervisor', tone: 'supervisor', icon: ShieldCheck },
  Management: { shortName: 'Management', tone: 'management', icon: BarChart3 },
};

export const RoleAccessPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [savingRoles, setSavingRoles] = useState(false);
  const [permissionOverrides, setPermissionOverrides] = useState<Record<string, boolean>>({});
  const [savingPermissions, setSavingPermissions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [roleData, userData, auditData] = await Promise.all([
        api.getRoles(),
        api.getUsers(),
        api.getAuditLogs(undefined, 100),
      ]);
      setRoles(roleData);
      setPermissionOverrides(Object.fromEntries(roleData.flatMap((role) => permissions.map((permission) =>
        [`${permission.name}:${role.roleId}`, role.permissions?.includes(permission.name)
          ?? permission.roles.some((roleName) => roleName === role.roleName)] as const))));
      setUsers(userData);
      setLogs(auditData.filter((log) => log.action === 'AssignUserRoles' || log.action === 'CreateUser').slice(0, 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load role access data.');
    } finally {
      setLoading(false);
    }
  };

  const savePermissions = async () => {
    setSavingPermissions(true);
    setError(null);
    try {
      await Promise.all(roles.map((role) => api.saveRolePermissions(
        role.roleId,
        permissions.filter((permission) => permissionOverrides[`${permission.name}:${role.roleId}`]).map((permission) => permission.name),
      )));
      await Promise.all([load(), refreshUser()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role access.');
    } finally {
      setSavingPermissions(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const openRoleEditor = (user: UserDto) => {
    setEditingUser(user);
    setSelectedRoleIds(roles.filter((role) => user.roles.includes(role.roleName)).map((role) => role.roleId));
  };

  const saveUserRoles = async () => {
    if (!editingUser) return;
    setSavingRoles(true);
    setError(null);
    try {
      await api.assignRoles(editingUser.userId, selectedRoleIds);
      setEditingUser(null);
      await Promise.all([load(), refreshUser()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user roles.');
    } finally {
      setSavingRoles(false);
    }
  };

  const visibleUsers = selectedRoleFilter
    ? users.filter((user) => user.roles.includes(selectedRoleFilter))
    : users;

  return (
    <div className="role-access-page">
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><ShieldCheck size={24} /></div>
          <div>
            <h1 className="page-title">Role Access</h1>
            <p className="page-subtitle">Role permissions, assigned users, and recent role changes.</p>
          </div>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert">Loading roles, users, and audit activity…</div>}

      {!loading && !error && (
        <>
          <div className="role-access-summary">
            {roles.map((role) => {
              const presentation = rolePresentation[role.roleName] ?? { shortName: role.roleName, tone: 'management', icon: KeyRound };
              const Icon = presentation.icon;
              const assignedUsers = users.filter((user) => user.roles.includes(role.roleName));
              const activeUsers = assignedUsers.filter((user) => user.isActive).length;
              return (
                <button
                  type="button"
                  className={`role-summary-card ${presentation.tone} ${selectedRoleFilter === role.roleName ? 'selected' : ''}`}
                  key={role.roleId}
                  onClick={() => setSelectedRoleFilter((current) => current === role.roleName ? null : role.roleName)}
                  aria-pressed={selectedRoleFilter === role.roleName}
                  title={`Click to ${selectedRoleFilter === role.roleName ? 'show all users' : `filter users by ${role.roleName}`}`}
                >
                  <Icon size={20} />
                  <div>
                    <strong>{presentation.shortName}</strong>
                    <span>{activeUsers} active · {assignedUsers.length} assigned</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="card role-access-card">
            <div className="role-access-table-wrap">
              <table className="role-access-table">
                <thead>
                  <tr>
                    <th className="role-task-heading">Task / Feature</th>
                    {roles.map((role) => {
                      const presentation = rolePresentation[role.roleName] ?? { shortName: role.roleName, tone: 'management', icon: KeyRound };
                      const Icon = presentation.icon;
                      return (
                        <th className={`role-column ${presentation.tone}`} key={role.roleId}>
                          <Icon size={17} />
                          <span>{presentation.shortName}</span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {permissions.map((permission) => (
                    <tr key={permission.name}>
                      <td className="role-task-cell">
                        <strong>{permission.name}</strong>
                        <span>{permission.description}</span>
                      </td>
                      {roles.map((role) => {
                        const key = `${permission.name}:${role.roleId}`;
                        const allowed = permissionOverrides[key] ?? false;
                        return (
                          <td className="role-check-cell" key={role.roleId}>
                            <button
                              type="button"
                              className="role-permission-toggle"
                              aria-label={`${permission.name} for ${role.roleName}: ${allowed ? 'allowed' : 'not allowed'}. Click to toggle`}
                              aria-pressed={allowed}
                              title={`Toggle ${permission.name} for ${role.roleName}`}
                              onClick={() => setPermissionOverrides((current) => ({ ...current, [key]: !allowed }))}
                            >
                              {allowed ? <span className="role-allowed"><Check size={13} strokeWidth={3} /></span> : <X size={17} className="role-denied" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="role-access-note">
              <Users size={17} />
              <span>Click a permission and save access to update the role grants. Register Cleaning checks these saved grants when submitting a batch.</span>
            </div>
            <div className="role-permission-save-row">
              <span>Save permission changes to the database.</span>
              <button type="button" className="btn btn-dark-green" onClick={() => void savePermissions()} disabled={savingPermissions}>
                <Save size={15} /> {savingPermissions ? 'Saving…' : 'Save access'}
              </button>
            </div>
          </div>

          <div className="role-access-data-grid">
            <section className="card table-card">
              <div className="table-header">
                <div className="table-title">{selectedRoleFilter ? `Users with ${selectedRoleFilter} (${visibleUsers.length})` : `Users (${users.length})`}</div>
                {selectedRoleFilter && <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedRoleFilter(null)}>Clear filter</button>}
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>User</th><th>Assigned roles</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {visibleUsers.length === 0 ? (
                      <tr><td colSpan={4} className="role-empty">{selectedRoleFilter ? 'No users have this role.' : 'No users returned by the backend.'}</td></tr>
                    ) : visibleUsers.map((user) => (
                      <tr key={user.userId}>
                        <td><strong>{user.fullName}</strong><span className="role-user-name">@{user.username}</span></td>
                        <td>{user.roles.length ? user.roles.join(', ') : 'Unassigned'}</td>
                        <td><span className={`pill ${user.isActive ? 'pill-green' : 'pill-gray'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td><button type="button" className="btn btn-outline btn-sm" onClick={() => openRoleEditor(user)}><Pencil size={13} /> Edit roles</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card table-card">
              <div className="table-header"><div className="table-title">Recent Role Activity</div></div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Timestamp (UTC)</th><th>User</th><th>Activity</th></tr></thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr><td colSpan={3} className="role-empty">No recent user or role changes found in the audit log.</td></tr>
                    ) : logs.map((log) => (
                      <tr key={log.logId}>
                        <td style={{ whiteSpace: 'nowrap' }}>{new Date(log.createdAt).toLocaleString(undefined, { timeZone: 'UTC' })}</td>
                        <td>{log.username ?? 'System'}</td>
                        <td><strong>{log.action}</strong><span className="role-activity-details">{log.details}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {editingUser && (
            <div className="role-editor-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !savingRoles) setEditingUser(null); }}>
              <section className="card role-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="role-editor-title">
                <div className="role-editor-heading">
                  <div>
                    <h2 id="role-editor-title">Edit user roles</h2>
                    <p>{editingUser.fullName} (@{editingUser.username})</p>
                  </div>
                  <button type="button" className="logout-btn role-editor-close" aria-label="Close role editor" onClick={() => setEditingUser(null)} disabled={savingRoles}><X size={18} /></button>
                </div>
                <div className="role-editor-options">
                  {roles.map((role) => (
                    <label key={role.roleId}>
                      <input
                        type="checkbox"
                        checked={selectedRoleIds.includes(role.roleId)}
                        onChange={() => setSelectedRoleIds((current) => current.includes(role.roleId)
                          ? current.filter((id) => id !== role.roleId)
                          : [...current, role.roleId])}
                      />
                      <span><strong>{role.roleName}</strong>{role.description && <small>{role.description}</small>}</span>
                    </label>
                  ))}
                </div>
                <div className="role-editor-actions">
                  <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)} disabled={savingRoles}>Cancel</button>
                  <button type="button" className="btn btn-dark-green" onClick={() => void saveUserRoles()} disabled={savingRoles}>
                    <Save size={15} /> {savingRoles ? 'Saving…' : 'Save roles'}
                  </button>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
};
