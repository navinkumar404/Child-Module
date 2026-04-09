'use client';

import { AlertTriangle, Info, X } from 'lucide-react';

interface CascadeAlertProps {
  givenVaccine: string;
  givenDate: string;
  isFlu: boolean;
  isStandalone: boolean;
  rescheduled: Array<{ id: string; name: string; oldDate: string; newDate: string }>;
  processingMs: number;
  onClose: () => void;
}

export default function CascadeAlert({
  givenVaccine,
  givenDate,
  isFlu,
  isStandalone,
  rescheduled,
  processingMs,
  onClose,
}: CascadeAlertProps) {
  // Flu or standalone — no cascade
  if (isFlu || isStandalone) {
    return (
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-blue-900">No Cascade Effect</p>
            <p className="text-xs text-blue-700 mt-1">
              <span className="font-medium">{givenVaccine}</span> was administered on{' '}
              <span className="font-medium">{givenDate}</span>.
            </p>
            <p className="text-xs text-blue-600 mt-1.5">
              {isFlu
                ? 'This is an annual influenza vaccine. Each year\'s flu vaccine is independent — next year\'s dose remains scheduled based on the regional flu season, not on this administration date.'
                : 'This is a standalone vaccine with no series dependencies. No downstream doses are affected.'}
            </p>
          </div>
          <button onClick={onClose} className="text-blue-400 hover:text-blue-600 shrink-0">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Series cascade — doses were rescheduled
  const hasCascade = rescheduled.length > 0;

  return (
    <div className={`rounded-xl border p-4 ${
      hasCascade ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50'
    }`}>
      <div className="flex items-start gap-3">
        {hasCascade ? (
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
        ) : (
          <Info className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
        )}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${hasCascade ? 'text-amber-900' : 'text-emerald-900'}`}>
            {hasCascade ? 'Cascade Effect Detected' : 'No Cascade Needed'}
          </p>
          <p className="text-xs text-amber-700 mt-1">
            <span className="font-medium">{givenVaccine}</span> was administered on{' '}
            <span className="font-medium">{givenDate}</span>.
          </p>

          {hasCascade && (
            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                Rescheduled doses:
              </p>
              {rescheduled.map((r) => (
                <div key={r.id} className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-amber-900 min-w-[90px]">{r.name}</span>
                  <span className="line-through text-red-400">{r.oldDate}</span>
                  <span className="text-slate-400">→</span>
                  <span className="font-semibold text-emerald-700">{r.newDate}</span>
                </div>
              ))}
              <p className="text-[10px] text-amber-600 mt-2">
                Processing time: {processingMs.toFixed(1)}ms
              </p>
            </div>
          )}

          {!hasCascade && (
            <p className="text-xs text-emerald-700 mt-1.5">
              All subsequent doses in the series are still within their valid windows. No rescheduling required.
            </p>
          )}
        </div>
        <button onClick={onClose} className={`shrink-0 ${hasCascade ? 'text-amber-400 hover:text-amber-600' : 'text-emerald-400 hover:text-emerald-600'}`}>
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
