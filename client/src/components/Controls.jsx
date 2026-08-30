import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Compass, AlertTriangle, Radio } from 'lucide-react';

export default function Controls({ onMove, facing = 'E', disabled = false }) {
  const getFacingLabel = (dir) => {
    switch (dir) {
      case 'N': return { name: 'NORTH', deg: '0°' };
      case 'E': return { name: 'EAST', deg: '90°' };
      case 'S': return { name: 'SOUTH', deg: '180°' };
      case 'W': return { name: 'WEST', deg: '270°' };
      default: return { name: 'EAST', deg: '90°' };
    }
  };

  const facingInfo = getFacingLabel(facing);

  return (
    <div className="w-full space-y-4">
      {/* 1. Head-Directional Compass HUD */}
      <div className="glass-panel-mars rounded-xl p-3.5 flex items-center justify-between border border-orange-500/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-950/60 border border-orange-500/40 flex items-center justify-center text-orange-400">
            <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-orange-300/80">ROVER HEAD ORIENTATION</div>
            <div className="text-base font-bold font-orbitron text-orange-200">
              {facingInfo.name} <span className="text-xs text-orange-400 font-mono">({facingInfo.deg})</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-mono text-slate-400">PROPULSION</div>
          <div className="text-xs font-bold font-rajdhani text-cyan-400">HEAD-DIRECTIONAL</div>
        </div>
      </div>

      {/* 2. Primary Navigation Keypad (Always visible without scrolling) */}
      <div className="glass-panel rounded-2xl p-4 border border-cyan-500/20 space-y-3">
        <div className="text-xs font-rajdhani font-semibold text-slate-300 tracking-wider flex items-center justify-between">
          <span>MANUAL DRIVE CONSOLE</span>
          <span className="text-[10px] text-amber-400 font-mono animate-pulse">⚠️ CORRUPTED MAPPINGS</span>
        </div>

        <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
          {/* Top Row: Empty / UP / Empty */}
          <div />
          <button
            onClick={() => onMove('UP')}
            disabled={disabled}
            className="py-3 rounded-xl btn-space-cyber flex flex-col items-center justify-center gap-1 active:scale-95 disabled:opacity-40"
            title="UP Control Input"
          >
            <ArrowUp className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold">UP</span>
          </button>
          <div />

          {/* Middle Row: LEFT / CENTER ICON / RIGHT */}
          <button
            onClick={() => onMove('LEFT')}
            disabled={disabled}
            className="py-3 rounded-xl btn-space-cyber flex flex-col items-center justify-center gap-1 active:scale-95 disabled:opacity-40"
            title="LEFT Control Input"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold">LEFT</span>
          </button>

          <div className="py-2 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center text-cyan-400/70 shadow-inner">
            <Radio className="w-5 h-5 animate-pulse" />
            <span className="text-[8px] font-mono text-slate-500 font-bold">GRID</span>
          </div>

          <button
            onClick={() => onMove('RIGHT')}
            disabled={disabled}
            className="py-3 rounded-xl btn-space-cyber flex flex-col items-center justify-center gap-1 active:scale-95 disabled:opacity-40"
            title="RIGHT Control Input"
          >
            <ArrowRight className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold">RIGHT</span>
          </button>

          {/* Bottom Row: Empty / DOWN / Empty */}
          <div />
          <button
            onClick={() => onMove('DOWN')}
            disabled={disabled}
            className="py-3 rounded-xl btn-space-cyber flex flex-col items-center justify-center gap-1 active:scale-95 disabled:opacity-40"
            title="DOWN Control Input"
          >
            <ArrowDown className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold">DOWN</span>
          </button>
          <div />
        </div>
      </div>

      {/* 3. Persistent Side-Panel UI Instructions (HUD Corner) */}
      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/90 space-y-2.5 text-xs text-slate-300 font-mono">
        <div className="flex items-center gap-2 text-cyan-400 font-bold font-rajdhani text-sm border-b border-slate-800 pb-1.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>ROUND 1 PROTOCOL DIRECTIVES</span>
        </div>
        <div className="space-y-2 text-[11px] leading-relaxed">
          <div className="flex items-start gap-1.5">
            <span className="text-amber-400 font-bold">•</span>
            <span><strong className="text-amber-300">Interface Corrupted:</strong> Control buttons are mismatched—test inputs to decipher true direction mapping.</span>
          </div>
          <div className="flex items-start gap-1.5">
            <span className="text-cyan-400 font-bold">•</span>
            <span><strong className="text-cyan-300">Checkpoint Required:</strong> Reach the halfway checkpoint, solve the riddle to clear path locks, and make it to the relay station.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
