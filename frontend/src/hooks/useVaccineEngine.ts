'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { VACCINE_NODES, GROUPS } from '@/data/vaccine-nodes';
import type { VaccineNode } from '@/data/vaccine-nodes';
import { MILESTONE_INFO, MILESTONE_AGES } from '@/data/milestone-info';
import { BDAY_MSG, ordinal } from '@/data/birthday-messages';
import { getFluVaccinationDate, fluDateToAgeDays, STATE_FLU_SEASON, DEFAULT_FLU_SEASON } from '@/data/flu-season';

// ── Types ──────────────────────────────────────────────────────────────

export type VaccineStatus =
  | 'scheduled'
  | 'given'
  | 'catch-up'
  | 'missed'
  | 'expired'
  | 'skipped'
  | 'auto-given';

export interface ScheduleEntry {
  nodeId: string;
  status: VaccineStatus;
  scheduled_date: Date;
  original_due_date: Date;
  given_date: Date | null;
  is_auto_administered: boolean;
  rescheduled_reason: string | null;
}

/** Cascade alert info — set after a 'given' action triggers rescheduling */
export interface CascadeInfo {
  givenVaccine: string;
  givenDate: string;
  isFlu: boolean;
  isStandalone: boolean;
  rescheduled: Array<{ id: string; name: string; oldDate: string; newDate: string }>;
  processingMs: number;
}

export interface EngineAge {
  days: number;
  years: number;
  months: number;
  remDays: number;
  big: string;
  unit: string;
  exact: string;
}

export interface MilestoneInfoBlock {
  label: string;
  icon: string;
  sub: string;
  blocks: Array<{ title: string; className: string; content: string }>;
  source: string;
}

export interface BirthdayInfo {
  age: number;
  message: string;
  heading: string;
}

export interface SavedStateEntry {
  status?: VaccineStatus;
  given_date?: string | null;
  scheduled_date?: string;
  is_auto_administered?: boolean;
  rescheduled_reason?: string | null;
}

export interface CascadeAlertInfo {
  givenVaccine: string;
  givenDate: string;
  isFlu: boolean;
  isStandalone: boolean;
  rescheduled: Array<{ id: string; name: string; oldDate: string; newDate: string }>;
  processingMs: number;
}

export interface LogEntry {
  type: 'rl' | 'nd' | 'ac' | 'wn' | 'in' | 'bd' | 'gt';
  rule?: string;
  nodeId?: string;
  msg: string;
}

// ── Helpers ────────────────────────────────────────────────────────────

const d2ms = (d: number) => d * 86400000;
const BUFFER = 3;

function fd(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = d.toLocaleString('en-IN', { month: 'short' });
  const yy = d.getFullYear();
  return `${dd}-${mm}-${yy}`;
}

function fa(days: number): string {
  if (days < 14) return `${days} day${days !== 1 ? 's' : ''}`;
  if (days < 60) return `${Math.round(days / 7)} week${Math.round(days / 7) !== 1 ? 's' : ''}`;
  if (days < 730) return `${(days / 30.44).toFixed(1)} months`;
  return `${(days / 365).toFixed(1)} years`;
}

function getPrev(v: VaccineNode): VaccineNode | undefined {
  if (!v.series || v.seriesIndex == null || v.seriesIndex <= 0) return undefined;
  const idx = VACCINE_NODES.findIndex(
    (x) => x.series === v.series && x.seriesIndex === (v.seriesIndex ?? 0) - 1
  );
  return idx >= 0 ? VACCINE_NODES[idx] : undefined;
}

function computeAge(dob: Date, curDate: Date): EngineAge {
  const days = Math.max(0, Math.floor((curDate.getTime() - dob.getTime()) / 86400000));
  const yrs = Math.floor(days / 365);
  const mths = Math.floor((days % 365) / 30);
  const rem = days % 30;
  let big: string, unit: string;
  if (days < 14) { big = String(days); unit = days === 1 ? 'day old' : 'days old'; }
  else if (days < 60) { big = String(Math.round(days / 7)); unit = Math.round(days / 7) === 1 ? 'week old' : 'weeks old'; }
  else if (days < 730) { big = (days / 30.44).toFixed(1); unit = 'months old'; }
  else { big = (days / 365).toFixed(2); unit = 'years old'; }
  const exact = days >= 365
    ? `${yrs} yr ${mths} mo ${rem} d (${days} days total)`
    : `${days} days total`;
  return { days, years: yrs, months: mths, remDays: rem, big, unit, exact };
}

/** Deep-clone a schedule snapshot for cascade diffing */
function cloneSchedule(s: Record<string, ScheduleEntry>): Record<string, ScheduleEntry> {
  const c: Record<string, ScheduleEntry> = {};
  for (const [k, v] of Object.entries(s)) {
    c[k] = { ...v, scheduled_date: new Date(v.scheduled_date), original_due_date: new Date(v.original_due_date), given_date: v.given_date ? new Date(v.given_date) : null };
  }
  return c;
}

// ── Hook ───────────────────────────────────────────────────────────────

export function useVaccineEngine(
  dob: Date | null,
  childName: string,
  mode: 'manual' | 'auto' | 'realtime' = 'manual',
  state?: string,
  /** Persisted states from the backend — merged into the freshly calculated schedule on init */
  savedStates?: Record<string, SavedStateEntry>
) {
  const [curDate, setCurDate] = useState<Date>(() => dob ? new Date(dob) : new Date());
  const [schedule, setSchedule] = useState<Record<string, ScheduleEntry>>({});
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [autoAdminOn, setAutoAdminOn] = useState(true);
  const [ageGateOn, setAgeGateOn] = useState(true);
  const [birthday, setBirthday] = useState<BirthdayInfo | null>(null);
  const [milestoneAge, setMilestoneAge] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(500);
  const [gateToast, setGateToast] = useState<string | null>(null);
  const [autoToast, setAutoToast] = useState<string | null>(null);
  const [cascadeAlert, setCascadeAlert] = useState<CascadeInfo | null>(null);

  const scheduleRef = useRef(schedule);
  scheduleRef.current = schedule;
  const logsRef = useRef<LogEntry[]>([]);
  const dobRef = useRef(dob);
  dobRef.current = dob;
  const stateRef = useRef(state);
  stateRef.current = state;
  const autoRef = useRef(autoAdminOn);
  autoRef.current = autoAdminOn;
  const gateRef = useRef(ageGateOn);
  gateRef.current = ageGateOn;
  const curDateRef = useRef(curDate);
  curDateRef.current = curDate;
  const playRef = useRef(playing);
  playRef.current = playing;
  const speedRef = useRef(playSpeed);
  speedRef.current = playSpeed;
  const lastBdayRef = useRef(0);
  const playingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rtTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recalculateRef = useRef<(trigger: string) => void>(() => {});
  const autoAdminDoneRef = useRef<Set<string>>(new Set());

  const lg = useCallback((type: LogEntry['type'], rule: string | null, nodeId: string | null, msg: string) => {
    const entry: LogEntry = { type, rule: rule ?? undefined, nodeId: nodeId ?? undefined, msg };
    logsRef.current = [entry, ...logsRef.current].slice(0, 200);
  }, []);

  // ── Initialise schedule ────────────────────────────────────────────
  const initSchedule = useCallback((childDob: Date, childCurDate: Date) => {
    const s: Record<string, ScheduleEntry> = {};
    const childState = stateRef.current;
    const fluSeason = (childState && STATE_FLU_SEASON[childState]) || DEFAULT_FLU_SEASON;

    VACCINE_NODES.forEach((v) => {
      let scheduledDate: Date;

      if (v.tag === 'influenza') {
        let fluYear = 1;
        if (v.id === 'IFluY1D1') {
          fluYear = 1;
        } else if (v.id === 'IFluY1D2') {
          fluYear = 1;
        } else {
          const match = v.id.match(/^IFluY(\d+)$/);
          fluYear = match ? parseInt(match[1], 10) : (v.seriesIndex ?? 1);
        }

        if (v.id === 'IFluY1D2') {
          const d1Date = getFluVaccinationDate(childDob, 1, childState);
          scheduledDate = new Date(d1Date.getTime() + 28 * 86400000);
        } else {
          scheduledDate = getFluVaccinationDate(childDob, fluYear, childState);
        }

        if (fluYear === 1) {
          const minAge = new Date(childDob.getTime() + 182 * 86400000);
          if (scheduledDate < minAge) scheduledDate = minAge;
        }

        s[v.id] = {
          nodeId: v.id,
          status: 'scheduled',
          scheduled_date: scheduledDate,
          original_due_date: scheduledDate,
          given_date: null,
          is_auto_administered: false,
          rescheduled_reason: `Flu season (${fluSeason.season}) — vaccinate by ${scheduledDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`,
        };
      } else {
        scheduledDate = new Date(childDob.getTime() + d2ms(v.scheduledAgeDays));
        s[v.id] = {
          nodeId: v.id,
          status: 'scheduled',
          scheduled_date: scheduledDate,
          original_due_date: scheduledDate,
          given_date: null,
          is_auto_administered: false,
          rescheduled_reason: null,
        };
      }
    });

    // ── Merge persisted states ──
    if (savedStates) {
      VACCINE_NODES.forEach((v) => {
        const saved = savedStates[v.id];
        if (!saved) return;
        const entry = s[v.id];
        if (!entry) return;

        // Restore persisted status (if the user had marked something given/missed/skipped)
        if (saved.status) entry.status = saved.status;

        // Restore given_date
        if (saved.status === 'given' && saved.given_date) {
          entry.given_date = new Date(saved.given_date);
          entry.is_auto_administered = saved.is_auto_administered ?? false;
        }

        // Restore scheduled_date if it was rescheduled
        if (saved.scheduled_date && saved.status !== 'given') {
          entry.scheduled_date = new Date(saved.scheduled_date);
        }

        // Restore reason
        if (saved.rescheduled_reason !== undefined) {
          entry.rescheduled_reason = saved.rescheduled_reason;
        }

        // Track auto-administered so we don't re-auto-give
        if (entry.status === 'given' && entry.is_auto_administered) {
          autoAdminDoneRef.current.add(v.id);
        }
      });
    }

    scheduleRef.current = s;
    setSchedule({ ...s });
    logsRef.current = [];
    lastBdayRef.current = 0;
    setBirthday(null);
    setMilestoneAge(null);
    setCascadeAlert(null);
    lg('in', null, null, `Engine initialised — state: ${childState || 'unknown'} — flu season: ${fluSeason.season} — ${savedStates ? 'with saved states' : 'fresh'}`);
  }, [lg, savedStates]);

  // ── Age gate check ─────────────────────────────────────────────────
  const ageGateCheck = useCallback((nodeId: string, action: string, asOfDate?: Date): { ok: boolean; msg?: string } => {
    const v = VACCINE_NODES.find((x) => x.id === nodeId);
    if (!v) return { ok: true };
    const s = scheduleRef.current[nodeId];
    if (!s) return { ok: true };
    // Use asOfDate (the selected given date) when provided, otherwise use current engine date
    const refDate = asOfDate ?? curDateRef.current;
    const ageDays = Math.floor((refDate.getTime() - (dobRef.current?.getTime() ?? 0)) / 86400000);

    if (action === 'given') {
      if (v.catchupMaxAgeDays !== null && ageDays > v.catchupMaxAgeDays)
        return { ok: false, msg: `${v.name} cannot be administered — catch-up window closed at ${v.catchupMaxAgeDays} days (child is ${ageDays} days).` };
      if (ageDays < v.windowStartDays)
        return { ok: false, msg: `${v.name} cannot be administered yet — window opens at ${v.windowStartDays} days (child is ${ageDays} days).` };
      if (ageDays > v.windowEndDays && v.catchupMaxAgeDays === null)
        return { ok: false, msg: `${v.name} window has closed at ${v.windowEndDays} days (child is ${ageDays} days). No catch-up available.` };
      const prev = getPrev(v);
      if (prev && prev.minIntervalFromPrevDays != null) {
        const prevNode = scheduleRef.current[prev.id];
        if (prevNode && prevNode.status === 'given' && prevNode.given_date) {
          const earliest = new Date(prevNode.given_date.getTime() + d2ms(prev.minIntervalFromPrevDays));
          if (refDate < earliest) {
            const dLeft = Math.ceil((earliest.getTime() - refDate.getTime()) / 86400000);
            return { ok: false, msg: `${v.name} requires ${prev.minIntervalFromPrevDays} days after ${prev.name} (given ${fd(prevNode.given_date)}). ${dLeft} day${dLeft !== 1 ? 's' : ''} remaining.` };
          }
        }
      }
      if (prev) {
        const prevNode = scheduleRef.current[prev.id];
        if (prevNode && prevNode.status !== 'given' && prevNode.status !== 'skipped')
          return { ok: false, msg: `${v.name} cannot be given — predecessor ${prev.name} not yet administered.` };
      }
    }
    if (action === 'missed') {
      if (ageDays < v.windowEndDays)
        return { ok: false, msg: `${v.name} cannot be marked missed — window still open until ${fa(v.windowEndDays)} days.` };
    }
    return { ok: true };
  }, []);

  // ── Auto-administer ────────────────────────────────────────────────
  const autoAdminister = useCallback((): string[] => {
    if (!autoRef.current) return [];
    const newlyGiven: string[] = [];
    const s = scheduleRef.current;
    const ageDays = Math.floor((curDateRef.current.getTime() - (dobRef.current?.getTime() ?? 0)) / 86400000);

    VACCINE_NODES.forEach((v) => {
      const n = s[v.id];
      if (!n || n.status === 'given' || n.status === 'skipped' || n.status === 'expired') return;
      if (autoAdminDoneRef.current.has(v.id)) return;
      const withinWindow = v.catchupMaxAgeDays === null || ageDays <= v.catchupMaxAgeDays;
      const windowOpen = ageDays >= v.windowStartDays;
      if (!withinWindow || !windowOpen) return;

      if (n.status === 'catch-up' && n.scheduled_date <= curDateRef.current) {
        const adminDate = new Date(Math.min(n.scheduled_date.getTime(), curDateRef.current.getTime()));
        n.status = 'given'; n.is_auto_administered = true; n.given_date = adminDate;
        n.rescheduled_reason = `Auto-administered on ${fd(adminDate)} (catch-up)`;
        autoAdminDoneRef.current.add(v.id);
        newlyGiven.push(v.name);
        lg('ac', 'Claim 21', v.id, `${v.name} AUTO-ADMINISTERED on ${fd(adminDate)}`);
      } else if (n.status === 'missed' && withinWindow) {
        const adminDate = new Date(curDateRef.current);
        n.status = 'given'; n.is_auto_administered = true; n.given_date = adminDate;
        n.rescheduled_reason = `Auto-administered on ${fd(adminDate)} (overdue catch-up)`;
        autoAdminDoneRef.current.add(v.id);
        newlyGiven.push(v.name);
        lg('ac', 'Claim 21', v.id, `${v.name} AUTO-ADMINISTERED (overdue) on ${fd(adminDate)}`);
      }
    });

    if (newlyGiven.length) {
      setAutoToast(`Auto-administered: ${newlyGiven.join(', ')}`);
      setTimeout(() => setAutoToast(null), 8000);
    }
    return newlyGiven;
  }, [lg]);

  // ── recalculateSchedule ────────────────────────────────────────────
  const recalculateSchedule = useCallback((triggerEvent: string) => {
    const childDob = dobRef.current;
    if (!childDob) return;
    const s = scheduleRef.current;
    lg('in', null, null, `── recalculateSchedule() trigger: ${triggerEvent}`);

    for (let pass = 0; pass < 2; pass++) {
    VACCINE_NODES.forEach((v) => {
      const n = s[v.id];
      if (!n || n.status === 'given' || n.status === 'skipped') return;
      const entityAgeDays = Math.floor((curDateRef.current.getTime() - childDob.getTime()) / 86400000);

      if (v.tag === 'influenza') {
        if (v.catchupMaxAgeDays !== null && entityAgeDays > v.catchupMaxAgeDays) {
          n.status = 'expired';
          n.rescheduled_reason = `Catch-up window closed at ${v.catchupMaxAgeDays} days`;
          lg('wn', 'Rule 1', v.id, `${v.name}: EXPIRED`);
          return;
        }
        if (n.status === 'scheduled') {
          const daysPastScheduled = Math.floor((curDateRef.current.getTime() - n.scheduled_date.getTime()) / 86400000);
          if (daysPastScheduled > 60) {
            const nextSeasonDate = new Date(n.scheduled_date);
            nextSeasonDate.setFullYear(nextSeasonDate.getFullYear() + 1);
            if (v.catchupMaxAgeDays === null || Math.floor((nextSeasonDate.getTime() - childDob.getTime()) / 86400000) <= v.catchupMaxAgeDays) {
              n.scheduled_date = nextSeasonDate;
              n.status = 'catch-up';
              n.rescheduled_reason = `Missed season — rescheduled to next year: ${fd(nextSeasonDate)}`;
              lg('ac', 'Rule 2', v.id, `${v.name}: CATCH-UP next season → ${fd(nextSeasonDate)}`);
            } else {
              n.status = 'expired';
              n.rescheduled_reason = 'No valid catch-up season before programme end';
              lg('wn', 'Rule 2', v.id, `${v.name}: EXPIRED`);
            }
          }
        }
        return;
      }

      // RULE 6: Overdue detection (non-flu)
      if (n.status === 'scheduled') {
        const windowEnd = new Date(childDob.getTime() + d2ms(v.windowEndDays));
        if (curDateRef.current > windowEnd) {
          n.status = 'missed';
          lg('wn', 'Rule 6', v.id, `${v.name}: windowEndDays=${v.windowEndDays} exceeded at entityAge=${entityAgeDays} → MISSED`);
        }
      }

      // RULE 1: Irreversibility
      if (!['given', 'skipped', 'expired'].includes(n.status)) {
        if (v.catchupMaxAgeDays !== null && entityAgeDays > v.catchupMaxAgeDays) {
          n.status = 'expired';
          n.rescheduled_reason = `Catch-up window closed at ${v.catchupMaxAgeDays} days (age ${entityAgeDays})`;
          lg('wn', 'Rule 1', v.id, `${v.name}: EXPIRED`);
          return;
        }
      }

      // RULE 2: Catch-up computation
      if (n.status === 'missed') {
        let catchUpDate = new Date(curDateRef.current.getTime() + d2ms(BUFFER));
        const prev = getPrev(v);
        if (prev && v.minIntervalFromPrevDays != null) {
          const prevNode = s[prev.id];
          if (prevNode && (prevNode.status === 'catch-up' || prevNode.status === 'given') && prevNode.scheduled_date) {
            const minFromPrev = new Date(prevNode.scheduled_date.getTime() + d2ms(v.minIntervalFromPrevDays));
            if (minFromPrev > catchUpDate) catchUpDate = minFromPrev;
          }
        }
        if (v.catchupMaxAgeDays !== null) {
          const expiryDate = new Date(childDob.getTime() + d2ms(v.catchupMaxAgeDays));
          if (catchUpDate > expiryDate) {
            n.status = 'expired';
            n.rescheduled_reason = 'No valid catch-up date before expiry';
            lg('wn', 'Rule 2', v.id, `${v.name}: EXPIRED`);
            return;
          }
        }
        const prevDate = fd(n.scheduled_date);
        n.scheduled_date = catchUpDate;
        n.status = 'catch-up';
        n.rescheduled_reason = `Catch-up: ${fd(catchUpDate)} (was ${prevDate})`;
        lg('ac', 'Rule 2', v.id, `${v.name}: CATCH-UP → ${fd(catchUpDate)}`);
      }

      // RULE 3: Series cascade (from catch-up/missed predecessor)
      // Floor constraint: never move earlier than original window start
      if (v.series && v.seriesIndex != null && v.seriesIndex > 0 && v.minIntervalFromPrevDays != null && n.status !== 'expired') {
        const prev = getPrev(v);
        if (prev) {
          const prevNode = s[prev.id];
          if (prevNode && (prevNode.status === 'catch-up' || prevNode.status === 'missed') && prevNode.scheduled_date) {
            const minDate = new Date(prevNode.scheduled_date.getTime() + d2ms(v.minIntervalFromPrevDays));
            // Floor constraint: max(calculated date, original window start)
            const originalWindowStart = childDob.getTime() + d2ms(v.windowStartDays);
            const constrainedDate = new Date(Math.max(minDate.getTime(), originalWindowStart));
            if (constrainedDate.getTime() !== n.scheduled_date.getTime()) {
              n.scheduled_date = constrainedDate;
              if (n.status === 'scheduled') n.status = 'catch-up';
              n.rescheduled_reason = `Cascaded from ${prev.name}: min ${v.minIntervalFromPrevDays}d → ${fd(constrainedDate)}${minDate.getTime() < originalWindowStart ? ' (floor: original window start)' : ''}`;
              lg('ac', 'Rule 3', v.id, `${v.name}: CASCADE → ${fd(constrainedDate)}`);
            }
          }
        }
      }

      // RULE 4: Actual-date interval — given late cascades downstream
      // Floor constraint: never move earlier than original window start
      if (v.series && v.seriesIndex != null && v.seriesIndex > 0 && v.minIntervalFromPrevDays != null && n.status !== 'expired') {
        const prev = getPrev(v);
        if (prev) {
          const prevNode = s[prev.id];
          if (prevNode && prevNode.status === 'given' && prevNode.given_date) {
            const minDate = new Date(prevNode.given_date.getTime() + d2ms(v.minIntervalFromPrevDays));
            // Floor constraint: max(calculated date, original window start)
            const originalWindowStart = childDob.getTime() + d2ms(v.windowStartDays);
            const constrainedDate = new Date(Math.max(minDate.getTime(), originalWindowStart));
            if (constrainedDate.getTime() !== n.scheduled_date.getTime()) {
              const earlier = constrainedDate < n.scheduled_date;
              n.scheduled_date = constrainedDate;
              if (n.status === 'scheduled' && constrainedDate > curDateRef.current) {
                // Keep as scheduled if the new date is in the future
              } else if (n.status === 'scheduled') {
                n.status = 'catch-up';
              }
              n.rescheduled_reason = `${prev.name} given ${fd(prevNode.given_date)} + ${v.minIntervalFromPrevDays}d → ${fd(constrainedDate)}${minDate.getTime() < originalWindowStart ? ' (floor applied)' : ''}`;
              lg('ac', 'Rule 4', v.id, `${v.name}: ${earlier ? 'earlier' : 'later'} → ${fd(constrainedDate)}`);
            }
          }
        }
      }

      // RULE 5: Series restart
      if (v.series && v.seriesIndex != null && v.seriesIndex > 0) {
        const prev = getPrev(v);
        if (prev) {
          const prevNode = s[prev.id];
          if (prevNode && prevNode.status === 'expired' && n.status !== 'expired') {
            const canRestart = v.catchupMaxAgeDays === null || entityAgeDays < v.catchupMaxAgeDays;
            if (canRestart) {
              n.scheduled_date = new Date(curDateRef.current.getTime() + d2ms(BUFFER));
              n.status = 'catch-up';
              n.rescheduled_reason = `Series restart at index ${v.seriesIndex}`;
              lg('ac', 'Rule 5', v.id, `${v.name}: RESTART → ${fd(n.scheduled_date)}`);
            } else {
              n.status = 'expired';
              n.rescheduled_reason = `Restart not feasible at age ${entityAgeDays}d`;
              lg('wn', 'Rule 5', v.id, `${v.name}: EXPIRED`);
            }
          }
        }
      }
    });
    }

    autoAdminister();

    // Birthday detection
    const entityAgeDays = Math.floor((curDateRef.current.getTime() - childDob.getTime()) / 86400000);
    const year = Math.floor(entityAgeDays / 365);
    if (year >= 1 && year <= 18 && year !== lastBdayRef.current) {
      const birthdayMs = childDob.getTime() + year * 365 * 86400000;
      const diffDays = Math.abs(Math.floor((curDateRef.current.getTime() - birthdayMs) / 86400000));
      if (diffDays === 0) {
        lastBdayRef.current = year;
        setBirthday({
          age: year,
          heading: `Happy ${ordinal(year)} Birthday, ${childName}!`,
          message: BDAY_MSG[year] || 'Wishing you health and happiness!',
        });
        lg('bd', 'Claim 23', null, `Birthday: ${childName} turns ${year}`);
      }
    }

    // Force new object references for all entries so React detects changes
    const newS: Record<string, ScheduleEntry> = {};
    for (const [k, v] of Object.entries(s)) newS[k] = { ...v };
    scheduleRef.current = newS;
    setSchedule(newS);
    setLogs([...logsRef.current]);
  }, [lg, autoAdminister, childName]);

  recalculateRef.current = recalculateSchedule;

  // ── Manual action ──────────────────────────────────────────────────
  const mv = useCallback((id: string, action: 'given' | 'missed' | 'skip' | 'reset', givenDate?: Date) => {
    const childDob = dobRef.current;
    if (!childDob) return;
    const s = scheduleRef.current;
    const n = s[id];
    const v = VACCINE_NODES.find((x) => x.id === id);
    if (!n || !v) return;

    // Age gate — only apply for 'missed'; 'given' is validated in the modal before calling mv
    if (action === 'missed') {
      if (gateRef.current) {
        const chk = ageGateCheck(id, action, givenDate);
        if (!chk.ok) {
          setGateToast(chk.msg ?? 'Action blocked');
          setTimeout(() => setGateToast(null), 7000);
          return;
        }
      }
    }

    // ── Capture old schedule for cascade diffing ──
    const oldSchedule = cloneSchedule(s);
    const startTime = performance.now();

    if (action === 'given') {
      const adminDate = givenDate ?? new Date(curDateRef.current);
      s[id] = { ...n, status: 'given', is_auto_administered: false, given_date: adminDate, rescheduled_reason: `Administered on ${fd(adminDate)}` };
      scheduleRef.current = s;
      lg('ac', 'USER', id, `${v.name}: GIVEN on ${fd(adminDate)}`);
    } else if (action === 'missed') {
      s[id] = { ...n, status: 'missed', given_date: null, is_auto_administered: false, rescheduled_reason: null };
      scheduleRef.current = s;
      lg('wn', 'USER', id, `${v.name}: MISSED`);
    } else if (action === 'skip') {
      s[id] = { ...n, status: 'skipped', rescheduled_reason: 'Clinically waived' };
      scheduleRef.current = s;
      lg('ac', 'USER', id, `${v.name}: SKIPPED`);
    } else if (action === 'reset') {
      if (v.tag === 'influenza') {
        s[id] = { ...n, status: 'scheduled', is_auto_administered: false, scheduled_date: new Date(n.original_due_date), given_date: null, rescheduled_reason: null };
      } else {
        const origDate = new Date(childDob.getTime() + d2ms(v.scheduledAgeDays));
        s[id] = { ...n, status: 'scheduled', is_auto_administered: false, scheduled_date: origDate, original_due_date: origDate, given_date: null, rescheduled_reason: null };
      }
      scheduleRef.current = s;
      lg('in', 'USER', id, `${v.name}: RESET`);
    }

    // Recalculate via ref to avoid stale closure
    recalculateRef.current('execution_event');

    // ── Cascade detection ──
    const endTime = performance.now();
    const processingMs = endTime - startTime;
    const newSchedule = scheduleRef.current;

    if (action === 'given') {
      const isFlu = v.tag === 'influenza';
      const isStandalone = !v.series && !v.tag;

      if (isFlu || isStandalone) {
        // No cascade for flu/standalone
        setCascadeAlert({
          givenVaccine: v.name,
          givenDate: fd(givenDate ?? new Date(curDateRef.current)),
          isFlu,
          isStandalone,
          rescheduled: [],
          processingMs,
        });
      } else if (v.series) {
        // Find all series siblings that were rescheduled
        const rescheduled: Array<{ id: string; name: string; oldDate: string; newDate: string }> = [];
        VACCINE_NODES.forEach((sv) => {
          if (sv.series !== v.series) return;
          const oldEntry = oldSchedule[sv.id];
          const newEntry = newSchedule[sv.id];
          if (!oldEntry || !newEntry) return;
          if (sv.id === id) return; // Skip the one that was just given
          const oldMs = oldEntry.scheduled_date.getTime();
          const newMs = newEntry.scheduled_date.getTime();
          if (oldMs !== newMs) {
            rescheduled.push({
              id: sv.id,
              name: sv.name,
              oldDate: fd(oldEntry.scheduled_date),
              newDate: fd(newEntry.scheduled_date),
            });
          }
        });

        setCascadeAlert({
          givenVaccine: v.name,
          givenDate: fd(givenDate ?? new Date(curDateRef.current)),
          isFlu: false,
          isStandalone: false,
          rescheduled,
          processingMs,
        });
      }
    }

    setLogs([...logsRef.current]);
  }, [ageGateCheck, lg]);

  // ── Export current schedule (for persistence) ──
  const exportSchedule = useCallback((): Record<string, ScheduleEntry> => {
    return { ...scheduleRef.current };
  }, []);

  // ── Set age ────────────────────────────────────────────────────────
  const setAge = useCallback((days: number) => {
    const childDob = dobRef.current;
    if (!childDob) return;
    const clamped = Math.max(0, Math.min(6570, days));
    const newDate = new Date(childDob.getTime() + d2ms(clamped));
    setCurDate(newDate);
  }, []);

  // ── Init on DOB or state change ───────────────────────────────────
  useEffect(() => {
    if (!dob) return;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    initSchedule(dob, today);
    setCurDate(today);
  }, [dob, state, initSchedule]);

  // ── Recalculate on curDate change ──────────────────────────────────
  useEffect(() => {
    if (!dob) return;
    recalculateRef.current('system_access');
    const ageDays = Math.floor((curDate.getTime() - dob.getTime()) / 86400000);
    let curMs = 0;
    for (const ma of MILESTONE_AGES) { if (ageDays >= ma) curMs = ma; else break; }
    setMilestoneAge(curMs);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curDate, dob]);

  // ── Auto-play ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!playing) {
      if (playingTimerRef.current) clearTimeout(playingTimerRef.current);
      return;
    }
    const tick = () => {
      if (!playRef.current) return;
      const childDob = dobRef.current;
      if (!childDob) return;
      const ageDays = Math.floor((curDateRef.current.getTime() - childDob.getTime()) / 86400000);
      if (ageDays >= 6570) {
        setPlaying(false);
        lg('in', null, null, 'Simulation complete — 18 years reached');
        return;
      }
      setAge(ageDays + 1);
      playingTimerRef.current = setTimeout(tick, speedRef.current);
    };
    playingTimerRef.current = setTimeout(tick, speedRef.current);
    return () => { if (playingTimerRef.current) clearTimeout(playingTimerRef.current); };
  }, [playing, setAge, lg]);

  // ── Realtime mode ──────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'realtime' || !dob) return;
    const tick = () => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      setCurDate(prev => {
        const prevDay = new Date(prev); prevDay.setHours(0, 0, 0, 0);
        return prevDay.getTime() === today.getTime() ? prev : today;
      });
    };
    tick();
    rtTimerRef.current = setInterval(tick, 60000);
    return () => { if (rtTimerRef.current) clearInterval(rtTimerRef.current); };
  }, [mode, dob]);

  // ── Computed values ────────────────────────────────────────────────
  const age = dob ? computeAge(dob, curDate) : null;
  const metrics = (() => {
    const c = { scheduled: 0, given: 0, 'catch-up': 0, missed: 0, expired: 0, skipped: 0, 'auto-given': 0 };
    Object.values(schedule).forEach((n) => {
      const key = n.status as keyof typeof c;
      if (key in c) c[key] = (c[key] || 0) + 1;
    });
    return c;
  })();

  const progressPct = age ? Math.min(100, Math.round(age.days / 6570 * 100)) : 0;

  const birthdayCountdown = (() => {
    if (!dob) return null;
    let next = new Date(curDate.getFullYear(), dob.getMonth(), dob.getDate());
    if (next <= curDate) next.setFullYear(next.getFullYear() + 1);
    const days = Math.ceil((next.getTime() - curDate.getTime()) / 86400000);
    const nextAge = next.getFullYear() - dob.getFullYear();
    if (nextAge > 18) return null;
    return { days, nextAge, date: next };
  })();

  const milestoneInfo = milestoneAge != null ? MILESTONE_INFO[String(milestoneAge)] ?? null : null;

  const jumpButtonsState = (() => {
    if (!age) return [];
    const curMs = (() => { let c = 0; for (const ma of MILESTONE_AGES) { if (age.days >= ma) c = ma; else break; } return c; })();
    return MILESTONE_AGES.map((ma) => {
      if (ma === curMs) return { age: ma, state: 'current' as const };
      if (ma < curMs) return { age: ma, state: 'past' as const };
      return { age: ma, state: 'future' as const };
    });
  })();

  return {
    schedule,
    groups: GROUPS,
    age,
    metrics,
    progressPct,
    logs,
    birthday,
    milestoneInfo,
    milestoneAge,
    jumpButtonsState,
    birthdayCountdown,
    playing,
    playSpeed,
    autoAdminOn,
    ageGateOn,
    gateToast,
    autoToast,
    cascadeAlert,
    setPlaying,
    setPlaySpeed,
    setAutoAdminOn,
    setAgeGateOn,
    setAge,
    setMilestoneAge,
    mv,
    exportSchedule,
    closeBirthday: () => setBirthday(null),
    closeGateToast: () => setGateToast(null),
    closeAutoToast: () => setAutoToast(null),
    closeCascadeAlert: () => setCascadeAlert(null),
  };
}
