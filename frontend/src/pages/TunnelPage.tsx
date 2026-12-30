import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2, Warehouse, X } from 'lucide-react';
import { api } from '../api/client';
import type { TunnelDto } from '../types/api';

export const TunnelPage: React.FC = () => {
  const [tunnels, setTunnels] = useState<TunnelDto[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadTunnels = async () => {
    try {
      setTunnels(await api.getTunnels());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tunnels.');
    }
  };

  useEffect(() => {
    loadTunnels();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      if (editingId !== null) {
        await api.updateTunnel(editingId, name, description || undefined);
        setSuccess('Tunnel updated successfully.');
      } else {
        await api.createTunnel(name, description || undefined);
        setSuccess('Tunnel created successfully.');
      }
      resetForm();
      await loadTunnels();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tunnel.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (tunnel: TunnelDto) => {
    setError(null);
    setSuccess(null);
    setEditingId(tunnel.tunnelId);
    setName(tunnel.name);
    setDescription(tunnel.description ?? '');
  };

  const handleDelete = async (tunnel: TunnelDto) => {
    if (!window.confirm(`Delete tunnel "${tunnel.name}"?`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.deleteTunnel(tunnel.tunnelId);
      if (editingId === tunnel.tunnelId) {
        resetForm();
      }
      setSuccess(`Tunnel "${tunnel.name}" deleted.`);
      await loadTunnels();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete tunnel.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Warehouse size={24} /></div>
          <div>
            <h1 className="page-title">Tunnel</h1>
            <p className="page-subtitle">Manage greenhouse / harvest tunnels</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>
          {editingId !== null ? 'Edit Tunnel' : 'Add Tunnel'}
        </h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label htmlFor="tunnel-name">Name</label>
            <input
              id="tunnel-name"
              className="input"
              placeholder="e.g., Tunnel A1"
              maxLength={150}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="tunnel-description">Description</label>
            <input
              id="tunnel-description"
              className="input"
              placeholder="Optional description"
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            {editingId !== null && (
              <button type="button" className="btn btn-outline" onClick={resetForm}>
                <X size={16} />
                <span>Cancel</span>
              </button>
            )}
            <button type="submit" className="btn btn-dark-green" disabled={loading}>
              {editingId !== null ? <Save size={16} /> : <Plus size={16} />}
              <span>{loading ? 'Saving...' : editingId !== null ? 'Update Tunnel' : 'Add Tunnel'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="card table-card">
        <div className="table-header">
          <div className="table-title">Tunnels ({tunnels.length})</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tunnels.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No tunnels registered yet.
                  </td>
                </tr>
              ) : (
                tunnels.map((t) => (
                  <tr key={t.tunnelId}>
                    <td style={{ fontWeight: 700 }}>{t.name}</td>
                    <td>{t.description || '—'}</td>
                    <td className="num">
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(t)}>
                          <Pencil size={13} />
                          <span>Edit</span>
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDelete(t)}>
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
