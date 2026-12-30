import React, { useEffect, useState } from 'react';
import { Calculator, Leaf, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import type { BasketDto, GroupDto, HarvestRecordDto, TunnelDto } from '../types/api';

interface BasketRowState {
  basket: BasketDto;
  selected: boolean;
  weight: string;
}

export const RegisterHarvestPage: React.FC = () => {
  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [tunnels, setTunnels] = useState<TunnelDto[]>([]);
  const [basketRows, setBasketRows] = useState<BasketRowState[]>([]);
  const [groupId, setGroupId] = useState<number>(0);
  const [harvestDate, setHarvestDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [tunnelId, setTunnelId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [created, setCreated] = useState<HarvestRecordDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    Promise.all([api.getGroups(true), api.getBaskets(), api.getTunnels()])
      .then(([groupList, basketList, tunnelList]) => {
        setGroups(groupList);
        setTunnels(tunnelList);
        if (groupList.length > 0) setGroupId(groupList[0].groupId);
        if (tunnelList.length > 0) setTunnelId(String(tunnelList[0].tunnelId));
        setBasketRows(
          basketList.map((basket) => ({
            basket,
            selected: false,
            weight: '',
          }))
        );
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load form options.');
      });
  }, []);

  const allSelected = basketRows.length > 0 && basketRows.every((r) => r.selected);

  const toggleSelectAll = () => {
    const next = !allSelected;
    setBasketRows((prev) => prev.map((r) => ({ ...r, selected: next })));
  };

  const toggleRow = (basketId: number) => {
    setBasketRows((prev) =>
      prev.map((r) => (r.basket.basketId === basketId ? { ...r, selected: !r.selected } : r))
    );
  };

  const updateWeight = (basketId: number, weight: string) => {
    setBasketRows((prev) =>
      prev.map((r) =>
        r.basket.basketId === basketId
          ? { ...r, weight, selected: weight.trim() !== '' && Number(weight) > 0 ? true : r.selected }
          : r
      )
    );
  };

  const clearRow = (basketId: number) => {
    setBasketRows((prev) =>
      prev.map((r) => (r.basket.basketId === basketId ? { ...r, selected: false, weight: '' } : r))
    );
  };

  const totalHarvestedKg = basketRows.reduce((sum, r) => {
    if (!r.selected) return sum;
    const val = parseFloat(r.weight);
    return sum + (Number.isNaN(val) || val < 0 ? 0 : val);
  }, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreated(null);
    setLoading(true);
    try {
      const selectedBaskets = basketRows
        .filter((r) => r.selected)
        .map((r) => ({
          basketId: r.basket.basketId,
          weightKg: parseFloat(r.weight),
        }));

      if (selectedBaskets.length === 0) {
        throw new Error('Please select at least one basket.');
      }

      if (selectedBaskets.some((b) => Number.isNaN(b.weightKg) || b.weightKg <= 0)) {
        throw new Error('Every selected basket must have a weight greater than zero.');
      }

      const record = await api.createHarvest(
        groupId,
        harvestDate,
        selectedBaskets,
        tunnelId ? Number(tunnelId) : undefined,
        notes || undefined
      );
      setCreated(record);
      setBasketRows((prev) => prev.map((r) => ({ ...r, selected: false, weight: '' })));
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register harvest.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Leaf size={24} /></div>
          <div>
            <h1 className="page-title">Register Daily Harvest</h1>
            <p className="page-subtitle">Record group-level harvested herb quantity in Kilograms (KG)</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {created && (
        <div className="alert alert-success">
          Harvest registered: <strong>{created.referenceCode}</strong> — {created.groupName} ({created.totalKg.toFixed(2)} KG on {created.harvestDate}).
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          {/* 1. Agricultural Group & Harvest Date */}
          <div className="form-grid" style={{ marginBottom: 18 }}>
            <div className="form-field">
              <label htmlFor="harvest-group">Agricultural Group</label>
              <select
                id="harvest-group"
                className="select"
                value={groupId}
                onChange={(e) => setGroupId(Number(e.target.value))}
                required
              >
                {groups.map((g) => (
                  <option key={g.groupId} value={g.groupId}>
                    {g.groupName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="harvest-date">Harvest Date</label>
              <input
                id="harvest-date"
                type="date"
                className="input"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="harvest-tunnel">Tunnel</label>
              <select
                id="harvest-tunnel"
                className="select"
                value={tunnelId}
                onChange={(e) => setTunnelId(e.target.value)}
              >
                {tunnels.length === 0 ? (
                  <option value="">No tunnels registered — add one on the Tunnel page</option>
                ) : (
                  <>
                    <option value="">Select tunnel...</option>
                    {tunnels.map((t) => (
                      <option key={t.tunnelId} value={t.tunnelId}>
                        {t.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>

          {/* 2 & 3. Baskets Selection & Individual Weights */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontWeight: 700, fontSize: 14.5 }}>
            <ShoppingBasket size={18} color="#15803d" />
            <span>Baskets</span>
          </div>

          <div className="card table-card" style={{ marginBottom: 16 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 42 }}>
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all baskets"
                        style={{ accentColor: '#15803d', width: 16, height: 16, cursor: 'pointer' }}
                      />
                    </th>
                    <th>Basket</th>
                    <th style={{ width: 240 }}>Weight (KG)</th>
                    <th className="num" style={{ width: 90 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {basketRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                        No baskets available. Add baskets from the Basket page first.
                      </td>
                    </tr>
                  ) : (
                    basketRows.map((row) => (
                      <tr key={row.basket.basketId}>
                        <td>
                          <input
                            type="checkbox"
                            checked={row.selected}
                            onChange={() => toggleRow(row.basket.basketId)}
                            aria-label={`Select ${row.basket.name}`}
                            style={{ accentColor: '#15803d', width: 16, height: 16, cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ fontWeight: 600 }}>{row.basket.name}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              className="input"
                              style={{
                                width: '100%',
                                borderTopRightRadius: 0,
                                borderBottomRightRadius: 0,
                                padding: '7px 10px',
                              }}
                              placeholder="0.00"
                              value={row.weight}
                              onChange={(e) => updateWeight(row.basket.basketId, e.target.value)}
                            />
                            <span
                              style={{
                                padding: '7px 10px',
                                background: '#f1f5f9',
                                border: '1px solid #c9d9ce',
                                borderLeft: 'none',
                                borderTopRightRadius: 10,
                                borderBottomRightRadius: 10,
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: '#475569',
                              }}
                            >
                              KG
                            </span>
                          </div>
                        </td>
                        <td className="num">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            title="Clear basket"
                            onClick={() => clearRow(row.basket.basketId)}
                          >
                            <Trash2 size={14} color="#64748b" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Total Harvested Quantity Summary */}
          <div
            style={{
              background: '#e9f5ed',
              border: '1px solid #cde2d4',
              borderRadius: 12,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14 }}>
              <Calculator size={18} color="#15803d" />
              <span>Total Harvested Quantity</span>
            </div>
            <div
              style={{
                background: '#15803d',
                color: '#ffffff',
                padding: '7px 18px',
                borderRadius: 10,
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              {totalHarvestedKg.toFixed(2)} KG
            </div>
          </div>

          {/* 5. Optional Notes & Submit */}
          <div className="form-field" style={{ marginBottom: 16 }}>
            <label htmlFor="harvest-notes">Notes (optional)</label>
            <textarea
              id="harvest-notes"
              className="textarea"
              rows={2}
              placeholder="Field conditions or batch remarks..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-dark-green"
              disabled={loading || groupId === 0 || totalHarvestedKg <= 0}
            >
              <Plus size={16} />
              <span>{loading ? 'Saving...' : 'Register Harvest'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
