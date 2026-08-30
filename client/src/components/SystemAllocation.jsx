import React from 'react';
import { Battery, Zap, Check, X, ShieldAlert, Cpu, Radio, Compass, Thermometer, Eye, RadioTower, HeartPulse } from 'lucide-react';

const SYSTEM_ICONS = {
  comm: Radio,
  drive: Cpu,
  nav: Compass,
  thermal: Thermometer,
  radar: Eye,
  beacon: RadioTower,
  aux: HeartPulse
};

export default function SystemAllocation({
  systems = [],
  powerBudget = 90,
  powerUsed = 0,
  powerRemaining = 90,
  onToggleSystem,
  onAdvanceDecision,
  phase = 'allocation',
  decisionType = null,
  disabled = false
}) {
  const percentage = Math.min(100, Math.round((powerUsed / powerBudget) * 100));

  // Determine whether the confirm button is validly clickable
  const hasSelectedNew = systems.some((s) => !s.isBaseline && s.active);
  const canAffordAny = systems.some((s) => !s.isBaseline && s.cost <= powerRemaining);
  const hasShutDown = systems.some((s) => s.isBaseline && !s.active);

  const isConfirmDisabled = disabled || (
    decisionType === 'power_boost'
      ? (canAffordAny && !hasSelectedNew)
      : decisionType === 'forced_shutdown'
      ? !hasShutDown
      : false
  );

  return (
    <div className="w-full space-y-6 select-none">
      {/* Power Budget HUD Bar */}
      <div className="glass-panel-mars rounded-2xl p-5 border border-orange-500/40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400 flex items-center justify-center text-orange-400 shadow-[0_0_15px_rgba(255,87,34,0.4)]">
              <Battery className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-orange-300/80 uppercase tracking-widest">
                ROVER AUXILIARY POWER CELL
              </div>
              <h2 className="text-xl font-bold font-orbitron text-white">
                EMERGENCY POWER ALLOCATION
              </h2>
            </div>
          </div>

          <div className="text-right font-mono">
            <div className="text-xs text-slate-400">POWER ALLOCATED</div>
            <div className="text-2xl font-bold font-orbitron">
              <span className={powerRemaining === 0 ? 'text-amber-400' : 'text-cyan-400'}>{powerUsed}</span>
              <span className="text-sm text-slate-500"> / {powerBudget} Units</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="relative w-full h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              percentage > 90
                ? 'bg-gradient-to-r from-amber-500 to-red-500 shadow-[0_0_10px_#ef4444]'
                : 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_10px_#00e5ff]'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
          <span>SURPLUS AVAILABLE: <strong className="text-emerald-400">{powerRemaining} Units</strong></span>
          <span>SYSTEM DEMAND: <strong>160 Units (Sacrifices Required)</strong></span>
        </div>
      </div>

      {/* Decision Banner if in Decision phase */}
      {decisionType && (
        <div className={`p-5 rounded-2xl border font-mono text-xs flex flex-wrap items-center justify-between gap-4 ${
          decisionType === 'power_boost'
            ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200 shadow-[0_0_25px_rgba(0,230,118,0.2)]'
            : 'bg-rose-950/70 border-rose-400 text-rose-200 shadow-[0_0_25px_rgba(244,63,94,0.2)]'
        }`}>
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 shrink-0 animate-bounce" />
            <div>
              <div className="text-sm font-bold font-orbitron">
                {decisionType === 'power_boost' ? '⚡ RECOVERY SUCCESS: +15 POWER UNITS GAINED' : '⚠️ RECOVERY FAILED: POWER LOSS INCURRED'}
              </div>
              <div className="text-xs text-slate-300">
                {decisionType === 'power_boost'
                  ? 'Click any unselected offline system below to power it online. You can select and deselect freely before confirming.'
                  : 'Click an active system below to shut it down. You can change your selection freely before confirming.'}
              </div>
            </div>
          </div>

          {onAdvanceDecision && (
            <div className="flex flex-col items-end gap-1">
              <button
                onClick={onAdvanceDecision}
                disabled={isConfirmDisabled}
                className={`px-6 py-2.5 rounded-xl font-bold font-mono text-xs flex items-center gap-2 transition-all ${
                  isConfirmDisabled
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-50'
                    : decisionType === 'power_boost'
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(16,185,129,0.5)] cursor-pointer'
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.5)] cursor-pointer'
                }`}
              >
                <span>{decisionType === 'power_boost' ? 'CONFIRM SELECTION ➔' : 'CONFIRM SHUTDOWN ➔'}</span>
              </button>
              {isConfirmDisabled && (
                <div className="text-[10px] font-mono text-amber-400">
                  {decisionType === 'power_boost'
                    ? 'Select 1 unselected system below first'
                    : 'Select 1 active system to shut down first'}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 7 Systems Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {systems.map((sys) => {
          const Icon = SYSTEM_ICONS[sys.id] || Zap;
          const isActive = sys.active;
          const isBaseline = Boolean(sys.isBaseline);

          let canToggle = false;
          let badgeText = isActive ? 'ONLINE' : 'OFFLINE';
          let badgeClass = isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40';

          if (!disabled) {
            if (phase === 'allocation') {
              canToggle = true;
            } else if (decisionType === 'power_boost') {
              if (isBaseline) {
                canToggle = false; // Baseline active systems locked
                badgeText = 'LOCKED ONLINE';
                badgeClass = 'bg-slate-800 text-slate-400 border border-slate-700';
              } else {
                if (isActive) {
                  canToggle = true; // Can deselect newly selected unselected system
                  badgeText = 'SELECTED (CLICK TO DESELECT)';
                  badgeClass = 'bg-cyan-500/30 text-cyan-200 border border-cyan-400 animate-pulse';
                } else if (sys.cost <= powerRemaining) {
                  canToggle = true; // Can select unselected offline system
                  badgeText = 'AVAILABLE (CLICK TO SELECT)';
                  badgeClass = 'bg-emerald-950/80 text-emerald-300 border border-emerald-500';
                } else {
                  badgeText = 'INSUFFICIENT POWER';
                  badgeClass = 'bg-slate-900 text-slate-500 border border-slate-800';
                }
              }
            } else if (decisionType === 'forced_shutdown') {
              if (!isBaseline) {
                canToggle = false; // Cannot activate offline systems
                badgeText = 'OFFLINE';
                badgeClass = 'bg-slate-900 text-slate-500 border border-slate-800';
              } else {
                if (isActive) {
                  canToggle = true; // Can click to sacrifice/shut down
                  badgeText = 'ACTIVE (CLICK TO SHUTDOWN)';
                  badgeClass = 'bg-amber-950/80 text-amber-300 border border-amber-500';
                } else {
                  canToggle = true; // Can click to restore/cancel shutdown
                  badgeText = 'STAGED SHUTDOWN (CLICK TO RESTORE)';
                  badgeClass = 'bg-rose-950/90 text-rose-300 border border-rose-500 animate-pulse';
                }
              }
            }
          }

          return (
            <div
              key={sys.id}
              onClick={() => canToggle && onToggleSystem(sys.id)}
              className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-3 ${
                isActive
                  ? 'bg-cyan-950/40 border-cyan-400/80 shadow-[0_0_20px_rgba(0,229,255,0.15)] ring-1 ring-cyan-500/30'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 opacity-80'
              } ${canToggle ? 'cursor-pointer hover:scale-[1.01]' : 'cursor-not-allowed opacity-60'}`}
            >
              {/* Top Row: Icon + Name + Cost Badge */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isActive ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'bg-slate-800 text-slate-500'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-rajdhani text-slate-100">{sys.name}</h3>
                    <div className="text-[10px] font-mono text-cyan-400">COST: {sys.cost} UNITS</div>
                  </div>
                </div>

                <div className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1.5 ${badgeClass}`}>
                  {isActive ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  <span>{badgeText}</span>
                </div>
              </div>

              {/* Advantage & Disadvantage Tooltips */}
              <div className="space-y-1.5 text-xs font-mono border-t border-slate-800/80 pt-2.5">
                <div className="text-slate-300">
                  <strong className="text-emerald-400">ADVANTAGE:</strong> {sys.advantage}
                </div>
                <div className="text-slate-400">
                  <strong className="text-rose-400">OFFLINE PENALTY:</strong> {sys.disadvantage}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
