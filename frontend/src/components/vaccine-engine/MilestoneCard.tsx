'use client';

import type { MilestoneInfoBlock } from '@/hooks/useVaccineEngine';

interface MilestoneCardProps {
  info: MilestoneInfoBlock | null;
  isCurrent: boolean;
  nextMilestone?: { label: string; icon: string; daysToNext: number } | null;
}

const CLASS_COLORS: Record<string, { bg: string; border: string; titleColor: string; dotBg: string; bodyColor: string; pillBg: string; pillBorder: string; pillText: string }> = {
  'tg-vx': {
    bg: 'bg-[#EAFAF1]', border: 'border-[#A9DFBF]', titleColor: 'text-[#145A32]',
    dotBg: 'bg-[#1E8449]', bodyColor: 'text-[#1B5E20]',
    pillBg: 'bg-[#D5F5E3]', pillBorder: 'border-[#82E0AA]', pillText: 'text-[#145A32]',
  },
  'tg-growth': {
    bg: 'bg-[#EBF5FB]', border: 'border-[#AED6F1]', titleColor: 'text-[#1A5276]',
    dotBg: 'bg-[#2E86C1]', bodyColor: 'text-[#154360]',
    pillBg: 'bg-[#D6EAF8]', pillBorder: 'border-[#85C1E9]', pillText: 'text-[#1A5276]',
  },
  'tg-dev': {
    bg: 'bg-[#FEFCE8]', border: 'border-[#F9E79F]', titleColor: 'text-[#7D6608]',
    dotBg: 'bg-[#D4AC0D]', bodyColor: 'text-[#6E5010]',
    pillBg: 'bg-[#FEF9E7]', pillBorder: 'border-[#F9E79F]', pillText: 'text-[#7D6608]',
  },
  'tg-screen': {
    bg: 'bg-[#F4ECF7]', border: 'border-[#D7BDE2]', titleColor: 'text-[#5B2C8D]',
    dotBg: 'bg-[#8E44AD]', bodyColor: 'text-[#4A235A]',
    pillBg: 'bg-[#F4ECF7]', pillBorder: 'border-[#D7BDE2]', pillText: 'text-[#5B2C8D]',
  },
  'tg-nutr': {
    bg: 'bg-[#FEF5E7]', border: 'border-[#FAD7A0]', titleColor: 'text-[#784212]',
    dotBg: 'bg-[#E67E22]', bodyColor: 'text-[#6E2C00]',
    pillBg: 'bg-[#FEF5E7]', pillBorder: 'border-[#FAD7A0]', pillText: 'text-[#784212]',
  },
  'tg-safety': {
    bg: 'bg-[#FEF2F2]', border: 'border-[#FADBD8]', titleColor: 'text-[#922B21]',
    dotBg: 'bg-[#E74C3C]', bodyColor: 'text-[#7B241C]',
    pillBg: 'bg-[#FEF2F2]', pillBorder: 'border-[#FADBD8]', pillText: 'text-[#922B21]',
  },
};

export default function MilestoneCard({ info, isCurrent, nextMilestone }: MilestoneCardProps) {
  if (!info) return null;

  const vxBlock = info.blocks.find((b) => b.className === 'tg-vx');
  const clinBlocks = info.blocks.filter((b) => b.className !== 'tg-vx');

  const vxPills = vxBlock
    ? vxBlock.content.split('·').map((s) => s.trim().split('(')[0].split('—')[0].trim()).filter((s) => s.length > 2 && s.length < 40)
    : [];

  return (
    <div className="overflow-hidden rounded-xl border border-[#D6EAF8] bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 bg-gradient-to-r from-[#154360] to-[#1A6A9A] p-4 text-white">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-2xl">
          {info.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold">{info.label}</span>
            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${isCurrent ? 'bg-[#27AE60] text-white' : 'bg-white/20 text-[#AED6F1]'}`}>
              {isCurrent ? '● Current' : 'Past visit'}
            </span>
          </div>
          <div className="mt-0.5 text-xs text-[#AED6F1]">{info.sub}</div>
        </div>
      </div>

      {/* Body */}
      <div className="p-3">
        {/* Vaccines */}
        {vxBlock && (
          <div className={`mb-3 rounded-lg border p-3 ${CLASS_COLORS['tg-vx'].bg} ${CLASS_COLORS['tg-vx'].border}`}>
            <div className={`mb-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider ${CLASS_COLORS['tg-vx'].titleColor}`}>
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${CLASS_COLORS['tg-vx'].dotBg}`} />
              Vaccines due at this visit
            </div>
            <div className="mb-1 flex flex-wrap gap-1">
              {vxPills.map((p, i) => (
                <span key={i} className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${CLASS_COLORS['tg-vx'].pillBg} ${CLASS_COLORS['tg-vx'].pillBorder} ${CLASS_COLORS['tg-vx'].pillText}`}>
                  {p}
                </span>
              ))}
            </div>
            <div className={`text-[9.5px] leading-relaxed ${CLASS_COLORS['tg-vx'].bodyColor}`}>
              {vxBlock.content}
            </div>
          </div>
        )}

        {/* Clinical blocks */}
        <div className={`grid gap-2 ${clinBlocks.length % 2 !== 0 && clinBlocks.length > 1 ? 'grid-cols-2 last:col-span-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          {clinBlocks.map((b, i) => {
            const colors = CLASS_COLORS[b.className] || CLASS_COLORS['tg-dev'];
            return (
              <div key={i} className={`rounded-lg border p-3 ${colors.bg} ${colors.border}`}>
                <div className={`mb-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider ${colors.titleColor}`}>
                  <span className={`inline-block h-1.5 w-1.5 rounded-full ${colors.dotBg}`} />
                  {b.title}
                </div>
                <div className={`text-[10.5px] leading-relaxed ${colors.bodyColor}`}>
                  {b.content}
                </div>
              </div>
            );
          })}
        </div>

        {/* Source */}
        <div className="mt-2 border-t border-slate-100 pt-2 text-right text-[9px] italic text-slate-300">
          Sources: {info.source}
        </div>
      </div>

      {/* Next milestone banner */}
      {nextMilestone && (
        <div className="flex items-center gap-2 border-t border-[#F9E79F] bg-[#FEF9E7] px-4 py-2 text-[10px] text-[#7D6608]">
          <span className="text-base">&#8594;</span>
          <span>
            <strong>Next milestone:</strong> {nextMilestone.label} — in {nextMilestone.daysToNext} days ({nextMilestone.icon})
          </span>
        </div>
      )}
    </div>
  );
}
