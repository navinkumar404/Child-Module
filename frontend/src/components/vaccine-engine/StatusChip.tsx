'use client';

import type { VaccineStatus } from '@/hooks/useVaccineEngine';

const STATUS_CONFIG: Record<VaccineStatus, { label: string; bg: string; text: string }> = {
  scheduled: { label: 'Scheduled', bg: 'bg-[#EBF5FB]', text: 'text-[#1A5276]' },
  given: { label: 'Given', bg: 'bg-[#D5F5E3]', text: 'text-[#145A32]' },
  'auto-given': { label: 'Auto-given', bg: 'bg-[#A9DFBF]', text: 'text-[#145A32]' },
  'catch-up': { label: 'Catch-up', bg: 'bg-[#FDEBD0]', text: 'text-[#784212]' },
  missed: { label: 'Missed', bg: 'bg-[#FADBD8]', text: 'text-[#922B21]' },
  expired: { label: 'Expired', bg: 'bg-[#EAECEE]', text: 'text-[#5D6D7E]' },
  skipped: { label: 'Skipped', bg: 'bg-[#F4ECF7]', text: 'text-[#6C3483]' },
};

interface StatusChipProps {
  status: VaccineStatus;
}

export default function StatusChip({ status }: StatusChipProps) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.scheduled;
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${cfg.bg} ${cfg.text}`}>
      {cfg.label}
    </span>
  );
}
