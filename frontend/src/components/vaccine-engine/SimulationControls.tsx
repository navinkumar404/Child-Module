'use client';

interface SimulationControlsProps {
  mode: 'manual' | 'auto' | 'realtime';
  onModeChange: (mode: 'manual' | 'auto' | 'realtime') => void;
  playing: boolean;
  onPlayToggle: () => void;
  playSpeed: number;
  onSpeedChange: (speed: number) => void;
  onStep: (delta: number) => void;
  autoAdminOn: boolean;
  onAutoAdminToggle: () => void;
  ageGateOn: boolean;
  onAgeGateToggle: () => void;
}

export default function SimulationControls({
  mode, onModeChange, playing, onPlayToggle, playSpeed, onSpeedChange,
  onStep, autoAdminOn, onAutoAdminToggle, ageGateOn, onAgeGateToggle,
}: SimulationControlsProps) {
  const speedLabel = playSpeed < 200 ? 'Slow' : playSpeed < 500 ? 'Normal' : playSpeed < 750 ? 'Fast' : 'Turbo';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      {/* Mode tabs */}
      <div className="flex overflow-hidden rounded-lg border border-[#2E86C1]">
        {(['manual', 'auto', 'realtime'] as const).map((m) => (
          <button
            key={m}
            onClick={() => onModeChange(m)}
            className={`flex-1 py-2 text-[10px] font-bold transition-colors ${
              mode === m
                ? 'bg-[#154360] text-white'
                : 'bg-white text-[#2E86C1] hover:bg-[#EBF5FB]'
            }`}
          >
            {m === 'manual' ? 'Manual' : m === 'auto' ? 'Auto-play' : 'Real-time'}
          </button>
        ))}
      </div>

      {/* Manual mode */}
      {mode === 'manual' && (
        <div className="space-y-2">
          <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs text-slate-500">
            Drag the slider or use the step buttons to advance the child&apos;s simulated age.
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <button onClick={() => onStep(-1)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">
              − 1 day
            </button>
            <button onClick={() => onStep(7)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">
              + 1 week
            </button>
            <button onClick={() => onStep(30)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">
              + 1 month
            </button>
            <button onClick={() => onStep(365)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">
              + 1 year
            </button>
          </div>
        </div>
      )}

      {/* Auto mode */}
      {mode === 'auto' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs text-slate-500">
            Advances day by day. All six rules fire every day. Stops at 18 years.
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={onPlayToggle}
              className={`rounded px-4 py-1.5 text-[10px] font-bold ${
                playing ? 'bg-[#E67E22] text-white' : 'bg-[#1E8449] text-white'
              }`}
            >
              {playing ? '⏸ Pause' : '▶ Play'}
            </button>
            <button onClick={() => onStep(-1)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">
              − 1 day
            </button>
            <button onClick={() => onStep(7)} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50">
              + 1 week
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[10px] font-medium text-slate-500">Speed</label>
            <input
              type="range"
              min={20}
              max={980}
              value={playSpeed}
              step={20}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="flex-1"
            />
            <span className="min-w-[36px] text-[10px] font-bold text-[#154360]">{speedLabel}</span>
          </div>
        </div>
      )}

      {/* Realtime mode */}
      {mode === 'realtime' && (
        <div className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3 text-xs text-slate-500">
          Locked to today&apos;s actual date. Engine re-evaluates every minute — this is the production behaviour.
        </div>
      )}

      {/* Toggles */}
      <div className="space-y-2 border-t border-slate-100 pt-3">
        <ToggleRow
          label="Auto-administer overdue doses"
          sub="Marks overdue doses as administered automatically"
          checked={autoAdminOn}
          onChange={onAutoAdminToggle}
        />
        <ToggleRow
          label="Age-gate validation"
          sub="Blocks recording if age is not appropriate"
          checked={ageGateOn}
          onChange={onAgeGateToggle}
        />
      </div>
    </div>
  );
}

function ToggleRow({ label, sub, checked, onChange }: {
  label: string;
  sub: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-[11px] font-medium text-slate-800">{label}</div>
        <div className="text-[9px] text-slate-400">{sub}</div>
      </div>
      <button
        onClick={onChange}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? 'bg-[#1E8449]' : 'bg-slate-300'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : ''}`}
        />
      </button>
    </div>
  );
}
