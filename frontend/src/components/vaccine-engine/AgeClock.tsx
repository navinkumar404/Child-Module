'use client';

interface AgeClockProps {
  big: string;
  unit: string;
  exact: string;
  progressPct: number;
  calDate: string;
  countdown: { days: number; nextAge: number; date: Date } | null;
}

export default function AgeClock({ big, unit, exact, progressPct, calDate, countdown }: AgeClockProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-[#154360]">Age Right Now</h3>
      <div className="mb-3 rounded-lg bg-[#f8fafc] p-4 text-center">
        <div className="text-[9px] font-medium uppercase tracking-wider text-slate-400">Current age</div>
        <div className="mt-1 text-4xl font-bold tracking-tight text-[#154360]">{big}</div>
        <div className="mt-1 text-sm text-slate-500">{unit}</div>
        <div className="mt-1 text-xs text-slate-400">{exact}</div>
        <div className="mt-1 text-xs font-semibold text-[#2E86C1]">{calDate}</div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2E86C1] to-[#154360] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
      {countdown && (
        <div className="rounded-lg border border-[#F59E0B]/30 bg-[#FEF3C7] p-3 text-center">
          <div className="text-[9px] font-bold uppercase tracking-wider text-[#B45309]">Next birthday in</div>
          <div className="mt-1 text-xl font-bold text-[#92400E]">
            {countdown.days === 0 ? 'Today!' : `${countdown.days} days`}
          </div>
          <div className="mt-0.5 text-[10px] text-[#B45309]">
            Turning {countdown.nextAge} on {countdown.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
        </div>
      )}
    </div>
  );
}
