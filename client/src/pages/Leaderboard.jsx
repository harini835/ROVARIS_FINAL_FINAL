import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { Trophy, Radio, Sparkles, Lock } from 'lucide-react';
import VictoryScreen from '../components/VictoryScreen';

export default function Leaderboard() {
  const { socket, gameSession } = useSocket();
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    if (!socket) return;

    socket.emit('get_leaderboard', (res) => {
      if (res && res.success) setLeaderboard(res.leaderboard.leaderboard || []);
    });

    socket.on('leaderboard_update', (data) => {
      if (data && data.leaderboard) setLeaderboard(data.leaderboard);
    });

    return () => {
      socket.off('leaderboard_update');
    };
  }, [socket]);

  // If game is in victory phase, render the full 3D podium view
  if (gameSession.phase === 'victory') {
    return (
      <div className="min-h-screen w-full space-bg text-slate-100 px-4 py-8 select-none">
        <VictoryScreen leaderboard={leaderboard} />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full space-bg text-slate-100 px-4 py-8 select-none overflow-x-hidden font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold tracking-widest uppercase animate-pulse">
            <Radio className="w-4 h-4 text-cyan-400" />
            <span>LIVE MISSION LEADERBOARD • MARS SECTOR 7</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-amber-400 text-glow-cyan">
            ROVARIS SQUADRON RANKINGS
          </h1>
          <p className="text-sm font-rajdhani text-slate-300">
            Real-time score accumulation across Rover Navigation, Power Stabilization, and Signal Recovery.
          </p>
        </header>

        {/* Live Scoreboard Table */}
        <div className="glass-panel rounded-2xl p-6 border-cyan-500/20 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold font-orbitron text-slate-100">
                ACTIVE SQUADRON STANDINGS
              </h2>
            </div>
            <div className="text-xs font-mono text-cyan-400">
              STATUS: REAL-TIME SYNCHRONIZED
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase">
                  <th className="py-3 px-3">RANK</th>
                  <th className="py-3 px-3">SQUADRON NAME</th>
                  <th className="py-3 px-3 text-center">ROUND 1</th>
                  <th className="py-3 px-3 text-center">ROUND 2</th>
                  <th className="py-3 px-3 text-center">ROUND 3</th>
                  <th className="py-3 px-3 text-right">TOTAL PTS</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Standby for squadron telemetry stream...
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((team, idx) => (
                    <tr
                      key={team.id || idx}
                      className={`border-b border-slate-800/60 hover:bg-slate-900/40 transition-colors ${
                        idx === 0 ? 'bg-amber-500/10' : idx === 1 ? 'bg-slate-500/5' : idx === 2 ? 'bg-amber-900/10' : ''
                      }`}
                    >
                      <td className="py-3.5 px-3">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-bold font-orbitron text-xs ${
                          idx === 0
                            ? 'bg-amber-400 text-black shadow-[0_0_10px_#ffd700]'
                            : idx === 1
                            ? 'bg-slate-300 text-black'
                            : idx === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold font-rajdhani text-base text-slate-100">
                        {team.name}
                      </td>
                      <td className="py-3.5 px-3 text-center text-slate-400 font-mono text-xs">
                        <span className="inline-flex items-center gap-1 text-amber-400/80">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-center text-slate-400 font-mono text-xs">
                        <span className="inline-flex items-center gap-1 text-amber-400/80">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-center text-slate-400 font-mono text-xs">
                        <span className="inline-flex items-center gap-1 text-amber-400/80">
                          <Lock className="w-3 h-3" /> LOCKED
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-bold text-xs font-orbitron text-cyan-300">
                        <span className="inline-flex items-center gap-1 text-cyan-400/80">
                          <Lock className="w-3 h-3 text-amber-400" /> REVEAL AT END
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
