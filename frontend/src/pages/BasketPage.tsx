import React, { useEffect, useState } from 'react';
import { Package, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import type { BasketDto } from '../types/api';

export const BasketPage: React.FC = () => {
  const [baskets, setBaskets] = useState<BasketDto[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadBaskets = async () => {
    try {
      setBaskets(await api.getBaskets());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load baskets.');
    }
  };

  useEffect(() => {
    loadBaskets();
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
        await api.updateBasket(editingId, name, description || undefined);
        setSuccess('Basket updated successfully.');
      } else {
        await api.createBasket(name, description || undefined);
        setSuccess('Basket created successfully.');
      }
      resetForm();
      await loadBaskets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save basket.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (basket: BasketDto) => {
    setError(null);
    setSuccess(null);
    setEditingId(basket.basketId);
    setName(basket.name);
    setDescription(basket.description ?? '');
  };

  const handleDelete = async (basket: BasketDto) => {
    if (!window.confirm(`Delete basket "${basket.name}"?`)) {
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.deleteBasket(basket.basketId);
      if (editingId === basket.basketId) {
        resetForm();
      }
      setSuccess(`Basket "${basket.name}" deleted.`);
      await loadBaskets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete basket.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Package size={24} /></div>
          <div>
            <h1 className="page-title">Basket</h1>
            <p className="page-subtitle">Manage harvest baskets</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>
          {editingId !== null ? 'Edit Basket' : 'Add Basket'}
        </h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label htmlFor="basket-name">Name</label>
            <input
              id="basket-name"
              className="input"
              placeholder="e.g., Standard Crate 25KG"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="basket-description">Description</label>
            <input
              id="basket-description"
              className="input"
              placeholder="Optional description"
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
              <span>{loading ? 'Saving...' : editingId !== null ? 'Update Basket' : 'Add Basket'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="card table-card">
        <div className="table-header">
          <div className="table-title">Baskets ({baskets.length})</div>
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
              {baskets.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No baskets registered yet.
                  </td>
                </tr>
              ) : (
                baskets.map((b) => (
                  <tr key={b.basketId}>
                    <td style={{ fontWeight: 700 }}>{b.name}</td>
                    <td>{b.description || '—'}</td>
                    <td className="num">
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleEdit(b)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ color: '#dc2626', borderColor: '#fecaca' }}
                          onClick={() => handleDelete(b)}
                        >
                          <Trash2 size={13} /> Delete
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
