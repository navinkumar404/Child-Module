'use client';

import { useState } from 'react';
import type { ScheduleEntry, VaccineStatus } from '@/hooks/useVaccineEngine';
import type { VaccineGroup } from '@/data/vaccine-nodes';
import { VACCINE_NODES } from '@/data/vaccine-nodes';
import StatusChip from './StatusChip';

interface VaccineTableProps {
  groups: VaccineGroup[];
  schedule: Record<string, ScheduleEntry>;
  dob: Date;
  curDate: Date;
  ageDays: number;
  ageGateOn: boolean;
  mv: (id: string, action: 'given' | 'missed' | 'skip' | 'reset', givenDate?: Date) => void;
  ageGateCheck: (id: string, action: string) => { ok: boolean; msg?: string };
  onOpenGive: (id: string) => void;
}

function fd(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = d.toLocaleString('en-IN', { month: 'short' });
  const yy = d.getFullYear();
  return `${dd}-${mm}-${yy}`;
}

function fa(days: number): string {
  if (days < 14) return `${days}d`;
  if (days < 60) return `${Math.round(days / 7)}w`;
  if (days < 730) return `${(days / 30.44).toFixed(1)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}

const nodeMap = new Map<string, (typeof VACCINE_NODES)[number]>();
VACCINE_NODES.forEach((v) => nodeMap.set(v.id, v));

export default function VaccineTable({ groups, schedule, dob, curDate, ageDays, ageGateOn, mv, ageGateCheck, onOpenGive }: VaccineTableProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    const s = new Set<string>();
    groups.slice(0, 5).forEach((g) => s.add(g.l));
    return s;
  });

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      next.has(label) ? next.delete(label) : next.add(label);
      return next;
    });
  };

  const isToday = (entry: ScheduleEntry): boolean => {
    if (['given', 'expired', 'skipped'].includes(entry.status)) return false;
    return Math.abs(entry.scheduled_date.getTime() - curDate.getTime()) < 86400000;
  };

  const getDisplayStatus = (entry: ScheduleEntry): VaccineStatus => {
    if (entry.is_auto_administered && entry.status === 'given') return 'auto-given';
    return entry.status;
  };

  const canAct = (id: string, action: string): boolean => {
    if (!ageGateOn) return true;
    if (action !== 'given') return ageGateCheck(id, action).ok;
    // For 'given': only block on predecessor not given — window/age checks happen in the modal
    const v = VACCINE_NODES.find((x) => x.id === id);
    if (!v) return true;
    const prev = v.series && v.seriesIndex != null && v.seriesIndex > 0
      ? VACCINE_NODES.find((x) => x.series === v.series && x.seriesIndex === (v.seriesIndex ?? 0) - 1)
      : null;
    if (prev) {
      const prevEntry = schedule[prev.id];
      if (prevEntry && prevEntry.status !== 'given' && prevEntry.status !== 'skipped') return false;
    }
    return true;
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-[11px]" style={{ tableLayout: 'fixed', minWidth: '845px' }}>
        <colgroup>
          <col style={{ width: '110px' }} />
          <col style={{ width: '60px' }} />
          <col style={{ width: '115px' }} />
          <col style={{ width: '105px' }} />
          <col style={{ width: '80px' }} />
          <col style={{ width: '220px' }} />
          <col style={{ width: '155px' }} />
        </colgroup>
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">Vaccine</th>
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">IAP Age</th>
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">Date to Administer</th>
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">Valid Window</th>
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">Engine Note</th>
            <th className="px-2 py-1.5 text-left text-[9px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((grp) => {
            const isExpanded = expandedGroups.has(grp.l);
            return (
              <>
                <tr
                  key={`grp-${grp.l}`}
                  className="cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors border-y border-slate-100"
                  onClick={() => toggleGroup(grp.l)}
                >
                  <td colSpan={7} className="px-2 py-1">
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <svg className={`h-3 w-3 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} viewBox="0 0 12 12" fill="none">
                        <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {grp.l}
                    </span>
                  </td>
                </tr>

                {isExpanded && grp.ids.map((id) => {
                  const entry = schedule[id];
                  const node = nodeMap.get(id);
                  if (!entry || !node) return null;

                  const today = isToday(entry);
                  const displayStatus = getDisplayStatus(entry);
                  const newDays = Math.floor((entry.scheduled_date.getTime() - dob.getTime()) / 86400000);
                  const origDays = Math.floor((entry.original_due_date.getTime() - dob.getTime()) / 86400000);
                  const changed = entry.scheduled_date.getTime() !== entry.original_due_date.getTime() && entry.status !== 'given';
                  const earlier = newDays < origDays;
                  const wsDate = new Date(dob.getTime() + node.windowStartDays * 86400000);
                  const weDate = new Date(dob.getTime() + node.windowEndDays * 86400000);

                  const rowClasses = [
                    'border-b border-slate-100 transition-colors',
                    today ? 'bg-amber-50 border-l-2 border-l-amber-400' : '',
                    !today && entry.status === 'missed' ? 'bg-red-50' : '',
                    !today && entry.is_auto_administered && entry.status === 'given' ? 'bg-emerald-50' : '',
                    'hover:bg-slate-50',
                  ].filter(Boolean).join(' ');

                  return (
                    <>
                      <tr key={id} className={rowClasses}>
                        {/* Vaccine name */}
                        <td className="px-2 py-1.5 align-middle">
                          <span className="block font-semibold text-[11px] text-slate-800 leading-tight">{node.name}</span>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {node.tag === 'influenza' && <span className="rounded-full bg-blue-100 px-1.5 py-px text-[8px] font-medium text-blue-700">Influenza</span>}
                            {node.tag === 'hpv' && <span className="rounded-full bg-purple-100 px-1.5 py-px text-[8px] font-medium text-purple-700">HPV</span>}
                            {today && <span className="rounded-full bg-amber-100 px-1.5 py-px text-[8px] font-medium text-amber-700">Due today</span>}
                            {entry.is_auto_administered && entry.status === 'given' && <span className="rounded-full bg-emerald-100 px-1.5 py-px text-[8px] font-medium text-emerald-700">Auto</span>}
                            {ageGateOn && entry.status === 'scheduled' && ageDays < node.windowStartDays && <span className="rounded-full bg-red-100 px-1.5 py-px text-[8px] font-medium text-red-700">Age-locked</span>}
                          </div>
                        </td>

                        {/* IAP Age */}
                        <td className="px-2 py-1.5 align-middle text-[10px] text-slate-500 whitespace-nowrap">{node.iap}</td>

                        {/* Date to administer */}
                        <td className="px-2 py-1.5 align-middle">
                          {entry.status === 'given' && entry.given_date ? (
                            <>
                              <div className="text-[10px] font-semibold text-emerald-600 whitespace-nowrap">✓ {fd(entry.given_date)}</div>
                              <div className="text-[9px] text-slate-400">{fa(Math.floor((entry.given_date.getTime() - dob.getTime()) / 86400000))}</div>
                            </>
                          ) : changed ? (
                            <>
                              <div className="text-[9px] text-slate-300 line-through whitespace-nowrap">{fd(entry.original_due_date)}</div>
                              <div className={`text-[10px] font-semibold whitespace-nowrap ${earlier ? 'text-emerald-600' : 'text-amber-600'}`}>{fd(entry.scheduled_date)}</div>
                              <div className="text-[9px] text-slate-400">{fa(newDays)} {earlier ? '(earlier)' : '(later)'}</div>
                            </>
                          ) : (
                            <>
                              <div className="text-[10px] font-medium whitespace-nowrap">{fd(entry.scheduled_date)}</div>
                              <div className="text-[9px] text-slate-400">{fa(newDays)}</div>
                            </>
                          )}
                        </td>

                        {/* Valid window */}
                        <td className="px-2 py-1.5 align-middle text-[9px] text-slate-400">
                          <div className="whitespace-nowrap">{fd(wsDate)}</div>
                          <div className="whitespace-nowrap">→ {fd(weDate)}</div>
                        </td>

                        {/* Status */}
                        <td className="px-2 py-1.5 align-middle">
                          <StatusChip status={displayStatus} />
                        </td>

                        {/* Engine note */}
                        <td className="px-2 py-1.5 align-middle overflow-hidden">
                          <div className="truncate text-[9px] text-slate-400 italic" title={entry.rescheduled_reason || ''}>
                            {entry.rescheduled_reason || '—'}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-2 py-1.5 align-middle">
                          {entry.status === 'given' ? (
                            <div className="flex items-center gap-1">
                              <div className="flex flex-col">
                                <span className="text-[9px] font-semibold text-emerald-700 whitespace-nowrap">
                                  ✓ Given
                                </span>
                                {entry.given_date && (
                                  <span className="text-[9px] text-emerald-600 whitespace-nowrap">
                                    {fd(entry.given_date)}
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() => mv(id, 'reset')}
                                title="Reset"
                                className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-400 hover:bg-slate-50 transition-colors">
                                ↺
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-row items-center gap-1">
                              <button
                                disabled={!canAct(id, 'given')}
                                onClick={() => onOpenGive(id)}
                                className="rounded border border-emerald-300 bg-white px-1.5 py-0.5 text-[9px] font-medium text-emerald-700 hover:bg-emerald-50 transition-colors whitespace-nowrap disabled:opacity-30 disabled:cursor-not-allowed">
                                Given
                              </button>
                              {entry.status !== 'missed' && (
                                <button disabled={!canAct(id, 'missed')} onClick={() => mv(id, 'missed')}
                                  className="rounded border border-red-300 bg-white px-1.5 py-0.5 text-[9px] font-medium text-red-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-50 transition-colors whitespace-nowrap">
                                  Missed
                                </button>
                              )}
                              {entry.status !== 'skipped' && (
                                <button onClick={() => mv(id, 'skip')}
                                  className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-500 hover:bg-slate-50 transition-colors whitespace-nowrap">
                                  Waive
                                </button>
                              )}
                              <button
                                onClick={() => mv(id, 'reset')}
                                title="Reset"
                                disabled={entry.status === 'scheduled'}
                                className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-400 hover:bg-slate-50 transition-colors disabled:opacity-20 disabled:cursor-not-allowed">
                                ↺
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    </>
                  );
                })}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
