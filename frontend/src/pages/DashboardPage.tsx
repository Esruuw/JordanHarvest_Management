import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  Leaf,
  Play,
  Plus,
  RefreshCw,
  Scale,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import type {
  GroupProductionReportDto,
  HarvestRecordDto,
  ProcessingRecordDto,
} from '../types/api';
import type { NavPage } from '../types/navigation';

interface DashboardPageProps {
  onNavigate: (page: NavPage) => void;
}

function formatKg(val: number): string {
  return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 29);

  const [fromDate, setFromDate] = useState<string>(toIsoDate(thirtyDaysAgo));
  const [toDate, setToDate] = useState<string>(toIsoDate(today));
  const [todayHarvestKg, setTodayHarvestKg] = useState<number>(0);
  const [groupSummary, setGroupSummary] = useState<GroupProductionReportDto[]>([]);
  const [recentHarvests, setRecentHarvests] = useState<HarvestRecordDto[]>([]);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [recentProcessings, setRecentProcessings] = useState<ProcessingRecordDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const todayIso = toIsoDate(new Date());
      const [daily, comparison, harvests, pending, processings] = await Promise.all([
        api.getDailyReport(todayIso),
        api.getGroupComparison(fromDate, toDate),
        api.getHarvests(undefined, fromDate, toDate),
        api.getPendingHarvests(),
        api.getProcessings(undefined, fromDate, toDate),
      ]);

      setTodayHarvestKg(daily.totalHarvestedKg);
      setGroupSummary(comparison);
      setRecentHarvests(harvests.slice(0, 4));
      setPendingCount(pending.length);
      setRecentProcessings(processings.slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [fromDate, toDate]);

  const periodHarvested = groupSummary.reduce((acc, g) => acc + g.totalHarvestedKg, 0);
  const periodClean = groupSummary.reduce((acc, g) => acc + g.totalCleanKg, 0);
  const periodRejected = groupSummary.reduce((acc, g) => acc + g.totalRejectedKg, 0);
  const periodProcessed = periodClean + periodRejected;
  const periodPending = groupSummary.reduce((acc, g) => acc + g.pendingProcessingKg, 0);

  const efficiencyPct = periodProcessed > 0 ? (periodClean / periodProcessed) * 100 : 0;
  const rejectionPct = periodProcessed > 0 ? (periodRejected / periodProcessed) * 100 : 0;

  const topGroup = [...groupSummary].sort((a, b) => b.totalCleanKg - a.totalCleanKg)[0];
  const formattedToday = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon">
            <Leaf size={26} />
          </div>
          <div>
            <h1 className="page-title">Production Dashboard</h1>
            <p className="page-subtitle">
              Daily and selected-period group harvest, cleaning efficiency, and rejection overview
            </p>
          </div>
        </div>

        <div className="header-badges">
          <div className="badge-pill">
            <Scale size={16} color="#15803d" />
            <div>
              <strong>UNIT: KILOGRAMS (KG)</strong>
              <small>Group-based monitoring only</small>
            </div>
          </div>
          <div className="badge-pill">
            <Calendar size={16} color="#15803d" />
            <strong>{formattedToday}</strong>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Dashboard Period Bar */}
      <div className="card period-bar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
            <Calendar size={16} color="#15803d" />
            <span>Dashboard Period</span>
          </div>
          <div className="period-controls">
            <div className="period-field">
              <label htmlFor="from-date">From</label>
              <input
                id="from-date"
                type="date"
                className="date-input"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="period-field">
              <label htmlFor="to-date">To</label>
              <input
                id="to-date"
                type="date"
                className="date-input"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <div className="period-range-tag" onClick={loadDashboard} style={{ cursor: 'pointer' }}>
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
              <span>{fromDate} to {toDate}</span>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-dark-green"
            onClick={() => onNavigate('register-harvest')}
          >
            <Plus size={16} />
            <span>Register Harvest</span>
          </button>
          <button
            type="button"
            className="btn btn-emerald"
            onClick={() => onNavigate('pending-processing')}
          >
            <Play size={14} />
            <span>Process Pending ({pendingCount})</span>
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('reports')}
          >
            <Scale size={15} />
            <span>Compare All Groups</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card green">
          <div className="kpi-label">Today&apos;s Harvested</div>
          <div className="kpi-value">{formatKg(todayHarvestKg)} KG</div>
          <div className="kpi-meta">Selected period: {formatKg(periodHarvested)} KG</div>
        </div>

        <div className="kpi-card blue">
          <div className="kpi-label">Period Clean Accepted</div>
          <div className="kpi-value">{formatKg(periodClean)} KG</div>
          <div className="kpi-meta">Efficiency: {efficiencyPct.toFixed(2)}%</div>
          <div className="kpi-bar">
            <div className="kpi-bar-fill blue" style={{ width: `${Math.min(100, efficiencyPct)}%` }} />
          </div>
        </div>

        <div className="kpi-card pink">
          <div className="kpi-label">Period Rejected / Discarded</div>
          <div className="kpi-value">{formatKg(periodRejected)} KG</div>
          <div className="kpi-meta">Rejection rate: {rejectionPct.toFixed(2)}%</div>
          <div className="kpi-bar">
            <div className="kpi-bar-fill red" style={{ width: `${Math.min(100, rejectionPct)}%` }} />
          </div>
        </div>

        <div className="kpi-card amber">
          <div className="kpi-label">Pending Processing Queue</div>
          <div className="kpi-value">{formatKg(periodPending)} KG</div>
          <div className="kpi-meta">{pendingCount} batch(es) awaiting sorting</div>
        </div>
      </div>

      {/* Top Clean-Production Group Banner */}
      <div className="top-group-banner">
        <div className="top-group-left">
          <Users size={22} color="#15803d" />
          <div>
            <div className="top-group-title">Top Clean-Production Group (Selected Period)</div>
            <div className="top-group-name">
              {topGroup && topGroup.totalCleanKg > 0 ? topGroup.groupName : 'No clean production recorded yet'}
            </div>
          </div>
        </div>
        <div className="top-group-right">
          {topGroup ? `${formatKg(topGroup.totalCleanKg)} KG Clean Herbs` : '0.00 KG Clean Herbs'}
        </div>
      </div>

      {/* Group Production Summary Table */}
      <div className="card table-card">
        <div className="table-header">
          <div className="table-title">
            <BarChart3 size={17} color="#15803d" />
            <span>Group Production Summary ({fromDate} to {toDate})</span>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Group</th>
                <th className="num">Harvested</th>
                <th className="num">Processed</th>
                <th className="num">Clean</th>
                <th className="num">Rejected</th>
                <th className="num">Pending</th>
                <th className="num">Efficiency</th>
              </tr>
            </thead>
            <tbody>
              {groupSummary.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No group production data available for this period.
                  </td>
                </tr>
              ) : (
                groupSummary.map((g) => (
                  <tr key={g.groupId}>
                    <td style={{ fontWeight: 600 }}>
                      GRP-{String(g.groupId).padStart(3, '0')} · {g.groupName}
                    </td>
                    <td className="num">{formatKg(g.totalHarvestedKg)}</td>
                    <td className="num">{formatKg(g.totalProcessedKg)}</td>
                    <td className="num text-green">{formatKg(g.totalCleanKg)}</td>
                    <td className="num text-red">{formatKg(g.totalRejectedKg)}</td>
                    <td className="num text-amber">{formatKg(g.pendingProcessingKg)}</td>
                    <td className="num" style={{ fontWeight: 600 }}>
                      {g.cleaningEfficiencyPercent.toFixed(1)}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity Split Grid */}
      <div className="split-grid">
        <div className="card">
          <div className="table-header" style={{ padding: '0 0 12px 0', marginBottom: 4 }}>
            <div className="table-title">
              <Clock size={16} color="#15803d" />
              <span>Recent Harvest Transactions</span>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('harvest-history')}>
              View All →
            </button>
          </div>
          {recentHarvests.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13 }}>No harvest transactions in this period.</p>
          ) : (
            recentHarvests.map((h) => (
              <div key={h.harvestId} className="recent-item">
                <div className="recent-main">
                  <div className="recent-title">
                    {h.referenceCode} · {h.groupName}
                  </div>
                  <div className="recent-sub">
                    {h.harvestDate} · By {h.recordedByName}
                  </div>
                </div>
                <div className="recent-right">
                  <span className={`pill ${h.remainingKg > 0 ? 'pill-amber' : 'pill-green'}`}>
                    {h.remainingKg > 0 ? 'Pending' : 'Processed'}
                  </span>
                  <strong style={{ fontSize: 14 }}>{formatKg(h.totalKg)} KG</strong>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="table-header" style={{ padding: '0 0 12px 0', marginBottom: 4 }}>
            <div className="table-title">
              <Sparkles size={16} color="#15803d" />
              <span>Recent Cleaning &amp; Sorting Batches</span>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('processing-history')}>
              View All →
            </button>
          </div>
          {recentProcessings.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13 }}>No cleaning batches recorded in this period.</p>
          ) : (
            recentProcessings.map((p) => (
              <div key={p.processingId} className="recent-item">
                <div className="recent-main">
                  <div className="recent-title">
                    PRC-{String(p.processingId).padStart(4, '0')} · {p.groupName}
                  </div>
                  <div className="recent-sub">
                    {p.processingDate} · Harvest {p.harvestReferenceCode}
                  </div>
                </div>
                <div className="recent-right" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className="pill pill-green">
                    Clean: {formatKg(p.cleanKg)} KG ({p.cleaningEfficiencyPercent.toFixed(0)}%)
                  </span>
                  <span className="pill pill-red">
                    Rejected: {formatKg(p.rejectedKg)} KG ({p.rejectionRatePercent.toFixed(0)}%)
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

