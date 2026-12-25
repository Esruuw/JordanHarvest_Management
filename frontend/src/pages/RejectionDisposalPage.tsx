import React, { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../api/client';
import type { GroupDto, RejectionRecordDto } from '../types/api';

export const RejectionDisposalPage: React.FC = () => {
  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [records, setRecords] = useState<RejectionRecordDto[]>([]);
  const [groupId, setGroupId] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const data = await api.getRejections(
        groupId ? Number(groupId) : undefined,
        fromDate || undefined,
        toDate || undefined
      );
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load rejection records.');
    }
  };

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
    load();
  }, []);

  useEffect(() => {
    load();
  }, [groupId, fromDate, toDate]);

  const totalDiscarded = records.reduce((acc, r) => acc + r.rejectedKg, 0);

  const handleExportExcel = () => {
    const rows = records.map((r) => ({
      'Disposal Date': r.disposalDate,
      'Harvest Ref': r.harvestReferenceCode,
      Group: r.groupName,
      Reason: r.reason,
      'Rejected (KG)': Number(r.rejectedKg.toFixed(2)),
      Status: r.isDiscarded ? 'Discarded' : 'Recorded',
    }));

    rows.push({
      'Disposal Date': 'TOTAL',
      'Harvest Ref': '',
      Group: '',
      Reason: '',
      'Rejected (KG)': Number(totalDiscarded.toFixed(2)),
      Status: '',
    });

    const selectedGroupName = groupId
      ? groups.find((g) => g.groupId === Number(groupId))?.groupName ?? `Group ${groupId}`
      : 'All Groups';
    const dateRange = `${fromDate || 'All dates'} to ${toDate || 'All dates'}`;

    const worksheet = XLSX.utils.aoa_to_sheet([
      ['Jordan Harvest Record - Rejection & Disposal History'],
      ['Group', selectedGroupName],
      ['Date range', dateRange],
      [],
    ]);
    XLSX.utils.sheet_add_json(worksheet, rows, { origin: 'A5' });
    worksheet['!cols'] = [
      { wch: 15 },
      { wch: 20 },
      { wch: 22 },
      { wch: 30 },
      { wch: 16 },
      { wch: 12 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Rejection & Disposal');

    const fileSuffix = `${fromDate || 'all'}-to-${toDate || 'all'}`;
    XLSX.writeFile(workbook, `rejection-disposal-${fileSuffix}.xlsx`);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Trash2 size={24} color="#dc2626" /></div>
          <div>
            <h1 className="page-title">Rejection &amp; Disposal History</h1>
            <p className="page-subtitle">
              Rejected herbs are permanently discarded and excluded from usable inventory
            </p>
          </div>
        </div>
        <div className="badge-pill" style={{ background: '#fee2e2', borderColor: '#fecaca' }}>
          <strong style={{ color: '#991b1b' }}>Total Discarded: {totalDiscarded.toFixed(2)} KG</strong>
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
          <div className="table-title">Rejection &amp; Disposal Records</div>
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
                <th>Disposal Date</th>
                <th>Harvest Ref</th>
                <th>Group</th>
                <th>Reason</th>
                <th className="num">Rejected (KG)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No rejection records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.rejectionId}>
                    <td>{r.disposalDate}</td>
                    <td style={{ fontWeight: 700 }}>{r.harvestReferenceCode}</td>
                    <td>{r.groupName}</td>
                    <td>{r.reason}</td>
                    <td className="num text-red">{r.rejectedKg.toFixed(2)}</td>
                    <td>
                      <span className="pill pill-red">{r.isDiscarded ? 'Discarded' : 'Recorded'}</span>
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
