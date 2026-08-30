import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { Rocket, Users, Radio, ShieldCheck, ArrowRight, Sparkles, LogOut } from 'lucide-react';
import CinematicStoryline from '../components/CinematicStoryline';

export default function Login() {
  const { team, login, logout, connected, gameSession, lobbyTeams } = useSocket();
  const [teamName, setTeamName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCinematic, setShowCinematic] = useState(false);
  const navigate = useNavigate();

  // Phase synchronization
  useEffect(() => {
    if (team) {
      if (gameSession.phase === 'intro_cinematic' || gameSession.phase === 'main_storyline') {
        setShowCinematic(true);
      } else if (gameSession.phase === 'round1' || gameSession.phase === 'round2' || gameSession.phase === 'round3' || gameSession.phase === 'victory') {
        setShowCinematic(false);
        navigate('/team');
      }
    }
  }, [team, gameSession.phase, navigate]);

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError('');

    const clean = teamName.trim();
    if (!clean) {
      setError('Please enter your squadron team name.');
      return;
    }

    setLoading(true);
    login(clean, (res) => {
      setLoading(false);
      if (!res || !res.success) {
        setError(res?.error || 'Failed to authenticate team.');
      }
    });
  };

  const handleCinematicComplete = () => {
    setShowCinematic(false);
    if (gameSession.phase === 'round1' || gameSession.phase === 'round2' || gameSession.phase === 'round3') {
      navigate('/team');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between space-bg text-slate-100 px-4 py-6 select-none overflow-hidden font-sans">
      {/* 1. Ambient Floating Stars */}
      <div className="stars-container">
        {[...Array(70)].map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              top: `${(i * 17 + 7) % 100}%`,
              left: `${(i * 23 + 13) % 100}%`,
              width: `${(i % 3) + 1.5}px`,
              height: `${(i % 3) + 1.5}px`,
              '--twinkle-duration': `${2 + (i % 4)}s`
            }}
          />
        ))}

        {/* Diagonal Shooting Stars */}
        <div className="absolute top-12 right-24 w-36 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent shooting-star-1 pointer-events-none opacity-80" />
        <div className="absolute top-36 right-1/3 w-48 h-[2px] bg-gradient-to-r from-transparent via-amber-300 to-transparent shooting-star-2 pointer-events-none opacity-70" />
      </div>

      {/* 2. Gliding Spacecraft / Orbiter cruising horizontally across the cosmos */}
      <div className="fixed top-8 left-0 z-0 pointer-events-none animate-spacecraft">
        <div className="relative flex items-center">
          {/* Cyan Ion Engine Flame Trail */}
          <div className="w-20 h-2 bg-gradient-to-l from-cyan-400 via-blue-500 to-transparent rounded-full filter blur-[1px] -mr-2 animate-pulse" />
          
          {/* Spacecraft SVG */}
          <svg className="w-16 h-10 text-slate-300 filter drop-shadow-[0_0_12px_rgba(0,229,255,0.6)]" viewBox="0 0 64 36" fill="none">
            {/* Main fuselage */}
            <path d="M4 18 L24 10 L48 14 L62 18 L48 22 L24 26 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
            {/* Cockpit canopy */}
            <polygon points="36,15 48,16 48,20 36,21" fill="#00e5ff" />
            {/* Upper delta wing & solar array */}
            <polygon points="20,11 34,2 44,14" fill="#1e293b" stroke="#00e5ff" strokeWidth="0.8" />
            {/* Lower delta wing */}
            <polygon points="20,25 34,34 44,22" fill="#1e293b" stroke="#00e5ff" strokeWidth="0.8" />
            {/* Engine nozzle */}
            <rect x="2" y="15" width="4" height="6" fill="#0284c7" />
            {/* Flashing Navigation Beacon */}
            <circle cx="60" cy="18" r="2" fill="#ff0055" className="animate-ping" />
          </svg>
        </div>
      </div>

      {/* Cinematic Modal Overlay if active */}
      {showCinematic && (
        <CinematicStoryline
          type="intro"
          onComplete={handleCinematicComplete}
          isAdmin={false}
        />
      )}

      {/* Top Bar Header */}
      <header className="relative z-10 w-full max-w-5xl flex items-center justify-between py-2 border-b border-cyan-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-700 flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.4)]">
            <Radio className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="text-[10px] tracking-widest text-cyan-400 font-mono">SECTOR 7 • MARS INITIATIVE</div>
            <h2 className="text-sm font-bold font-orbitron text-slate-200">ROVARIS MISSION CONTROL</h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-xs font-mono">
            <span className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#00e676]' : 'bg-rose-500'}`} />
            <span className="text-slate-300">{connected ? 'RELAY ONLINE' : 'CONNECTING...'}</span>
          </div>

          {team && (
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-950/60 border border-rose-700/60 text-rose-300 hover:bg-rose-900/80 text-xs font-mono transition-colors cursor-pointer"
              title="Leave lobby and log in as different team"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>LEAVE LOBBY</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Center Stage: Login Form OR Kahoot Waiting Room */}
      <main className="relative z-10 w-full max-w-4xl my-auto py-6 flex flex-col items-center">
        {!team ? (
          /* ========================================================
             1. LOGIN FORM (TEAM NAME ONLY WITH ANIMATED ROVER & SPACE)
             ======================================================== */
          <div className="w-full max-w-md space-y-7 animate-in fade-in zoom-in-95 duration-300">
            {/* Animated Martian Surface & Exploration Rover */}
            <div className="relative mx-auto w-56 h-48 rounded-2xl bg-gradient-to-b from-orange-950/40 via-red-950/30 to-black/80 p-2 border border-orange-500/40 flex flex-col items-center justify-end overflow-hidden shadow-[0_0_50px_rgba(255,87,34,0.25)]">
              {/* Mars Horizon with Craters */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-amber-900/90 via-orange-950 to-transparent">
                {/* Surface texture & ridges */}
                <div className="absolute bottom-2 left-4 w-12 h-3 rounded-full bg-orange-950/90 border-b border-orange-700/50" />
                <div className="absolute bottom-4 right-6 w-16 h-4 rounded-full bg-orange-950/90 border-b border-orange-700/50" />
                <div className="absolute bottom-0 inset-x-0 h-2 bg-gradient-to-r from-orange-800 via-amber-700 to-orange-900 border-t border-orange-500/40" />
              </div>

              {/* Sweeping Laser Radar Beam */}
              <div className="absolute top-6 left-1/2 -translate-x-1/2 w-32 h-20 pointer-events-none overflow-hidden">
                <div className="w-full h-full bg-gradient-to-b from-cyan-400/25 to-transparent animate-radar-sweep transform origin-bottom" style={{ clipPath: 'polygon(50% 100%, 0% 0%, 100% 0%)' }} />
              </div>

              {/* Animated Mars Rover */}
              <div className="relative z-10 mb-2 animate-suspension">
                <div className="relative w-36 h-24">
                  {/* Mast Camera Turret with Pulsing Sensor */}
                  <div className="absolute top-1 left-7 w-3.5 h-10 bg-slate-400 border border-slate-900 rounded-t-xs flex flex-col items-center">
                    <div className="w-6 h-4 -mt-2 bg-slate-200 border-2 border-slate-900 rounded-sm flex items-center justify-around px-0.5">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    </div>
                  </div>

                  {/* High-Gain Antenna Dish */}
                  <div className="absolute top-2 right-6 w-5 h-7 border-l-2 border-slate-400 flex flex-col items-center">
                    <div className="w-5 h-3 bg-slate-300 border border-slate-900 rounded-full rotate-45 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                    </div>
                  </div>

                  {/* Solar Panel Array */}
                  <div className="absolute top-8 left-3 w-28 h-3.5 bg-blue-950 border-2 border-slate-700 rounded-xs shadow-[0_0_8px_rgba(0,229,255,0.4)]">
                    <div className="grid grid-cols-6 h-full divide-x divide-cyan-500/40">
                      {[...Array(6)].map((_, i) => <div key={i} className="bg-blue-900/60" />)}
                    </div>
                  </div>

                  {/* Main Rover Chassis */}
                  <div className="absolute top-11 left-4 w-28 h-8 bg-gradient-to-r from-red-600 via-orange-600 to-slate-300 rounded-sm border-2 border-slate-900 flex items-center justify-between px-2 shadow-lg">
                    <span className="text-[9px] font-black font-orbitron text-white tracking-widest">ROVARIS</span>
                    <span className="text-[7px] font-mono text-slate-900 font-bold bg-white/80 px-1 rounded-xs">MARS-7</span>
                  </div>

                  {/* Rocker-Bogie Suspension Arms */}
                  <div className="absolute top-16 left-3 w-30 h-3 border-b-2 border-slate-700" />

                  {/* 4 Animated Rotating Wheels */}
                  <div className="absolute -bottom-1 left-2 flex items-center gap-1.5">
                    {/* Wheel 1 */}
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-400 flex items-center justify-center animate-wheel shadow-md">
                      <div className="w-3 h-0.5 bg-slate-300" />
                      <div className="w-0.5 h-3 bg-slate-300 absolute" />
                    </div>
                    {/* Wheel 2 */}
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-400 flex items-center justify-center animate-wheel shadow-md">
                      <div className="w-3 h-0.5 bg-slate-300" />
                      <div className="w-0.5 h-3 bg-slate-300 absolute" />
                    </div>
                    {/* Wheel 3 */}
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-400 flex items-center justify-center animate-wheel shadow-md">
                      <div className="w-3 h-0.5 bg-slate-300" />
                      <div className="w-0.5 h-3 bg-slate-300 absolute" />
                    </div>
                    {/* Wheel 4 */}
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-400 flex items-center justify-center animate-wheel shadow-md">
                      <div className="w-3 h-0.5 bg-slate-300" />
                      <div className="w-0.5 h-3 bg-slate-300 absolute" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Glowing Space Title */}
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-5xl font-black font-orbitron tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-orange-400 text-glow-cyan">
                ROVARIS MISSION CONTROL
              </h1>
              <p className="text-xs md:text-sm font-rajdhani font-semibold tracking-widest text-cyan-300 uppercase">
                SQUADRON AUTHENTICATION & BRIEFING
              </p>
            </div>

            {/* Single Input Form: Team Name Only */}
            <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 md:p-8 space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-rajdhani font-bold text-slate-300 uppercase tracking-wider">
                  ENTER TEAM NAME
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSubmit(e);
                      }
                    }}
                    placeholder="e.g. Apollo Pioneers, Ares VII, Orion..."
                    maxLength={30}
                    autoFocus
                    className="w-full bg-black/70 border border-cyan-500/40 rounded-xl px-4 py-3.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 text-lg font-rajdhani font-bold transition-all shadow-inner"
                  />
                  <div className="absolute right-3.5 top-3.5 text-cyan-400">
                    <Rocket className="w-6 h-6 opacity-70" />
                  </div>
                </div>
              </div>

              {error && (
                <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 rounded-lg p-2.5 font-mono text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !connected}
                className="w-full py-4 rounded-xl btn-space-mars text-lg flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'AUTHENTICATING...' : 'JOIN MISSION LOBBY [ENTER ↵]'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="text-center text-[11px] text-slate-500 font-mono">
                Press <strong>Enter</strong> to register and proceed to the waiting lobby.
              </div>
            </form>
          </div>
        ) : (
          /* ========================================================
             2. KAHOOT-STYLE WAITING ROOM LOBBY
             ======================================================== */
          <div className="w-full space-y-8 animate-in fade-in duration-300">
            {/* Header Status Banner */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-widest uppercase animate-pulse">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>CONNECTED TO MARS RELAY LINK</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-black font-orbitron text-white tracking-wide">
                ROVARIS MISSION CONTROL — WAITING ARENA
              </h1>
              <div className="text-base md:text-lg font-rajdhani font-semibold text-amber-400 tracking-wider animate-pulse">
                {gameSession.phase === 'intro_cinematic' || gameSession.phase === 'main_storyline'
                  ? 'MAIN STORYLINE COMPLETED • WAITING FOR MISSION CONTROL TO INITIATE ROUND 1....'
                  : 'WAITING FOR MISSION CONTROL TO INITIATE MISSION....'}
              </div>
            </div>

            {/* Current Team Badge */}
            <div className="max-w-md mx-auto p-4 rounded-2xl glass-panel-gold flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] text-amber-300 font-mono uppercase">YOUR REGISTERED SQUADRON</div>
                  <div className="text-xl font-bold font-orbitron text-amber-200">{team.name}</div>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                READY
              </span>
            </div>

            {/* Kahoot-Style Connected Teams Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono px-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <span>CONNECTED SQUADRONS ({lobbyTeams.length})</span>
                </div>
                <span>AUTO-SYNCED</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {lobbyTeams.map((t, idx) => {
                  const isCurrent = t.id === team.id;
                  return (
                    <div
                      key={t.id || idx}
                      className={`p-4 rounded-xl border transition-all duration-300 flex items-center gap-3 ${
                        isCurrent
                          ? 'bg-cyan-950/60 border-cyan-400 shadow-[0_0_20px_rgba(0,229,255,0.25)] scale-105'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-3 h-3 rounded-full shrink-0 ${
                          t.connected ? 'bg-emerald-400 shadow-[0_0_8px_#00e676]' : 'bg-slate-600'
                        }`}
                      />
                      <div className="truncate">
                        <div className="text-sm font-bold font-rajdhani text-slate-100 truncate">
                          {t.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {isCurrent ? 'YOU' : 'SQUADRON'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mission Protocol Alert Box */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 font-mono space-y-1 text-center">
              <div>⚠️ Standby at your terminal. All round storylines and timers are server-synchronized.</div>
              <div>When Mission Control triggers deployment, your screen will automatically launch the mission sequence.</div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-5xl text-center py-4 text-xs text-slate-500 font-mono flex items-center justify-between border-t border-slate-900">
        <div>ROVARIS MISSION CONTROL • MARS 2026</div>
        <div className="flex items-center gap-4">
          <a href="/leaderboard" className="hover:text-cyan-400 transition-colors">PUBLIC LEADERBOARD</a>
          <a href="/admin" className="hover:text-amber-400 transition-colors">MISSION CONTROL ADMIN</a>
        </div>
      </footer>
    </div>
  );
}
