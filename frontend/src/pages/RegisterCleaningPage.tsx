import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import type { HarvestRecordDto, ProcessingRecordDto } from '../types/api';

interface RegisterCleaningPageProps {
  preselectedHarvestId?: number | null;
}

export const RegisterCleaningPage: React.FC<RegisterCleaningPageProps> = ({ preselectedHarvestId }) => {
  const [pending, setPending] = useState<HarvestRecordDto[]>([]);
  const [harvestId, setHarvestId] = useState<number>(preselectedHarvestId ?? 0);
  const [processingDate, setProcessingDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [cleanKg, setCleanKg] = useState<string>('');
  const [rejectedKg, setRejectedKg] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [created, setCreated] = useState<ProcessingRecordDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadPending = async () => {
    try {
      const list = await api.getPendingHarvests();
      setPending(list);
      if (preselectedHarvestId && list.some((h) => h.harvestId === preselectedHarvestId)) {
        setHarvestId(preselectedHarvestId);
      } else if (list.length > 0 && !list.some((h) => h.harvestId === harvestId)) {
        setHarvestId(list[0].harvestId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pending harvests.');
    }
  };

  useEffect(() => {
    loadPending();
  }, [preselectedHarvestId]);

  const selectedHarvest = pending.find((h) => h.harvestId === harvestId);
  const cleanVal = parseFloat(cleanKg) || 0;
  const rejectedVal = parseFloat(rejectedKg) || 0;
  const totalProcessed = cleanVal + rejectedVal;
  const previewEfficiency = totalProcessed > 0 ? (cleanVal / totalProcessed) * 100 : 0;
  const previewRejection = totalProcessed > 0 ? (rejectedVal / totalProcessed) * 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreated(null);
    setLoading(true);
    try {
      const record = await api.createProcessing(
        harvestId,
        processingDate,
        cleanVal,
        rejectedVal,
        rejectionReason || undefined,
        notes || undefined
      );
      setCreated(record);
      setCleanKg('');
      setRejectedKg('');
      setRejectionReason('');
      setNotes('');
      await loadPending();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record cleaning & sorting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-title-icon"><CheckCircle2 size={24} /></div>
          <div>
            <h1 className="page-title">Register Cleaning &amp; Sorting</h1>
            <p className="page-subtitle">Record accepted clean herbs and rejected/discarded quantities</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {created && (
        <div className="alert alert-success">
          Cleaning batch recorded for <strong>{created.harvestReferenceCode}</strong>: Clean {created.cleanKg.toFixed(2)} KG ({created.cleaningEfficiencyPercent.toFixed(1)}%), Rejected {created.rejectedKg.toFixed(2)} KG ({created.rejectionRatePercent.toFixed(1)}%).
        </div>
      )}

      <div className="card" style={{ maxWidth: 720 }}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <label htmlFor="clean-harvest">Harvest Record (Pending)</label>
            <select
              id="clean-harvest"
              className="select"
              value={harvestId}
              onChange={(e) => setHarvestId(Number(e.target.value))}
              required
            >
              {pending.length === 0 ? (
                <option value={0}>No pending harvest records</option>
              ) : (
                pending.map((h) => (
                  <option key={h.harvestId} value={h.harvestId}>
                    {h.referenceCode} — {h.groupName} ({h.harvestDate}) · Available: {h.remainingKg.toFixed(2)} KG
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="proc-date">Processing Date</label>
            <input
              id="proc-date"
              type="date"
              className="input"
              value={processingDate}
              onChange={(e) => setProcessingDate(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Available Quantity</label>
            <div className="input" style={{ background: '#f8fafc', fontWeight: 700 }}>
              {selectedHarvest ? `${selectedHarvest.remainingKg.toFixed(2)} KG` : '0.00 KG'}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="clean-kg">Clean / Accepted Quantity (KG)</label>
            <input
              id="clean-kg"
              type="number"
              step="0.01"
              min="0"
              className="input"
              placeholder="e.g., 30.00"
              value={cleanKg}
              onChange={(e) => setCleanKg(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="rejected-kg">Dirty / Rejected Quantity (KG)</label>
            <input
              id="rejected-kg"
              type="number"
              step="0.01"
              min="0"
              className="input"
              placeholder="e.g., 20.00"
              value={rejectedKg}
              onChange={(e) => setRejectedKg(e.target.value)}
              required
            />
          </div>

          {rejectedVal > 0 && (
            <div className="form-field full">
              <label htmlFor="rej-reason">Rejection Reason (permanently discarded)</label>
              <input
                id="rej-reason"
                className="input"
                placeholder="e.g., Soil contamination, damaged leaves"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
          )}

          <div className="form-field full">
            <label htmlFor="proc-notes">Notes (optional)</label>
            <textarea
              id="proc-notes"
              className="textarea"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="form-field full" style={{ background: '#eef8f1', padding: 12, borderRadius: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
              <span>Batch Total: {totalProcessed.toFixed(2)} KG</span>
              <span className="text-green">Cleaning Efficiency: {previewEfficiency.toFixed(2)}%</span>
              <span className="text-red">Rejection Rate: {previewRejection.toFixed(2)}%</span>
            </div>
          </div>

          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-emerald" disabled={loading || pending.length === 0}>
              <CheckCircle2 size={16} />
              <span>{loading ? 'Saving...' : 'Submit Cleaning Batch'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
