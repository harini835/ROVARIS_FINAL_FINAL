import React, { useState } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Radio, Send, CheckCircle2, BookOpen, AlertTriangle, RotateCcw } from 'lucide-react';
import { audioEngine } from './AudioEngine';

const MORSE_CHART = [
  { char: 'A', code: '.-' },    { char: 'B', code: '-...' },  { char: 'C', code: '-.-.' },
  { char: 'D', code: '-..' },   { char: 'E', code: '.' },     { char: 'F', code: '..-.' },
  { char: 'G', code: '--.' },   { char: 'H', code: '....' },  { char: 'I', code: '..' },
  { char: 'J', code: '.---' },  { char: 'K', code: '-.-' },   { char: 'L', code: '.-..' },
  { char: 'M', code: '--' },    { char: 'N', code: '-.' },    { char: 'O', code: '---' },
  { char: 'P', code: '.--.' },  { char: 'Q', code: '--.-' },  { char: 'R', code: '.-.' },
  { char: 'S', code: '...' },   { char: 'T', code: '-' },     { char: 'U', code: '..-' },
  { char: 'V', code: '...-' },  { char: 'W', code: '.--' },   { char: 'X', code: '-..-' },
  { char: 'Y', code: '-.--' },  { char: 'Z', code: '--..' }
];

export default function MorseDecoder({
  timesPlayed = 0,
  submission = null,
  completed = false,
  score = 0,
  onPlayAudio,
  onSubmitWords,
  disabled = false
}) {
  const [playbackState, setPlaybackState] = useState('stopped'); // 'stopped', 'playing', 'paused'
  const [word1, setWord1] = useState(submission ? submission[0] || '' : '');
  const [word2, setWord2] = useState(submission ? submission[1] || '' : '');
  const [word3, setWord3] = useState(submission ? submission[2] || '' : '');
  const [activeSignal, setActiveSignal] = useState(null);
  const [cachedMorseString, setCachedMorseString] = useState(null);

  const handlePlayToggle = () => {
    if (playbackState === 'playing') {
      audioEngine.pauseMorse();
      setPlaybackState('paused');
      return;
    }

    if (playbackState === 'paused') {
      audioEngine.resumeMorse(
        (progress) => {
          setActiveSignal(progress);
        },
        () => {
          setPlaybackState('stopped');
          setActiveSignal(null);
        }
      );
      setPlaybackState('playing');
      return;
    }

    // New playback start
    onPlayAudio((morseString) => {
      setCachedMorseString(morseString);
      setPlaybackState('playing');
      audioEngine.playMorse(
        morseString,
        (progress) => {
          setActiveSignal(progress);
        },
        () => {
          setPlaybackState('stopped');
          setActiveSignal(null);
        }
      );
    });
  };

  const handleStop = () => {
    audioEngine.stop();
    setPlaybackState('stopped');
    setActiveSignal(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!word1 || !word2 || !word3) {
      alert('Please fill in all 3 transmission words.');
      return;
    }

    if (window.confirm('Confirm final transmission submission? This cannot be undone.')) {
      onSubmitWords([word1.trim(), word2.trim(), word3.trim()]);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
      {/* ========================================================
          LEFT PANEL: Permanent Morse Code Reference Sheet (A-Z)
          ======================================================== */}
      <div className="lg:col-span-4 glass-panel rounded-2xl p-5 border-cyan-500/20 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-bold font-orbitron text-sm border-b border-slate-800 pb-2">
          <BookOpen className="w-4 h-4" />
          <span>MORSE CODE REFERENCE TABLE</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono max-h-[500px] overflow-y-auto pr-1">
          {MORSE_CHART.map((item) => (
            <div
              key={item.char}
              className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between hover:border-cyan-500/40 transition-colors"
            >
              <span className="font-bold text-amber-300 text-sm">{item.char}</span>
              <span className="text-cyan-300 font-bold tracking-widest">{item.code}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================
          CENTER & CORNER PANEL: Audio Player & 3-Word Decoder Form
          ======================================================== */}
      <div className="lg:col-span-8 space-y-6">
        {/* Web Audio Synthesizer Control Deck */}
        <div className="glass-panel-mars rounded-2xl p-6 border-orange-500/30 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                playbackState === 'playing' ? 'bg-amber-500/30 text-amber-300 animate-pulse' : 'bg-slate-800 text-slate-400'
              }`}>
                <Radio className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] font-mono text-orange-400 tracking-widest uppercase">
                  FREQUENCY 650Hz • SYNTHESIZED MORSE TRANSMISSION
                </div>
                <h2 className="text-xl font-bold font-orbitron text-white">
                  DISTRESS SIGNAL AUDIO RECEIVER
                </h2>
              </div>
            </div>

            {/* Playback Badge */}
            <div className="text-right font-mono">
              <div className="text-[10px] text-slate-400">AUDIO CONTROLS</div>
              <div className="text-xs font-bold font-orbitron text-cyan-300">
                UNLIMITED PLAYBACK
              </div>
            </div>
          </div>

          {/* Audio Visualizer Waveform Bar */}
          <div className="h-16 bg-black/80 rounded-xl border border-slate-800 p-3 flex items-center justify-center gap-1.5 overflow-hidden">
            {playbackState === 'playing' ? (
              [...Array(24)].map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-gradient-to-t from-cyan-500 to-amber-400 rounded-full animate-pulse"
                  style={{
                    height: `${20 + ((i * 17) % 75)}%`,
                    animationDuration: `${0.3 + (i % 5) * 0.1}s`
                  }}
                />
              ))
            ) : playbackState === 'paused' ? (
              <div className="text-xs font-mono text-amber-400 flex items-center gap-2 animate-pulse">
                <Pause className="w-4 h-4" />
                <span>AUDIO PAUSED — PRESS RESUME TO CONTINUE FROM CURRENT POSITION</span>
              </div>
            ) : (
              <div className="text-xs font-mono text-slate-500 flex items-center gap-2">
                <VolumeX className="w-4 h-4" />
                <span>STANDBY — PRESS PLAY TO LISTEN TO EMBEDDED MORSE CODE</span>
              </div>
            )}
          </div>

          {/* Play / Pause / Stop Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handlePlayToggle}
                disabled={disabled}
                className={`px-8 py-3.5 rounded-xl font-bold font-rajdhani text-base flex items-center gap-3 transition-all cursor-pointer ${
                  playbackState === 'playing'
                    ? 'bg-amber-600 hover:bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                    : 'btn-space-mars shadow-[0_0_20px_rgba(255,87,34,0.4)] disabled:opacity-50'
                }`}
              >
                {playbackState === 'playing' ? (
                  <>
                    <Pause className="w-5 h-5 fill-current" />
                    <span>PAUSE TRANSMISSION</span>
                  </>
                ) : playbackState === 'paused' ? (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>RESUME TRANSMISSION</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>PLAY MORSE TRANSMISSION</span>
                  </>
                )}
              </button>

              {playbackState !== 'stopped' && (
                <button
                  onClick={handleStop}
                  className="px-4 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                  title="Reset to beginning"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>STOP</span>
                </button>
              )}
            </div>

            {activeSignal && (
              <div className="text-xs font-mono text-cyan-300 animate-pulse">
                RECEIVING WORD [{activeSignal.wordIndex + 1}] • SIGNAL: <strong className="text-amber-300 text-sm">{activeSignal.symbol}</strong>
              </div>
            )}
          </div>
        </div>

        {/* 3-Word Transmission Submission Form */}
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 border-cyan-500/20 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="text-base font-bold font-orbitron text-slate-100">
              TRANSMISSION DECODER SUBMISSION
            </div>
            <div className="text-xs font-mono text-cyan-400">
              TARGET: 3 WORDS (ASTRONAUT MESSAGE)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Word 1 */}
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">
                WORD 1
              </label>
              <input
                type="text"
                value={word1}
                onChange={(e) => setWord1(e.target.value.toUpperCase())}
                disabled={completed || disabled}
                placeholder="WORD 1"
                className="w-full bg-black/60 border border-cyan-500/40 rounded-xl px-4 py-3 text-center text-lg font-mono font-bold text-amber-300 uppercase tracking-widest focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 disabled:opacity-60"
              />
            </div>

            {/* Word 2 */}
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">
                WORD 2
              </label>
              <input
                type="text"
                value={word2}
                onChange={(e) => setWord2(e.target.value.toUpperCase())}
                disabled={completed || disabled}
                placeholder="WORD 2"
                className="w-full bg-black/60 border border-cyan-500/40 rounded-xl px-4 py-3 text-center text-lg font-mono font-bold text-amber-300 uppercase tracking-widest focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 disabled:opacity-60"
              />
            </div>

            {/* Word 3 */}
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">
                WORD 3
              </label>
              <input
                type="text"
                value={word3}
                onChange={(e) => setWord3(e.target.value.toUpperCase())}
                disabled={completed || disabled}
                placeholder="WORD 3"
                className="w-full bg-black/60 border border-cyan-500/40 rounded-xl px-4 py-3 text-center text-lg font-mono font-bold text-amber-300 uppercase tracking-widest focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 disabled:opacity-60"
              />
            </div>
          </div>

          {completed ? (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500 text-emerald-300 font-mono text-sm flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>TRANSMISSION SUBMITTED & LOGGED</span>
              </div>
              <div className="font-bold text-base font-orbitron">
                SCORE: {score} / 30 PTS
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={disabled || completed}
              className="w-full py-4 rounded-xl btn-space-primary text-base flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,180,216,0.3)] disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
              <span>TRANSMIT DECODED MESSAGE TO MISSION CONTROL</span>
            </button>
          )}
        </form>

        {/* Persistent Side-Panel UI Instructions (HUD Corner) */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5 text-xs text-slate-300 font-mono">
          <div className="flex items-center gap-2 text-cyan-400 font-bold font-rajdhani text-sm border-b border-slate-800 pb-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>ROUND 3 PROTOCOL DIRECTIVES</span>
          </div>
          <div className="space-y-2 text-[11px] leading-relaxed">
            <div className="flex items-start gap-1.5">
              <span className="text-amber-400 font-bold">•</span>
              <span><strong className="text-amber-300">Decode Morse Audio:</strong> Play the distorted transmission to listen for embedded dot-and-dash Morse signals.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong className="text-cyan-300">Use Reference Sheet:</strong> Translate signals into letters using the permanent Morse Code Reference Table on screen.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="text-emerald-400 font-bold">•</span>
              <span><strong className="text-emerald-300">Audio Controls:</strong> Teams can play the audio as many times as they want and can pause/resume the audio at any time.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
