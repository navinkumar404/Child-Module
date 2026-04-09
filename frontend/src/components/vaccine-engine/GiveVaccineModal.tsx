'use client';

import { useState, useMemo } from 'react';
import { X, Check, AlertTriangle, Shield } from 'lucide-react';
import { VACCINE_NODES } from '@/data/vaccine-nodes';
import type { ScheduleEntry } from '@/hooks/useVaccineEngine';

const nodeMap = new Map(VACCINE_NODES.map((v) => [v.id, v]));

function fd(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = d.toLocaleString('en-IN', { month: 'short' });
  const yy = d.getFullYear();
  return `${dd}-${mm}-${yy}`;
}

function toInputDate(d: Date): string {
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function fa(days: number): string {
  if (days < 14) return `${days}d`;
  if (days < 60) return `${Math.round(days / 7)}w`;
  if (days < 730) return `${(days / 30.44).toFixed(1)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}

type ValidationResult =
  | { ok: true; label: string }
  | { ok: false; label: string; blocked: true }
  | { ok: false; label: string; blocked: false };

interface GiveVaccineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (givenDate: Date) => void;
  nodeId: string;
  scheduleEntry: ScheduleEntry;
  dob: Date;
  curDate: Date;
  allEntries: Record<string, ScheduleEntry>;
}

export default function GiveVaccineModal({
  isOpen,
  onClose,
  onConfirm,
  nodeId,
  scheduleEntry,
  dob,
  curDate,
  allEntries,
}: GiveVaccineModalProps) {
  const node = nodeMap.get(nodeId);
  if (!isOpen || !node) return null;

  // Initialize date to today (YYYY-MM-DD for HTML date input)
  const [selectedDateStr, setSelectedDateStr] = useState(toInputDate(curDate));

  // Parse the selected date string into a Date object
  const selDate = useMemo(() => {
    if (!selectedDateStr) return null;
    const parsed = new Date(selectedDateStr + 'T00:00:00');
    return isNaN(parsed.getTime()) ? null : parsed;
  }, [selectedDateStr]);

  // Validate the selected date
  const validation = useMemo((): ValidationResult => {
    if (!selDate) return { ok: false, label: 'Select a date', blocked: true };

    const ageDays = Math.floor((selDate.getTime() - dob.getTime()) / 86400000);

    // Check catch-up max age
    if (node.catchupMaxAgeDays !== null && ageDays > node.catchupMaxAgeDays) {
      return {
        ok: false,
        label: `Catch-up window closed at ${fa(node.catchupMaxAgeDays)} (selected: ${fa(ageDays)})`,
        blocked: true,
      };
    }

    // Check window start
    if (ageDays < node.windowStartDays) {
      return {
        ok: false,
        label: `Too early — window opens at ${fa(node.windowStartDays)} (selected: ${fa(ageDays)})`,
        blocked: true,
      };
    }

    // Check window end
    if (ageDays > node.windowEndDays && node.catchupMaxAgeDays === null) {
      return {
        ok: false,
        label: `Window closed at ${fa(node.windowEndDays)} (selected: ${fa(ageDays)}). No catch-up available.`,
        blocked: true,
      };
    }

    // Check predecessor interval
    if (node.series && node.seriesIndex != null && node.seriesIndex > 0 && node.minIntervalFromPrevDays != null) {
      const prevNode = VACCINE_NODES.find(
        (x) => x.series === node.series && x.seriesIndex === node.seriesIndex - 1,
      );
      if (prevNode) {
        const prevEntry = allEntries[prevNode.id];
        if (prevEntry && prevEntry.status === 'given' && prevEntry.given_date) {
          const earliest = new Date(prevEntry.given_date.getTime() + node.minIntervalFromPrevDays * 86400000);
          if (selDate < earliest) {
            const dLeft = Math.ceil((earliest.getTime() - selDate.getTime()) / 86400000);
            return {
              ok: false,
              label: `Requires ${node.minIntervalFromPrevDays} days after ${prevNode.name} (given ${fd(prevEntry.given_date)}). ${dLeft} day${dLeft !== 1 ? 's' : ''} remaining.`,
              blocked: true,
            };
          }
        }
      }
    }

    // Check if late but within window (warning, not blocked)
    if (selDate > scheduleEntry.original_due_date) {
      return {
        ok: false,
        label: `Late administration (${fd(selDate)} vs scheduled ${fd(scheduleEntry.original_due_date)}) — this may cascade to subsequent doses in the series.`,
        blocked: false,
      };
    }

    return { ok: true, label: 'Valid — can confirm' };
  }, [selDate, dob, node, allEntries, scheduleEntry.original_due_date]);

  const isConfirmDisabled = !selDate || validation.blocked === true;

  // Get predecessor info for series vaccines
  const predecessorInfo = useMemo(() => {
    if (!node.series || node.seriesIndex == null || node.seriesIndex <= 0) return null;
    const prevNode = VACCINE_NODES.find(
      (x) => x.series === node.series && x.seriesIndex === node.seriesIndex - 1,
    );
    if (!prevNode) return null;
    const prevEntry = allEntries[prevNode.id];
    return { node: prevNode, entry: prevEntry };
  }, [node, allEntries]);

  const handleConfirm = () => {
    if (!selDate) return;
    onConfirm(selDate);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Mark as Given</h2>
              <p className="text-sm text-slate-500">{node.name}</p>
            </div>
          </div>

          {/* Type badges */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {node.series && (
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                Series: {node.series}
              </span>
            )}
            {node.tag === 'influenza' && (
              <span className="rounded bg-cyan-100 px-2 py-0.5 text-[10px] font-semibold text-cyan-700">
                Influenza
              </span>
            )}
            {node.tag === 'hpv' && (
              <span className="rounded bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
                HPV
              </span>
            )}
            {!node.series && !node.tag && (
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                Standalone
              </span>
            )}
          </div>
        </div>

        {/* Vaccine info grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-lg bg-slate-50 p-2.5">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">IAP Due</p>
            <p className="text-sm font-semibold text-slate-800">{node.iap}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-2.5">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">Scheduled</p>
            <p className="text-sm font-semibold text-slate-800">{fd(scheduleEntry.original_due_date)}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-2.5">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">Valid Window</p>
            <p className="text-sm font-semibold text-slate-800">
              {fa(node.windowStartDays)} – {fa(node.windowEndDays)}
            </p>
          </div>
          {node.minIntervalFromPrevDays != null && (
            <div className="rounded-lg bg-slate-50 p-2.5">
              <p className="text-[10px] text-slate-400 uppercase tracking-wide">Min Interval</p>
              <p className="text-sm font-semibold text-slate-800">{node.minIntervalFromPrevDays} days</p>
            </div>
          )}
        </div>

        {/* Predecessor info (for series) */}
        {predecessorInfo && (
          <div className="mb-5 rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide mb-1">
              Predecessor: {predecessorInfo.node.name}
            </p>
            {predecessorInfo.entry ? (
              <div className="text-xs text-blue-800">
                Status: <span className="font-semibold">{predecessorInfo.entry.status}</span>
                {predecessorInfo.entry.status === 'given' && predecessorInfo.entry.given_date && (
                  <> · Given: {fd(predecessorInfo.entry.given_date)}</>
                )}
              </div>
            ) : (
              <p className="text-xs text-blue-600">No data available</p>
            )}
          </div>
        )}

        {/* Date picker */}
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Administration Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={selectedDateStr}
            onChange={(e) => setSelectedDateStr(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {selDate && (
            <p className="mt-1 text-xs text-slate-400">
              Age at administration: <span className="font-medium text-slate-600">{fa(Math.floor((selDate.getTime() - dob.getTime()) / 86400000))}</span>
            </p>
          )}
        </div>

        {/* Validation result */}
        <div className={`mb-5 rounded-lg p-3 flex items-start gap-2 ${
          validation.ok
            ? 'bg-emerald-50 border border-emerald-200'
            : validation.blocked === true
              ? 'bg-red-50 border border-red-200'
              : 'bg-amber-50 border border-amber-200'
        }`}>
          {validation.ok ? (
            <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : validation.blocked === true ? (
            <X className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <p className={`text-xs ${
            validation.ok ? 'text-emerald-700' : validation.blocked === true ? 'text-red-700' : 'text-amber-700'
          }`}>
            {validation.label}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="h-4 w-4" />
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
