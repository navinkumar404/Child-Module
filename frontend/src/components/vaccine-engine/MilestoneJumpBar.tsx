'use client';

const MILESTONE_LABELS: Record<number, string> = {
  0: 'Birth', 42: '6w', 70: '10w', 98: '14w', 182: '6mo', 212: '7mo',
  274: '9mo', 365: '1yr', 456: '15mo', 510: '17mo', 548: '18mo',
  730: '2yr', 1825: '5yr', 3285: '9yr', 3650: '10yr', 4380: '12yr',
  5110: '14yr', 5840: '16yr', 6205: '17yr', 6570: '18yr',
};

interface MilestoneJumpBarProps {
  buttons: Array<{ age: number; state: 'current' | 'past' | 'future' }>;
  onJump: (age: number) => void;
}

export default function MilestoneJumpBar({ buttons, onJump }: MilestoneJumpBarProps) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Jump to milestone</span>
        <span className="text-[8px] font-normal text-slate-300">(unlocks as child grows)</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {buttons.map((btn) => {
          const label = MILESTONE_LABELS[btn.age] || `${btn.age}d`;
          const stateClasses =
            btn.state === 'current'
              ? 'bg-[#154360] text-white border-[#154360] shadow-md shadow-[#154360]/30 scale-105'
              : btn.state === 'past'
              ? 'border-[#90CAF9] bg-[#E3F2FD] text-[#1565C0] hover:bg-[#BBDEFB] hover:border-[#1565C0] cursor-pointer'
              : 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed opacity-30';

          return (
            <button
              key={btn.age}
              onClick={() => btn.state !== 'future' && onJump(btn.age)}
              disabled={btn.state === 'future'}
              className={`rounded border px-2 py-1 text-[9px] font-bold transition-all whitespace-nowrap ${stateClasses}`}
              title={label}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
