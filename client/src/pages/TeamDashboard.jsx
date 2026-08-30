import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { Radio, ShieldAlert, Trophy, Compass, HelpCircle, CheckCircle2, Clock, AlertTriangle, ArrowRight, Zap, Sparkles, Lock } from 'lucide-react';

import MazeViewer from '../components/MazeViewer';
import Controls from '../components/Controls';
import DinoRunner from '../components/DinoRunner';
import SystemAllocation from '../components/SystemAllocation';
import Hangman from '../components/Hangman';
import MorseDecoder from '../components/MorseDecoder';
import CinematicStoryline from '../components/CinematicStoryline';
import VictoryScreen from '../components/VictoryScreen';

export default function TeamDashboard() {
  const { team, socket, connected, gameSession } = useSocket();
  const navigate = useNavigate();

  // Round states
  const [r1State, setR1State] = useState(null);
  const [r2State, setR2State] = useState(null);
  const [r3State, setR3State] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  // Riddle state
  const [riddleAnswer, setRiddleAnswer] = useState('');
  const [riddleSubmitting, setRiddleSubmitting] = useState(false);
  const [riddleFeedback, setRiddleFeedback] = useState(null);

  // Storyline state: track which storylines this team has completed
  const [seenCinematics, setSeenCinematics] = useState({
    intro: false,
    round1: false,
    round2: false,
    round3: false
  });

  // Fetch and subscribe to socket state updates
  useEffect(() => {
    if (!team || !socket) return;

    const fetchAllStates = () => {
      socket.emit('get_round1_state', team.id, (res) => {
        if (res && res.success) setR1State(res.state);
      });
      socket.emit('get_round2_state', team.id, (res) => {
        if (res && res.success) setR2State(res.state);
      });
      socket.emit('get_round3_state', team.id, (res) => {
        if (res && res.success) setR3State(res.state);
      });
      socket.emit('get_leaderboard', (res) => {
        if (res && res.success) setLeaderboard(res.leaderboard.leaderboard || []);
      });
    };

    fetchAllStates();

    socket.on('round1_update', setR1State);
    socket.on('round2_update', setR2State);
    socket.on('round3_update', setR3State);
    socket.on('leaderboard_update', (data) => {
      if (data && data.leaderboard) setLeaderboard(data.leaderboard);
    });

    return () => {
      socket.off('round1_update');
      socket.off('round2_update');
      socket.off('round3_update');
      socket.off('leaderboard_update');
    };
  }, [team, socket]);

  // When global game phase changes, refetch states
  useEffect(() => {
    if (team && socket) {
      socket.emit('get_round1_state', team.id, (res) => {
        if (res && res.success) setR1State(res.state);
      });
      socket.emit('get_round2_state', team.id, (res) => {
        if (res && res.success) setR2State(res.state);
      });
      socket.emit('get_round3_state', team.id, (res) => {
        if (res && res.success) setR3State(res.state);
      });
      socket.emit('get_leaderboard', (res) => {
        if (res && res.success) setLeaderboard(res.leaderboard.leaderboard || []);
      });
    }
  }, [gameSession.phase, team, socket]);

  // Client-side smooth timer decrement tick every 1000ms
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setR1State((prev) => (prev && prev.timeRemaining > 0 ? { ...prev, timeRemaining: Math.max(0, prev.timeRemaining - 1000) } : prev));
      setR2State((prev) => {
        if (!prev) return prev;
        if (prev.timeRemaining > 0) {
          const nextTime = Math.max(0, prev.timeRemaining - 1000);
          if (nextTime === 0 && socket && team) {
            // Immediately sync with server when round 2 phase timer hits 0 to launch Hangman instantly
            socket.emit('get_round2_state', team.id, (res) => {
              if (res && res.success && res.state) setR2State(res.state);
            });
          }
          return { ...prev, timeRemaining: nextTime };
        }
        return prev;
      });
      setR3State((prev) => (prev && prev.timeRemaining > 0 ? { ...prev, timeRemaining: Math.max(0, prev.timeRemaining - 1000) } : prev));
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [socket, team]);

  // Round 1 Handlers
  const handleRoverMove = (buttonName) => {
    if (!socket || !team) return;
    socket.emit('rover_move', team.id, buttonName, (res) => {
      if (res && res.state) setR1State(res.state);
    });
  };

  const handleRiddleSubmit = (e) => {
    e.preventDefault();
    if (!riddleAnswer.trim() || riddleSubmitting) return;

    setRiddleSubmitting(true);
    socket.emit('submit_riddle', team.id, riddleAnswer.trim(), (res) => {
      setRiddleSubmitting(false);
      if (res && res.success) {
        setRiddleFeedback({
          correct: res.correct,
          attemptsRemaining: res.attemptsRemaining,
          failedAll: res.failedAll
        });
        setRiddleAnswer('');
        if (res.state) setR1State(res.state);
      }
    });
  };

  // Round 2 Handlers
  const handleToggleSystem = (sysId) => {
    if (!socket || !team) return;
    socket.emit('toggle_system', team.id, sysId, (res) => {
      if (res && res.state) setR2State(res.state);
      if (res && !res.success && res.error) {
        alert(res.error);
      }
    });
  };

  const handleGuessLetter = (letter) => {
    if (!socket || !team) return;
    socket.emit('guess_letter', team.id, letter, (res) => {
      if (res && res.state) setR2State(res.state);
    });
  };

  const handleAdvanceDecision = () => {
    if (!socket || !team) return;
    socket.emit('advance_decision', team.id, (res) => {
      if (res && res.state) setR2State(res.state);
    });
  };

  // Round 3 Handlers
  const handlePlayAudio = (playCallback) => {
    if (!socket || !team) return;
    socket.emit('play_audio', team.id, (res) => {
      if (res && res.success) {
        if (res.state) setR3State(res.state);
        playCallback(res.morseString);
      } else {
        alert(res?.error || 'Cannot play audio.');
      }
    });
  };

  const handleSubmitTransmission = (words) => {
    if (!socket || !team) return;
    socket.emit('submit_transmission', team.id, words, (res) => {
      if (res && res.success && res.state) {
        setR3State(res.state);
      }
    });
  };

  const formatTimer = (ms) => {
    if (ms === null || ms === undefined) return '00:00';
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (!team) {
    return <Navigate to="/" />;
  }

  const handleEnterRound = (roundNum) => {
    if (socket && team) {
      socket.emit('start_round_game', team.id, roundNum, () => {
        if (roundNum === 1) socket.emit('get_round1_state', team.id, (r) => r?.state && setR1State(r.state));
        if (roundNum === 2) socket.emit('get_round2_state', team.id, (r) => r?.state && setR2State(r.state));
        if (roundNum === 3) socket.emit('get_round3_state', team.id, (r) => r?.state && setR3State(r.state));
      });
    }
  };

  // Handle Global Storyline Cinematic Injections
  const currentPhase = gameSession.phase;

  if (currentPhase === 'intro_cinematic' && !seenCinematics.intro) {
    return (
      <CinematicStoryline
        type="intro"
        onComplete={() => setSeenCinematics((prev) => ({ ...prev, intro: true }))}
      />
    );
  }

  if ((currentPhase === 'round1' || currentPhase === 'round1_cinematic') && !seenCinematics.round1) {
    return (
      <CinematicStoryline
        type="round1"
        onComplete={() => {
          setSeenCinematics((prev) => ({ ...prev, round1: true }));
          handleEnterRound(1);
        }}
      />
    );
  }

  if ((currentPhase === 'round2' || currentPhase === 'round2_cinematic') && !seenCinematics.round2) {
    return (
      <CinematicStoryline
        type="round2"
        onComplete={() => {
          setSeenCinematics((prev) => ({ ...prev, round2: true }));
          handleEnterRound(2);
        }}
      />
    );
  }

  if ((currentPhase === 'round3' || currentPhase === 'round3_cinematic') && !seenCinematics.round3) {
    return (
      <CinematicStoryline
        type="round3"
        onComplete={() => {
          setSeenCinematics((prev) => ({ ...prev, round3: true }));
          handleEnterRound(3);
        }}
      />
    );
  }

  if (currentPhase === 'victory') {
    return (
      <div className="min-h-screen w-full space-bg text-slate-100 px-4 py-8">
        <VictoryScreen leaderboard={leaderboard} />
      </div>
    );
  }

  // Determine active round based strictly on Admin's server phase
  let activeRoundNumber = 1;
  if (currentPhase === 'round2' || currentPhase === 'round2_cinematic') activeRoundNumber = 2;
  else if (currentPhase === 'round3' || currentPhase === 'round3_cinematic') activeRoundNumber = 3;

  const totalCumulativeScore = (r1State?.score || 0) + (r2State?.score || 0) + (r3State?.score || 0);

  return (
    <div className="min-h-screen w-full space-bg text-slate-100 px-4 py-6 select-none overflow-x-hidden font-sans">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Top Mission Control Nav & Telemetry Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel border-cyan-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-700 flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,229,255,0.4)]">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase">
                SECTOR 7 • LIVE TELEMETRY LINK
              </div>
              <h1 className="text-xl font-bold font-orbitron text-slate-100">
                ROVARIS MISSION CONTROL
              </h1>
            </div>
          </div>

          {/* Squadron Badge & Active Phase Indicator */}
          <div className="flex items-center gap-4">
            <div className="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-mono flex items-center gap-2">
              <span className="text-slate-400">SQUADRON:</span>
              <strong className="text-amber-300 font-orbitron">{team.name}</strong>
            </div>

            {/* Server-Authoritative Phase Badge */}
            <div className="px-4 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 font-mono text-xs">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#00e5ff]" />
              <span className="text-slate-400">STAGE:</span>
              <strong className="text-cyan-300 font-orbitron uppercase">
                {activeRoundNumber === 1 ? 'ROUND 1 • MAZE' : activeRoundNumber === 2 ? 'ROUND 2 • POWER' : 'ROUND 3 • MORSE'}
              </strong>
            </div>
          </div>
        </header>

        {/* Global Pause Alert */}
        {gameSession.isPaused && (
          <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-200 font-mono text-xs flex items-center justify-center gap-2 animate-pulse">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <span>MISSION TEMPORARILY PAUSED BY MISSION CONTROL. TIMERS AND INPUTS FROZEN.</span>
          </div>
        )}

        {/* ========================================================
            ROUND 1: ROVER CONTROL FAILURE (CANVAS MAZE & DINO RUNNER)
            ======================================================== */}
        {activeRoundNumber === 1 && r1State && (
          <div className="space-y-5">
            {/* Status & Timer Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel-mars border-orange-500/30">
              <div>
                <div className="text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                  ROUND 1 • 35 MINUTE SERVER TIMER
                </div>
                <h2 className="text-xl font-bold font-orbitron text-white">
                  ROVER CONTROL FAILURE — MARS SECTOR 7
                </h2>
              </div>

              <div className="flex items-center gap-4">
                {/* Round 1 Score Badge: CONCEALED until final victory */}
                <div className="px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-right font-mono">
                  <div className="text-[10px] text-slate-400">ROUND 1 SCORE</div>
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1 justify-end pt-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>LOCKED (FINAL DEBRIEF)</span>
                  </div>
                </div>

                {/* Timer Clock: Starts immediately and moves automatically */}
                <div className="px-5 py-2 rounded-xl bg-black/80 border-2 border-orange-500/50 text-center font-mono">
                  <div className="text-[10px] text-slate-400">TIME REMAINING</div>
                  <div className={`text-2xl font-bold font-mono tracking-wider ${
                    r1State.timeRemaining < 300000 ? 'text-rose-400 animate-pulse' : 'text-amber-300'
                  }`}>
                    {formatTimer(r1State.timeRemaining)}
                  </div>
                </div>
              </div>
            </div>

            {/* Check if Completed -> Show Exact Message & Dino Runner */}
            {r1State.completed ? (
              <DinoRunner
                title="ROUND 1 OBJECTIVE COMPLETED!"
                message="Your squadron successfully traversed the corrupted Martian maze and connected with the relay dish. Your round 1 score is locked. Enjoy the Martian Dino Runner while the other teams finish this round!"
                scoreText={null}
                statusText="ROUND 1 OBJECTIVE COMPLETED • SCORE LOCKED UNTIL FINAL DEBRIEF"
              />
            ) : (
              /* Main Round 1 Arena: Maze Viewer (Left) & Controls Panel (Right) */
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Canvas Maze Viewer (Wide Cols 8-9) */}
                <div className="xl:col-span-8 2xl:col-span-9 space-y-3">
                  <MazeViewer
                    map={r1State.map}
                    rover={r1State.rover}
                  />

                  {/* Progress Indicator */}
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800">
                    <div>PROXIMITY TO RELAY: <strong className="text-cyan-300">{r1State.proximityPercent}%</strong></div>
                    <div>COORDINATES: <strong className="text-amber-400">X:{r1State.rover.x} Y:{r1State.rover.y}</strong></div>
                  </div>
                </div>

                {/* Control Deck & Instructions (Cols 4-3) */}
                <div className="xl:col-span-4 2xl:col-span-3 space-y-3">
                  <Controls
                    onMove={handleRoverMove}
                    facing={r1State.rover.facing}
                    disabled={gameSession.isPaused || r1State.completed || (r1State.checkpointReached && !r1State.checkpointPassed)}
                  />
                </div>
              </div>
            )}

            {/* Mid-Mission Riddle Checkpoint Modal */}
            {r1State.checkpointReached && !r1State.checkpointPassed && r1State.riddle && (
              <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
                <div className="glass-panel-mars rounded-2xl p-6 md:p-8 max-w-lg w-full border-orange-500/60 shadow-[0_0_50px_rgba(255,87,34,0.3)] space-y-6 animate-in zoom-in-95">
                  <div className="flex items-center gap-3 border-b border-orange-500/30 pb-3">
                    <HelpCircle className="w-6 h-6 text-amber-400 animate-pulse" />
                    <div>
                      <div className="text-[10px] font-mono text-orange-400 uppercase">
                        MID-MISSION CHECKPOINT (50% MARK)
                      </div>
                      <h3 className="text-lg font-bold font-orbitron text-white">
                        {r1State.riddle.title}
                      </h3>
                    </div>
                  </div>

                  {/* Riddle Prompt */}
                  <div className="p-4 rounded-xl bg-black/70 border border-slate-800 text-sm md:text-base font-rajdhani font-semibold text-amber-200 leading-relaxed">
                    "{r1State.riddle.question}"
                  </div>

                  {/* Attempts & Warning Banner */}
                  <div className="space-y-1 text-xs font-mono">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>ATTEMPTS REMAINING:</span>
                      <strong className="text-amber-400">{3 - r1State.riddle.attempts} / 3</strong>
                    </div>
                    <div className="text-rose-400 text-[11px]">
                      ⚠️ 5-minute penalty applied to timer for each failed attempt. Failing 3 attempts unlocks path but caps completion score to 45 pts.
                    </div>
                  </div>

                  {/* Riddle Input Form */}
                  <form onSubmit={handleRiddleSubmit} className="space-y-4">
                    <input
                      type="text"
                      value={riddleAnswer}
                      onChange={(e) => setRiddleAnswer(e.target.value)}
                      placeholder="Type your answer here..."
                      autoFocus
                      disabled={riddleSubmitting}
                      className="w-full bg-slate-950 border border-orange-500/40 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-400 text-base font-mono"
                    />

                    {riddleFeedback && !riddleFeedback.correct && (
                      <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-lg font-mono text-center">
                        Incorrect answer. 5 minutes deducted! ({riddleFeedback.attemptsRemaining} attempts left)
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={riddleSubmitting || !riddleAnswer.trim()}
                      className="w-full py-3.5 rounded-xl btn-space-mars text-base font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <span>{riddleSubmitting ? 'VERIFYING...' : 'SUBMIT ANSWER & UNLOCK ROVER'}</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            ROUND 2: SOLAR STORM EMERGENCY (POWER ALLOCATION & HANGMAN)
            ======================================================== */}
        {activeRoundNumber === 2 && r2State && (
          <div className="space-y-6">
            {/* Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel-mars border-orange-500/30">
              <div>
                <div className="text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                  ROUND 2 • SOLAR STORM CRISIS
                </div>
                <h2 className="text-xl font-bold font-orbitron text-white">
                  SOLAR STORM EMERGENCY POWER SYSTEM
                </h2>
              </div>

              <div className="flex items-center gap-4">
                {/* Round 2 Score Badge: CONCEALED until final victory */}
                <div className="px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-right font-mono">
                  <div className="text-[10px] text-slate-400">ROUND 2 SCORE</div>
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1 justify-end pt-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>LOCKED (FINAL DEBRIEF)</span>
                  </div>
                </div>

                {/* Phase Timer Clock */}
                <div className="px-5 py-2 rounded-xl bg-black/80 border-2 border-orange-500/50 text-center font-mono">
                  <div className="text-[10px] text-slate-400">PHASE TIMER</div>
                  <div className="text-2xl font-bold font-mono tracking-wider text-amber-300">
                    {formatTimer(r2State.timeRemaining)}
                  </div>
                </div>
              </div>
            </div>

            {/* Check if Completed -> Show Exact Message & Dino Runner */}
            {r2State.completed ? (
              <DinoRunner
                title="ROUND 2 OBJECTIVE COMPLETED!"
                message="Your squadron successfully stabilized the rover's emergency power systems and survived the solar storm. Your Round 2 score is locked. Enjoy the Martian Dino Runner while the other teams finish this round!"
                scoreText={null}
                statusText="ROUND 2 OBJECTIVE COMPLETED • SCORE LOCKED UNTIL FINAL DEBRIEF"
              />
            ) : (
              <>
                {/* Persistent Instructions Corner HUD */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5 text-xs text-slate-300 font-mono">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold font-rajdhani text-sm border-b border-slate-800 pb-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>ROUND 2 PROTOCOL DIRECTIVES</span>
                  </div>
                  <div className="space-y-2 text-[11px] leading-relaxed">
                    <div className="flex items-start gap-1.5">
                      <span className="text-amber-400 font-bold">•</span>
                      <span><strong className="text-amber-300">Manage Emergency Power:</strong> Allocate your initial 90 units among 7 systems; review exact consequences before locking in.</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span><strong className="text-cyan-300">Solve Recovery Challenges:</strong> Solve Hangman puzzles within 6 minutes to gain +15 power units and bonus points.</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span><strong className="text-emerald-300">Mitigate Failures:</strong> Failing a Hangman challenge forces you to select 1 active system to shut down.</span>
                    </div>
                  </div>
                </div>

                {/* Active Hangman Challenge (Visible during Hangman & Decision Phases) */}
                {(r2State.phase.startsWith('hangman_') || r2State.phase.startsWith('decision_')) && (
                  <Hangman
                    gameNumber={r2State.hangman.gameNumber}
                    totalGames={r2State.hangman.totalGames}
                    maskedWord={r2State.hangman.maskedWord}
                    solutionWord={r2State.hangman.solutionWord}
                    guessedLetters={r2State.hangman.guessedLetters}
                    mistakes={r2State.hangman.mistakes}
                    maxMistakes={r2State.hangman.maxMistakes}
                    completed={r2State.hangman.completed || r2State.phase.startsWith('decision_')}
                    won={r2State.hangman.won}
                    onGuessLetter={handleGuessLetter}
                    disabled={gameSession.isPaused || r2State.phase.startsWith('decision_')}
                  />
                )}

                {/* 7 Systems Power Allocation Matrix */}
                <SystemAllocation
                  systems={r2State.systems}
                  powerBudget={r2State.powerBudget}
                  powerUsed={r2State.powerUsed}
                  powerRemaining={r2State.powerRemaining}
                  onToggleSystem={handleToggleSystem}
                  onAdvanceDecision={handleAdvanceDecision}
                  phase={r2State.phase}
                  decisionType={r2State.decisionType}
                  disabled={gameSession.isPaused || r2State.completed}
                />
              </>
            )}
          </div>
        )}

        {/* ========================================================
            ROUND 3: DISTRESS SIGNAL RECOVERY (MORSE AUDIO ENGINE)
            ======================================================== */}
        {activeRoundNumber === 3 && r3State && (
          <div className="space-y-6">
            {/* Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel-mars border-orange-500/30">
              <div>
                <div className="text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                  ROUND 3 • 40 MINUTE SERVER TIMER
                </div>
                <h2 className="text-xl font-bold font-orbitron text-white">
                  DISTRESS SIGNAL RECOVERY — EMBEDDED MORSE
                </h2>
              </div>

              <div className="flex items-center gap-4">
                {/* Round 3 Score Badge: CONCEALED until final victory */}
                <div className="px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-right font-mono">
                  <div className="text-[10px] text-slate-400">ROUND 3 SCORE</div>
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1 justify-end pt-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>LOCKED (FINAL DEBRIEF)</span>
                  </div>
                </div>

                {/* 40-Minute Timer Clock */}
                <div className="px-5 py-2 rounded-xl bg-black/80 border-2 border-orange-500/50 text-center font-mono">
                  <div className="text-[10px] text-slate-400">TIME REMAINING</div>
                  <div className="text-2xl font-bold font-mono tracking-wider text-amber-300">
                    {formatTimer(r3State.timeRemaining)}
                  </div>
                </div>
              </div>
            </div>

            {/* Check if Completed or Timer Expired -> Show Exact Message & Dino Runner */}
            {r3State.completed || r3State.timeRemaining <= 0 ? (
              <DinoRunner
                title="ROUND 3 OBJECTIVE COMPLETED!"
                message="Your squadron successfully decoded the distress transmission and restored contact with the stranded astronaut. Your Round 3 score is locked. Enjoy the Martian Dino Runner while the other teams finish this round!"
                scoreText={null}
                statusText="ROUND 3 OBJECTIVE COMPLETED • SCORE LOCKED UNTIL FINAL DEBRIEF"
              />
            ) : (
              /* Morse Code Decoder UI Component */
              <MorseDecoder
                timesPlayed={r3State.timesPlayed}
                submission={r3State.submission}
                completed={r3State.completed}
                score={r3State.score}
                onPlayAudio={handlePlayAudio}
                onSubmitWords={handleSubmitTransmission}
                disabled={gameSession.isPaused}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}