'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Syringe, Clock, CheckCircle, AlertCircle, XCircle, SkipForward, Baby, Calendar, Shield, Activity, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useVaccineEngine } from '@/hooks/useVaccineEngine';
import { useVaccineEnginePersistence } from '@/hooks/useVaccineEnginePersistence';
import VaccineTable from '@/components/vaccine-engine/VaccineTable';
import MilestoneCard from '@/components/vaccine-engine/MilestoneCard';
import BirthdayBanner from '@/components/vaccine-engine/BirthdayBanner';
import EngineLog from '@/components/vaccine-engine/EngineLog';
import GiveVaccineModal from '@/components/vaccine-engine/GiveVaccineModal';
import CascadeAlert from '@/components/vaccine-engine/CascadeAlert';
import { MILESTONE_INFO, MILESTONE_AGES } from '@/data/milestone-info';
import { VACCINE_NODES } from '@/data/vaccine-nodes';
import { STATE_FLU_SEASON, DEFAULT_FLU_SEASON } from '@/data/flu-season';

export const dynamic = 'force-dynamic';

export default function VaccineEnginePage() {
  const { loading, selectedChild } = useDashboardData();
  const [logOpen, setLogOpen] = useState(false);

  // Give modal state
  const [giveModalOpen, setGiveModalOpen] = useState(false);
  const [giveNodeId, setGiveNodeId] = useState<string>('');

  const dob = selectedChild?.dateOfBirth ? new Date(selectedChild.dateOfBirth) : null;
  const childName = selectedChild?.childName || 'the child';
  const childState = selectedChild?.state;
  const registrationId = selectedChild?.registrationId || null;
  const fluSeason = (childState && STATE_FLU_SEASON[childState]) || DEFAULT_FLU_SEASON;
  const curDate = useMemo(() => new Date(), []);

  // Persistence: fetch saved states on mount
  const token = typeof window !== 'undefined' ? localStorage.getItem('wt18_token') : null;
  const { savedStates, persistEntry, persistAll } = useVaccineEnginePersistence(registrationId, token);

  // Engine: pass savedStates for hydration
  const engine = useVaccineEngine(dob, childName, 'realtime', childState, savedStates ?? undefined);

  // Ref to always access latest mv and schedule (avoids stale closures)
  const scheduleRef = useRef(engine.schedule);
  scheduleRef.current = engine.schedule;
  const mvRef = useRef(engine.mv);
  mvRef.current = engine.mv;

  // Persist after each mv() action
  const wrappedMv = useCallback((id: string, action: 'given' | 'missed' | 'skip' | 'reset', givenDate?: Date) => {
    mvRef.current(id, action, givenDate);
    setTimeout(() => {
      const entry = scheduleRef.current[id];
      if (entry) persistEntry(id, entry);
    }, 150);
  }, [persistEntry]);

  // Handle "Mark as Given" → open modal
  const handleOpenGive = useCallback((nodeId: string) => {
    setGiveNodeId(nodeId);
    setGiveModalOpen(true);
  }, []);

  const handleConfirmGive = useCallback((givenDate: Date) => {
    if (!giveNodeId) return;
    mvRef.current(giveNodeId, 'given', givenDate);
    setTimeout(() => {
      const entry = scheduleRef.current[giveNodeId];
      if (entry) persistEntry(giveNodeId, entry);
    }, 150);
    setGiveModalOpen(false);
    setGiveNodeId('');
  }, [giveNodeId, persistEntry]);

  // Bulk-save on unmount
  useEffect(() => {
    return () => {
      if (registrationId && token) persistAll(scheduleRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextMs = useMemo(() => {
    if (!engine.age) return null;
    const next = MILESTONE_AGES.find((a) => a > engine.age!.days);
    if (!next) return null;
    const info = MILESTONE_INFO[String(next)];
    return info ? { label: info.label, icon: info.icon, daysToNext: next - engine.age!.days } : null;
  }, [engine.age]);

  const curMsAge = useMemo(() => {
    if (!engine.age) return 0;
    let c = 0;
    for (const ma of MILESTONE_AGES) { if (engine.age!.days >= ma) c = ma; else break; }
    return c;
  }, [engine.age?.days]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent mr-2" />
        Loading vaccine engine…
      </div>
    );
  }

  if (!selectedChild || !dob) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No child registered. Please complete a child registration to view the vaccine engine.
      </div>
    );
  }

  const giveNode = giveNodeId ? VACCINE_NODES.find((v) => v.id === giveNodeId) : null;
  const giveEntry = giveNodeId ? engine.schedule[giveNodeId] : null;

  return (
    <div className="space-y-6">

      {/* ── Page title ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-slate-900">Vaccine Schedule Engine</h1>
          <p className="mt-1 text-sm text-slate-500">IAP 2024 · {VACCINE_NODES.length} vaccines · Birth to 18 years · Real-time sync</p>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          ● Live
        </span>
      </div>

      {/* ── Toasts ── */}
      {engine.birthday && (
        <BirthdayBanner heading={engine.birthday.heading} message={engine.birthday.message} onClose={engine.closeBirthday} />
      )}
      {engine.gateToast && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{engine.gateToast}</span>
          <button onClick={engine.closeGateToast} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}
      {engine.autoToast && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{engine.autoToast}</span>
          <button onClick={engine.closeAutoToast} className="text-emerald-400 hover:text-emerald-600">✕</button>
        </div>
      )}

      {/* ── Cascade Alert ── */}
      {engine.cascadeAlert && (
        <CascadeAlert
          givenVaccine={engine.cascadeAlert.givenVaccine}
          givenDate={engine.cascadeAlert.givenDate}
          isFlu={engine.cascadeAlert.isFlu}
          isStandalone={engine.cascadeAlert.isStandalone}
          rescheduled={engine.cascadeAlert.rescheduled}
          processingMs={engine.cascadeAlert.processingMs}
          onClose={engine.closeCascadeAlert}
        />
      )}

      {/* ── Top row: Child info + Age + Live clock ── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* Child profile */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Child Profile</h3>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Baby className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-xs text-slate-400">Name</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{childName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Date of birth</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {dob.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
            {childState && (
              <div>
                <p className="text-xs text-slate-400">State</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">{childState}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400">Current age</p>
              <p className="mt-0.5 text-xl font-bold text-primary">{engine.age?.big ?? '—'} <span className="text-sm font-normal text-slate-500">{engine.age?.unit}</span></p>
              <p className="text-xs text-slate-400">{engine.age?.exact}</p>
            </div>
            <div className="pt-1">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                <span>Journey to 18 years</span>
                <span>{engine.progressPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-600 transition-all duration-500"
                  style={{ width: `${engine.progressPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Age & birthday */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Real-time Sync</h3>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center mb-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 mb-1">● Synced to actual date</p>
            <LiveClock />
          </div>
          {engine.birthdayCountdown && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-600">🎂 Next birthday in</p>
              <p className="text-xl font-bold text-amber-700 mt-0.5">
                {engine.birthdayCountdown.days === 0 ? 'Today!' : `${engine.birthdayCountdown.days} days`}
              </p>
              <p className="text-xs text-amber-600">
                Turning {engine.birthdayCountdown.nextAge} · {engine.birthdayCountdown.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          )}
          {!engine.birthdayCountdown && (
            <p className="text-xs text-slate-400 text-center">Engine re-evaluates every minute automatically.</p>
          )}
        </div>

        {/* Engine settings */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Engine Settings</h3>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Shield className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-3">
            <ToggleRow
              label="Auto-administer overdue doses"
              sub="Marks overdue doses as given automatically"
              checked={engine.autoAdminOn}
              onChange={() => engine.setAutoAdminOn(!engine.autoAdminOn)}
            />
            <div className="border-t border-slate-100" />
            <ToggleRow
              label="Age-gate validation"
              sub="Blocks recording if age is not appropriate"
              checked={engine.ageGateOn}
              onChange={() => engine.setAgeGateOn(!engine.ageGateOn)}
            />
          </div>
        </div>
      </div>

      {/* ── Flu season info banner ── */}
      <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5">
        <MapPin className="h-4 w-4 shrink-0 text-blue-500" />
        <div className="flex-1 min-w-0">
          <span className="text-xs font-semibold text-blue-900">
            Influenza schedule adjusted for {childState ? `${childState} — ` : 'default — '}
            <span className="font-normal">{fluSeason.season}</span>
          </span>
          <span className="ml-2 text-[10px] text-blue-600">
            Flu vaccines are timed 4–6 weeks before the regional season peak.
          </span>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
          fluSeason.type === 'monsoon' ? 'bg-cyan-100 text-cyan-700' :
          fluSeason.type === 'dual'    ? 'bg-purple-100 text-purple-700' :
                                         'bg-slate-100 text-slate-600'
        }`}>
          {fluSeason.type}
        </span>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
        <StatCard n={engine.metrics.scheduled} label="Scheduled" icon={<Clock className="h-4 w-4" />} bg="bg-blue-50" border="border-blue-100" text="text-blue-700" />
        <StatCard n={engine.metrics.given} label="Given" icon={<CheckCircle className="h-4 w-4" />} bg="bg-emerald-50" border="border-emerald-100" text="text-emerald-700" />
        <StatCard n={engine.metrics['catch-up']} label="Catch-up" icon={<Calendar className="h-4 w-4" />} bg="bg-amber-50" border="border-amber-100" text="text-amber-700" />
        <StatCard n={engine.metrics.missed} label="Missed" icon={<AlertCircle className="h-4 w-4" />} bg="bg-red-50" border="border-red-100" text="text-red-700" />
        <StatCard n={engine.metrics.expired} label="Expired" icon={<XCircle className="h-4 w-4" />} bg="bg-slate-50" border="border-slate-200" text="text-slate-600" />
        <StatCard n={engine.metrics.skipped} label="Skipped" icon={<SkipForward className="h-4 w-4" />} bg="bg-purple-50" border="border-purple-100" text="text-purple-700" />
      </div>

      {/* ── Milestone card ── */}
      <MilestoneCard
        info={engine.milestoneInfo}
        isCurrent={engine.milestoneAge != null && engine.age != null ? engine.milestoneAge === curMsAge : false}
        nextMilestone={nextMs}
      />

      {/* ── Vaccine table ── */}
      {engine.age && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Immunisation Schedule — IAP 2024</h3>
              <p className="text-xs text-slate-400 mt-0.5">{VACCINE_NODES.length} vaccines · Birth to 18 years</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { bg: 'bg-blue-50', border: 'border-blue-200', label: 'Scheduled' },
                { bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'Given' },
                { bg: 'bg-green-100', border: 'border-green-300', label: 'Auto-given' },
                { bg: 'bg-amber-50', border: 'border-amber-200', label: 'Catch-up' },
                { bg: 'bg-red-50', border: 'border-red-200', label: 'Missed' },
                { bg: 'bg-slate-100', border: 'border-slate-300', label: 'Expired' },
              ].map(({ bg, border, label }) => (
                <span key={label} className="flex items-center gap-1 text-[10px] text-slate-500">
                  <span className={`inline-block h-2.5 w-2.5 rounded-sm border ${bg} ${border}`} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <VaccineTable
            groups={engine.groups}
            schedule={engine.schedule}
            dob={dob}
            curDate={new Date()}
            ageDays={engine.age.days}
            ageGateOn={engine.ageGateOn}
            mv={wrappedMv}
            onOpenGive={handleOpenGive}
            ageGateCheck={(id, action) => {
              const v = VACCINE_NODES.find((x) => x.id === id);
              if (!v) return { ok: true };
              const ad = engine.age!.days;
              if (action === 'given') {
                if (v.catchupMaxAgeDays !== null && ad > v.catchupMaxAgeDays)
                  return { ok: false, msg: `${v.name} catch-up window closed at ${v.catchupMaxAgeDays} days (child is ${ad} days).` };
                if (ad < v.windowStartDays)
                  return { ok: false, msg: `${v.name} cannot be administered yet — window opens at ${v.windowStartDays} days (child is ${ad} days).` };
                if (ad > v.windowEndDays && v.catchupMaxAgeDays === null)
                  return { ok: false, msg: `${v.name} window has closed at ${v.windowEndDays} days. No catch-up available.` };
                const prev = VACCINE_NODES.find(x => x.series === v.series && x.seriesIndex === (v.seriesIndex ?? 0) - 1);
                if (prev) {
                  const pn = engine.schedule[prev.id];
                  if (pn && pn.status === 'given' && pn.given_date && v.minIntervalFromPrevDays != null) {
                    const earliest = new Date(pn.given_date.getTime() + v.minIntervalFromPrevDays * 86400000);
                    if (new Date(dob.getTime() + ad * 86400000) < earliest) {
                      const dL = Math.ceil((earliest.getTime() - (dob.getTime() + ad * 86400000)) / 86400000);
                      return { ok: false, msg: `${v.name} requires ${v.minIntervalFromPrevDays} days after ${prev.name}. Earliest: ${earliest.toLocaleDateString('en-IN')} — ${dL} day${dL !== 1 ? 's' : ''} remaining.` };
                    }
                  }
                  if (pn && pn.status !== 'given' && pn.status !== 'skipped')
                    return { ok: false, msg: `${v.name} cannot be administered — ${prev.name} has not yet been given.` };
                }
              }
              if (action === 'missed' && ad < v.windowEndDays)
                return { ok: false, msg: `${v.name} cannot be marked missed — window still open until ${v.windowEndDays} days (child is ${ad} days).` };
              return { ok: true };
            }}
          />
        </div>
      )}

      {/* ── Engine log (collapsible) ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <button
          onClick={() => setLogOpen(p => !p)}
          className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Engine Log</h3>
            <p className="text-xs text-slate-400">Rule evaluations and schedule decisions</p>
          </div>
          {logOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
        </button>
        {logOpen && (
          <div className="border-t border-slate-100">
            <EngineLog logs={engine.logs} open={logOpen} onToggle={() => setLogOpen(p => !p)} />
          </div>
        )}
      </div>

      {/* ── Give Vaccine Modal ── */}
      {giveNode && giveEntry && (
        <GiveVaccineModal
          key={giveNodeId}
          isOpen={giveModalOpen}
          onClose={() => { setGiveModalOpen(false); setGiveNodeId(''); }}
          onConfirm={handleConfirmGive}
          nodeId={giveNodeId}
          scheduleEntry={giveEntry}
          dob={dob}
          curDate={curDate}
          allEntries={engine.schedule}
        />
      )}

    </div>
  );
}

/* ── Sub-components ── */

function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <p className="text-2xl font-bold text-slate-900 font-mono tracking-wider">
        {t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </p>
      <p className="text-xs text-slate-500 mt-0.5">
        {t.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
      </p>
    </>
  );
}

function StatCard({ n, label, icon, bg, border, text }: {
  n: number; label: string; icon: React.ReactNode;
  bg: string; border: string; text: string;
}) {
  return (
    <div className={`rounded-xl border ${border} ${bg} p-3 text-center`}>
      <div className={`flex justify-center mb-1 ${text}`}>{icon}</div>
      <p className={`text-2xl font-bold leading-none ${text}`}>{n}</p>
      <p className="mt-1 text-[10px] font-medium text-slate-500 uppercase tracking-wide">{label}</p>
    </div>
  );
}

function ToggleRow({ label, sub, checked, onChange }: {
  label: string; sub: string; checked: boolean; onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
      <label className="relative h-5 w-9 shrink-0 cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" />
        <div className="absolute inset-0 rounded-full bg-slate-200 transition-colors peer-checked:bg-primary" />
        <div className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
      </label>
    </div>
  );
}
