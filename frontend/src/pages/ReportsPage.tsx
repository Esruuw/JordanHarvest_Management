import React, { useEffect, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../api/client';
import type { GroupDto, GroupProductionReportDto, TunnelDto } from '../types/api';

type ReportTab = 'daily' | 'range' | 'comparison';

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export const ReportsPage: React.FC = () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);

  const [tab, setTab] = useState<ReportTab>('range');
  const [groups, setGroups] = useState<GroupDto[]>([]);
  const [tunnels, setTunnels] = useState<TunnelDto[]>([]);
  const [groupId, setGroupId] = useState<string>('');
  const [tunnelId, setTunnelId] = useState<string>('');
  const [date, setDate] = useState<string>(toIsoDate(now));
  const [fromDate, setFromDate] = useState<string>(toIsoDate(thirtyDaysAgo));
  const [toDate, setToDate] = useState<string>(toIsoDate(now));

  const [totals, setTotals] = useState({ harvested: 0, clean: 0, rejected: 0, efficiency: 0, rejection: 0 });
  const [breakdown, setBreakdown] = useState<GroupProductionReportDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    const selectedGroupId = groupId ? Number(groupId) : undefined;
    const selectedTunnelId = tunnelId ? Number(tunnelId) : undefined;
    try {
      if (tab === 'daily') {
        const r = await api.getDailyReport(date, selectedGroupId, selectedTunnelId);
        setTotals({
          harvested: r.totalHarvestedKg,
          clean: r.totalCleanKg,
          rejected: r.totalRejectedKg,
          efficiency: r.cleaningEfficiencyPercent,
          rejection: r.rejectionRatePercent,
        });
        setBreakdown(r.groupBreakdown);
      } else {
        const list = await api.getGroupComparison(
          fromDate || undefined,
          toDate || undefined,
          selectedGroupId,
          selectedTunnelId
        );
        const h = list.reduce((a, g) => a + g.totalHarvestedKg, 0);
        const c = list.reduce((a, g) => a + g.totalCleanKg, 0);
        const r = list.reduce((a, g) => a + g.totalRejectedKg, 0);
        const p = c + r;
        setTotals({
          harvested: h,
          clean: c,
          rejected: r,
          efficiency: p > 0 ? (c / p) * 100 : 0,
          rejection: p > 0 ? (r / p) * 100 : 0,
        });
        setBreakdown(list);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load report.');
    }
  };

  useEffect(() => {
    api.getGroups().then(setGroups).catch(() => {});
    api.getTunnels().then(setTunnels).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [tab, date, fromDate, toDate, groupId, tunnelId]);

  const handleExportExcel = () => {
    const exportBreakdown = breakdown.filter((g) => {
      if (groupId && g.groupId !== Number(groupId)) return false;
      if (!tunnelId) return true;

      const selectedTunnelName = tunnels.find((t) => t.tunnelId === Number(tunnelId))?.name;
      return Boolean(selectedTunnelName && g.tunnel?.split(',').some(
        (name) => name.trim().toLocaleLowerCase() === selectedTunnelName.toLocaleLowerCase()
      ));
    });
    const selectedGroupName = groupId
      ? groups.find((g) => g.groupId === Number(groupId))?.groupName ?? `Group ${groupId}`
      : 'All Groups';
    const selectedTunnelName = tunnelId
      ? tunnels.find((t) => t.tunnelId === Number(tunnelId))?.name ?? `Tunnel ${tunnelId}`
      : 'All Tunnels';
    const reportPeriod = tab === 'daily'
      ? `Date: ${date}`
      : `Date range: ${fromDate || 'All dates'} to ${toDate || 'All dates'}`;
    const reportType = tab === 'daily' ? 'Daily Report' : tab === 'range' ? 'Date Range Report' : 'Group Comparison Report';

    const exportTotals = {
      harvested: exportBreakdown.reduce((sum, g) => sum + g.totalHarvestedKg, 0),
      clean: exportBreakdown.reduce((sum, g) => sum + g.totalCleanKg, 0),
      rejected: exportBreakdown.reduce((sum, g) => sum + g.totalRejectedKg, 0),
    };
    const totalProcessed = exportTotals.clean + exportTotals.rejected;
    const totalPending = exportBreakdown.reduce((sum, g) => sum + g.pendingProcessingKg, 0);
    const totalEfficiency = totalProcessed > 0 ? (exportTotals.clean / totalProcessed) * 100 : 0;
    const totalRejectionRate = totalProcessed > 0 ? (exportTotals.rejected / totalProcessed) * 100 : 0;

    const sheetRows: (string | number)[][] = [
      ['Jordan Harvest Record Production Report'],
      ['Report type', reportType],
      ['Group', selectedGroupName],
      ['Tunnel', selectedTunnelName],
      ['Reporting period', reportPeriod],
      [],
      [
        'Group',
        'Tunnel',
        'Harvested (KG)',
        'Processed (KG)',
        'Clean (KG)',
        'Rejected (KG)',
        'Pending (KG)',
        'Efficiency (%)',
        'Rejection Rate (%)',
      ],
      ...exportBreakdown.map((g) => [
        g.groupName,
        g.tunnel?.trim() || (tunnelId ? selectedTunnelName : '—'),
        Number(g.totalHarvestedKg.toFixed(2)),
        Number(g.totalProcessedKg.toFixed(2)),
        Number(g.totalCleanKg.toFixed(2)),
        Number(g.totalRejectedKg.toFixed(2)),
        Number(g.pendingProcessingKg.toFixed(2)),
        Number(g.cleaningEfficiencyPercent.toFixed(1)),
        Number(g.rejectionRatePercent.toFixed(1)),
      ]),
      [
        'TOTAL',
        '',
        Number(exportTotals.harvested.toFixed(2)),
        Number(totalProcessed.toFixed(2)),
        Number(exportTotals.clean.toFixed(2)),
        Number(exportTotals.rejected.toFixed(2)),
        Number(totalPending.toFixed(2)),
        Number(totalEfficiency.toFixed(1)),
        Number(totalRejectionRate.toFixed(1)),
      ],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(sheetRows);
    worksheet['!cols'] = [
      { wch: 24 },
      { wch: 20 },
      { wch: 16 },
      { wch: 16 },
      { wch: 14 },
      { wch: 15 },
      { wch: 14 },
      { wch: 15 },
      { wch: 18 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Group-Wise Breakdown');

    const fileSuffix = tab === 'daily' ? date : `${fromDate || 'all'}-to-${toDate || 'all'}`;
    XLSX.writeFile(workbook, `production-report-${fileSuffix}.xlsx`);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><BarChart3 size={24} /></div>
          <div>
            <h1 className="page-title">Production Reports &amp; Analytics</h1>
            <p className="page-subtitle">Daily, date-range, and group-wise production comparisons</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card period-bar">
        <div className="action-buttons">
          {(['daily', 'range', 'comparison'] as ReportTab[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`btn ${tab === t ? 'btn-dark-green' : 'btn-outline'}`}
              onClick={() => setTab(t)}
            >
              {t === 'daily' && 'Daily Report'}
              {t === 'range' && 'Date Range'}
              {t === 'comparison' && 'Group Comparison'}
            </button>
          ))}
        </div>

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
            <label>Tunnel</label>
            <select className="select" value={tunnelId} onChange={(e) => setTunnelId(e.target.value)}>
              <option value="">All Tunnels</option>
              {tunnels.map((t) => (
                <option key={t.tunnelId} value={t.tunnelId}>{t.name}</option>
              ))}
            </select>
          </div>
          {tab === 'daily' ? (
            <div className="period-field">
              <label>Date</label>
              <input type="date" className="date-input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          ) : (
            <>
              <div className="period-field">
                <label>From</label>
                <input type="date" className="date-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              </div>
              <div className="period-field">
                <label>To</label>
                <input type="date" className="date-input" value={toDate} onChange={(e) => setToDate(e.target.value)} />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card green">
          <div className="kpi-label">Total Harvested</div>
          <div className="kpi-value">{totals.harvested.toFixed(2)} KG</div>
        </div>
        <div className="kpi-card blue">
          <div className="kpi-label">Total Clean Accepted</div>
          <div className="kpi-value">{totals.clean.toFixed(2)} KG</div>
          <div className="kpi-meta">Efficiency: {totals.efficiency.toFixed(2)}%</div>
        </div>
        <div className="kpi-card pink">
          <div className="kpi-label">Total Rejected / Discarded</div>
          <div className="kpi-value">{totals.rejected.toFixed(2)} KG</div>
          <div className="kpi-meta">Rejection rate: {totals.rejection.toFixed(2)}%</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-label">Active Groups Reported</div>
          <div className="kpi-value">{breakdown.length}</div>
        </div>
      </div>

      <div className="card table-card">
        <div className="table-header">
          <div className="table-title">Group-Wise Breakdown</div>
          <button
            type="button"
            className="btn btn-emerald btn-sm"
            onClick={handleExportExcel}
            disabled={breakdown.length === 0}
          >
            <Download size={14} />
            <span>Export Excel</span>
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Group</th>
                <th>Tunnel</th>
                <th className="num">Harvested (KG)</th>
                <th className="num">Processed (KG)</th>
                <th className="num">Clean (KG)</th>
                <th className="num">Rejected (KG)</th>
                <th className="num">Pending (KG)</th>
                <th className="num">Efficiency</th>
                <th className="num">Rejection Rate</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((g) => (
                <tr key={g.groupId}>
                  <td style={{ fontWeight: 700 }}>{g.groupName}</td>
                  <td>{g.tunnel || '—'}</td>
                  <td className="num">{g.totalHarvestedKg.toFixed(2)}</td>
                  <td className="num">{g.totalProcessedKg.toFixed(2)}</td>
                  <td className="num text-green">{g.totalCleanKg.toFixed(2)}</td>
                  <td className="num text-red">{g.totalRejectedKg.toFixed(2)}</td>
                  <td className="num text-amber">{g.pendingProcessingKg.toFixed(2)}</td>
                  <td className="num">{g.cleaningEfficiencyPercent.toFixed(1)}%</td>
                  <td className="num">{g.rejectionRatePercent.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
