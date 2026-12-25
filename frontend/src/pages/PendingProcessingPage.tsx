import React, { useEffect, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import type { HarvestRecordDto } from '../types/api';

interface PendingProcessingPageProps {
  onSelectForCleaning: (harvestId: number) => void;
}

export const PendingProcessingPage: React.FC<PendingProcessingPageProps> = ({ onSelectForCleaning }) => {
  const [records, setRecords] = useState<HarvestRecordDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getPendingHarvests()
      .then(setRecords)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load pending harvests.'));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><Sparkles size={24} /></div>
          <div>
            <h1 className="page-title">Pending Processing Queue</h1>
            <p className="page-subtitle">Harvest records awaiting cleaning and sorting</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card table-card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Harvest Date</th>
                <th>Group</th>
                <th>Registrar</th>
                <th className="num">Total (KG)</th>
                <th className="num">Remaining (KG)</th>
                <th className="num">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    All harvest records have been fully processed.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.harvestId}>
                    <td style={{ fontWeight: 700 }}>{r.referenceCode}</td>
                    <td>{r.harvestDate}</td>
                    <td>{r.groupName}</td>
                    <td>{r.recordedByName}</td>
                    <td className="num">{r.totalKg.toFixed(2)}</td>
                    <td className="num text-amber">{r.remainingKg.toFixed(2)}</td>
                    <td className="num">
                      <button
                        type="button"
                        className="btn btn-emerald btn-sm"
                        onClick={() => onSelectForCleaning(r.harvestId)}
                      >
                        <Play size={13} /> Process
                      </button>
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
