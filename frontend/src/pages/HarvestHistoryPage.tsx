import React, { useEffect, useState } from 'react';
import { Clock, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../api/client';
import type { GroupDto, HarvestRecordDto } from '../types/api';

export const HarvestHistoryPage: React.FC = () => {
  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [records, setRecords] = useState<HarvestRecordDto[]>([]);
  const [groupId, setGroupId] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const data = await api.getHarvests(
        groupId ? Number(groupId) : undefined,
        fromDate || undefined,
        toDate || undefined
      );
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load harvest history.');
    }
  };

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
    load();
  }, []);

  useEffect(() => {
    load();
  }, [groupId, fromDate, toDate]);

  const handleExportExcel = () => {
    const rows = records.map((r) => ({
      Reference: r.referenceCode,
      Date: r.harvestDate,
      Group: r.groupName,
      Tunnel: r.tunnel ?? '',
      Registrar: r.recordedByName,
      'Harvested (KG)': Number(r.totalKg.toFixed(2)),
      'Processed (KG)': Number(r.processedKg.toFixed(2)),
      'Pending (KG)': Number(r.remainingKg.toFixed(2)),
      Status: r.remainingKg > 0 ? 'Pending' : 'Completed',
    }));

    const totalHarvested = records.reduce((sum, r) => sum + r.totalKg, 0);
    const totalProcessed = records.reduce((sum, r) => sum + r.processedKg, 0);
    const totalPending = records.reduce((sum, r) => sum + r.remainingKg, 0);

    rows.push({
      Reference: 'TOTAL',
      Date: '',
      Group: '',
      Tunnel: '',
      Registrar: '',
      'Harvested (KG)': Number(totalHarvested.toFixed(2)),
      'Processed (KG)': Number(totalProcessed.toFixed(2)),
      'Pending (KG)': Number(totalPending.toFixed(2)),
      Status: '',
    });

    const selectedGroupName = groupId
      ? groups.find((g) => g.groupId === Number(groupId))?.groupName ?? `Group ${groupId}`
      : 'All Groups';
    const dateRange = `${fromDate || 'All dates'} to ${toDate || 'All dates'}`;

    const worksheet = XLSX.utils.aoa_to_sheet([
      ['Jordan Harvest Record - Harvest History'],
      ['Group', selectedGroupName],
      ['Date range', dateRange],
      [],
    ]);
    XLSX.utils.sheet_add_json(worksheet, rows, { origin: 'A5' });
    worksheet['!cols'] = [
      { wch: 20 },
      { wch: 14 },
      { wch: 22 },
      { wch: 18 },
      { wch: 22 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
      { wch: 12 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Harvest History');

    const fileSuffix = `${fromDate || 'all'}-to-${toDate || 'all'}`;
    XLSX.writeFile(workbook, `harvest-history-${fileSuffix}.xlsx`);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Clock size={24} /></div>
          <div>
            <h1 className="page-title">Harvest History</h1>
            <p className="page-subtitle">All registered group harvest transactions</p>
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
        <div className="table-header">
          <div className="table-title">Harvest Transactions</div>
          <button
            type="button"
            className="btn btn-emerald btn-sm"
            onClick={handleExportExcel}
            disabled={records.length === 0}
          >
            <Download size={14} />
            <span>Export Excel</span>
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Date</th>
                <th>Group</th>
                <th>Tunnel</th>
                <th>Registrar</th>
                <th className="num">Harvested (KG)</th>
                <th className="num">Processed (KG)</th>
                <th className="num">Pending (KG)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No harvest records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.harvestId}>
                    <td style={{ fontWeight: 700 }}>{r.referenceCode}</td>
                    <td>{r.harvestDate}</td>
                    <td>{r.groupName}</td>
                    <td>{r.tunnel || '—'}</td>
                    <td>{r.recordedByName}</td>
                    <td className="num">{r.totalKg.toFixed(2)}</td>
                    <td className="num text-green">{r.processedKg.toFixed(2)}</td>
                    <td className="num text-amber">{r.remainingKg.toFixed(2)}</td>
                    <td>
                      <span className={`pill ${r.remainingKg > 0 ? 'pill-amber' : 'pill-green'}`}>
                        {r.remainingKg > 0 ? 'Pending' : 'Completed'}
                      </span>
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
