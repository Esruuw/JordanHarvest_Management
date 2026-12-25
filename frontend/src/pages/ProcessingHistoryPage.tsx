import React, { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { api } from '../api/client';
import type { GroupDto, ProcessingRecordDto } from '../types/api';

export const ProcessingHistoryPage: React.FC = () => {
  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [records, setRecords] = useState<ProcessingRecordDto[]>([]);
  const [groupId, setGroupId] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const data = await api.getProcessings(
        groupId ? Number(groupId) : undefined,
        fromDate || undefined,
        toDate || undefined
      );
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load processing history.');
    }
  };

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
    load();
  }, []);

  useEffect(() => {
    load();
  }, [groupId, fromDate, toDate]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><ClipboardList size={24} /></div>
          <div>
            <h1 className="page-title">Processing History</h1>
            <p className="page-subtitle">Cleaning &amp; sorting batches with efficiency and rejection metrics</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card period-bar">
        <div className="period-controls">
          <div className="period-field">
            <label>Group</label>
            <select className="select" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">All Groups</option>
              {groups.map((g) => (
                <option key={g.groupId} value={g.groupId}>{g.groupName}</option>
              ))}
            </select>
          </div>
          <div className="period-field">
            <label>From</label>
            <input type="date" className="date-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="period-field">
            <label>To</label>
            <input type="date" className="date-input" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card table-card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Batch</th>
                <th>Date</th>
                <th>Harvest Ref</th>
                <th>Group</th>
                <th>Registrar</th>
                <th className="num">Clean (KG)</th>
                <th className="num">Rejected (KG)</th>
                <th className="num">Efficiency</th>
                <th className="num">Rejection Rate</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No processing batches found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.processingId}>
                    <td style={{ fontWeight: 700 }}>PRC-{String(r.processingId).padStart(4, '0')}</td>
                    <td>{r.processingDate}</td>
                    <td>{r.harvestReferenceCode}</td>
                    <td>{r.groupName}</td>
                    <td>{r.recordedByName}</td>
                    <td className="num text-green">{r.cleanKg.toFixed(2)}</td>
                    <td className="num text-red">{r.rejectedKg.toFixed(2)}</td>
                    <td className="num">
                      <span className="pill pill-green">{r.cleaningEfficiencyPercent.toFixed(1)}%</span>
                    </td>
                    <td className="num">
                      <span className="pill pill-red">{r.rejectionRatePercent.toFixed(1)}%</span>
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
