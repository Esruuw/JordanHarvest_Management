import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Save, UserPlus, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { GroupDto, MemberDto } from '../types/api';

export const GroupsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const isAdmin = hasPermission('Manage groups');

  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupDto | null>(null);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [editingGroup, setEditingGroup] = useState<GroupDto | null>(null);
  const [editingMember, setEditingMember] = useState<MemberDto | null>(null);
  const [editMemberName, setEditMemberName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadGroups = async () => {
    try {
      const list = await api.getGroups();
      setGroups(list);
      if (selectedGroup) {
        const updated = list.find((g) => g.groupId === selectedGroup.groupId) ?? null;
        setSelectedGroup(updated);
      } else if (list.length > 0) {
        setSelectedGroup(list[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load groups.');
    }
  };

  const loadMembers = async (groupId: number) => {
    try {
      setMembers(await api.getMembers(groupId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load members.');
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  useEffect(() => {
    if (selectedGroup) {
      loadMembers(selectedGroup.groupId);
    }
  }, [selectedGroup?.groupId]);

  const resetGroupForm = () => {
    setNewGroupName('');
    setNewGroupDesc('');
    setShowCreateGroup(false);
    setEditingGroup(null);
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      if (editingGroup) {
        await api.updateGroup(
          editingGroup.groupId,
          newGroupName,
          newGroupDesc || undefined,
          editingGroup.isActive
        );
        setSuccess('Agricultural group updated.');
      } else {
        await api.createGroup(newGroupName, newGroupDesc || undefined);
        setSuccess('Agricultural group created.');
      }
      resetGroupForm();
      await loadGroups();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save group.');
    }
  };

  const handleStartEditGroup = (group: GroupDto) => {
    setError(null);
    setSuccess(null);
    setEditingGroup(group);
    setNewGroupName(group.groupName);
    setNewGroupDesc(group.description ?? '');
    setShowCreateGroup(true);
  };

  const handleStartEditMember = (member: MemberDto) => {
    setEditingMember(member);
    setEditMemberName(member.fullName);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setError(null);
    setSuccess(null);
    try {
      await api.updateMember(
        editingMember.memberId,
        editingMember.groupId,
        editMemberName,
        editingMember.isActive
      );
      setEditingMember(null);
      setEditMemberName('');
      setSuccess('Member updated.');
      await loadMembers(editingMember.groupId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update member.');
    }
  };

  const handleToggleMemberActive = async (member: MemberDto) => {
    setError(null);
    try {
      await api.updateMember(member.memberId, member.groupId, member.fullName, !member.isActive);
      await Promise.all([loadMembers(member.groupId), loadGroups()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update member status.');
    }
  };

  const handleToggleActive = async (group: GroupDto) => {
    setError(null);
    try {
      if (group.isActive) {
        await api.deactivateGroup(group.groupId);
      } else {
        await api.activateGroup(group.groupId);
      }
      await loadGroups();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update group status.');
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup) return;
    setError(null);
    setSuccess(null);
    try {
      await api.createMember(selectedGroup.groupId, newMemberName);
      setNewMemberName('');
      setSuccess(`Member added to ${selectedGroup.groupName}.`);
      await Promise.all([loadMembers(selectedGroup.groupId), loadGroups()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add member.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Users size={24} /></div>
          <div>
            <h1 className="page-title">Agricultural Groups &amp; Members</h1>
            <p className="page-subtitle">Manage groups and member rosters (group-based performance only)</p>
          </div>
        </div>
        {isAdmin && !showCreateGroup && (
          <button
            type="button"
            className="btn btn-dark-green"
            onClick={() => {
              setEditingGroup(null);
              setNewGroupName('');
              setNewGroupDesc('');
              setShowCreateGroup(true);
            }}
          >
            <Plus size={16} /> Create Group
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {isAdmin && showCreateGroup && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>
              {editingGroup ? 'Edit Agricultural Group' : 'Add New Agricultural Group'}
            </h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={resetGroupForm}
            >
              <X size={14} /> Cancel
            </button>
          </div>
          <form onSubmit={handleSaveGroup} className="form-grid">
            <div className="form-field">
              <label>Group Name</label>
              <input
                className="input"
                placeholder="e.g., Agricultural Group 7"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Description</label>
              <input
                className="input"
                placeholder="Optional description"
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
              />
            </div>
            <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={resetGroupForm}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-dark-green">
                {editingGroup ? <Save size={16} /> : <Plus size={16} />}
                <span>{editingGroup ? 'Update Group' : 'Create Group'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="split-grid">
        <div className="card table-card">
          <div className="table-header">
            <div className="table-title">Groups ({groups.length})</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Group</th>
                  <th className="num">Members</th>
                  <th>Status</th>
                  {isAdmin && <th className="num">Action</th>}
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr
                    key={g.groupId}
                    onClick={() => setSelectedGroup(g)}
                    style={{
                      cursor: 'pointer',
                      background: selectedGroup?.groupId === g.groupId ? '#eef8f1' : undefined,
                    }}
                  >
                    <td>
                      <div style={{ fontWeight: 700 }}>{g.groupName}</div>
                      {g.description && <div style={{ fontSize: 11.5, color: '#64748b' }}>{g.description}</div>}
                    </td>
                    <td className="num">{g.memberCount}</td>
                    <td>
                      <span className={`pill ${g.isActive ? 'pill-green' : 'pill-gray'}`}>
                        {g.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="num" onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleStartEditGroup(g)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleToggleActive(g)}
                          >
                            {g.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="table-header" style={{ padding: '0 0 12px', marginBottom: 12 }}>
            <div className="table-title">
              Members — {selectedGroup ? selectedGroup.groupName : 'Select a group'}
            </div>
          </div>

          {isAdmin && selectedGroup && (
            <form onSubmit={handleAddMember} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input
                className="input"
                style={{ flex: 1 }}
                placeholder="Member full name"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-emerald btn-sm">
                <UserPlus size={15} /> Add
              </button>
            </form>
          )}

          {members.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13 }}>No members registered in this group yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Status</th>
                    {isAdmin && <th className="num">Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.memberId}>
                      <td style={{ fontWeight: 600 }}>
                        {editingMember?.memberId === m.memberId ? (
                          <form onSubmit={handleSaveMember} style={{ display: 'flex', gap: 6 }}>
                            <input
                              className="input"
                              style={{ padding: '4px 8px', fontSize: 13 }}
                              value={editMemberName}
                              onChange={(e) => setEditMemberName(e.target.value)}
                              required
                            />
                            <button type="submit" className="btn btn-emerald btn-sm">
                              <Save size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setEditingMember(null)}
                            >
                              <X size={12} />
                            </button>
                          </form>
                        ) : (
                          m.fullName
                        )}
                      </td>
                      <td>
                        <span className={`pill ${m.isActive ? 'pill-green' : 'pill-gray'}`}>
                          {m.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="num">
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleStartEditMember(m)}
                            >
                              <Pencil size={12} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleToggleMemberActive(m)}
                            >
                              {m.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
