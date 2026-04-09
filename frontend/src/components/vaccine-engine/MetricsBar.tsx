'use client';

interface MetricsBarProps {
  metrics: {
    scheduled: number;
    given: number;
    'catch-up': number;
    missed: number;
    expired: number;
    skipped: number;
  };
}

const ITEMS: { key: keyof MetricsBarProps['metrics']; label: string; color: string }[] = [
  { key: 'scheduled', label: 'Scheduled', color: 'text-[#2E86C1]' },
  { key: 'given', label: 'Given', color: 'text-[#1E8449]' },
  { key: 'catch-up', label: 'Catch-up', color: 'text-[#E67E22]' },
  { key: 'missed', label: 'Missed', color: 'text-[#C0392B]' },
  { key: 'expired', label: 'Expired', color: 'text-[#7F8C8D]' },
  { key: 'skipped', label: 'Skipped', color: 'text-[#8E44AD]' },
];

export default function MetricsBar({ metrics }: MetricsBarProps) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
      {ITEMS.map((item) => (
        <div key={item.key} className="rounded-lg border border-slate-200 bg-white p-3 text-center">
          <div className={`text-2xl font-bold leading-none ${item.color}`}>{metrics[item.key]}</div>
          <div className="mt-1 text-[9px] uppercase tracking-wider text-slate-400">{item.label}</div>
        </div>
      ))}
    </div>
  );
}
