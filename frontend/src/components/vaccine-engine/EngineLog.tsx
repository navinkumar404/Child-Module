'use client';

import type { LogEntry } from '@/hooks/useVaccineEngine';

interface EngineLogProps {
  logs: LogEntry[];
  open: boolean;
  onToggle: () => void;
}

const TYPE_COLORS: Record<string, string> = {
  rl: 'text-[#F8C471]',
  nd: 'text-[#76D7C4]',
  ac: 'text-[#82E0AA]',
  wn: 'text-[#F1948A]',
  in: 'text-[#AED6F1]',
  bd: 'text-[#F8D57E]',
  gt: 'text-[#C39BD3]',
};

export default function EngineLog({ logs, open, onToggle }: EngineLogProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between bg-[#0d1117] px-4 py-2 text-xs font-mono font-bold text-[#58a6ff]"
      >
        <span>{open ? '▼ Hide Engine Log' : '▶ Show Engine Log'}</span>
        <span className="text-[10px] text-slate-400">{logs.length} entries</span>
      </button>
      {open && (
        <div className="max-h-64 overflow-y-auto bg-[#0d1117] px-4 py-2 font-mono text-[10px] leading-relaxed">
          <div className="mb-1 text-[#58a6ff] font-bold">// recalculateSchedule() — Rule order: R6 → R1 → R2 → R3 → R4 → R5</div>
          {logs.map((entry, i) => (
            <div key={i} className="border-b border-white/5 py-0.5">
              {entry.rule && <span className="text-[#F8C471] font-bold">{entry.rule}: </span>}
              {entry.nodeId && <span className="text-[#76D7C4]">{entry.nodeId} — </span>}
              <span className={TYPE_COLORS[entry.type] || 'text-[#AED6F1]'}>{entry.msg}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
