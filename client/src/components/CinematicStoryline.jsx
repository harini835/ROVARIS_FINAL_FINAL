import React, { useState, useEffect } from 'react';
import { FastForward, Radio, ShieldAlert } from 'lucide-react';

export const STORYLINES = {
  intro: {
    title: 'MISSION DEPLOYMENT — MARS SECTOR 7',
    subtitle: 'ORIGIN TELEMETRY DEPLOYMENT',
    pairs: [
      [
        'A Mars exploration rover was deployed to investigate an unexplored region of Mars...',
        '...and establish a communication relay with Mission Control on Earth.'
      ],
      [
        'During the mission, a powerful solar disturbance strikes Mars.',
        "Severe electromagnetic interference damages the rover's navigation and communication systems."
      ],
      [
        'Mission Control loses stable contact, maintaining only a weak emergency connection.',
        'Now YOU are the new Mission Control Team.'
      ],
      [
        "Your mission: recover the rover, stabilize systems, decode the astronaut's message, and restore complete communication.",
        'Prepare for deployment.'
      ],
      [
        'ALL SYSTEMS INITIALIZING...',
        "LETS BEGIN WITH ROUND 1"
      ]
    ]
  },
  round1: {
    title: 'ROUND 1 — ROVER CONTROL FAILURE',
    subtitle: 'TRANSMISSION ANOMALY DETECTED',
    pairs: [
      [
        'Temporary emergency connection established... Navigation control system heavily damaged.',
        'The rover is stranded at one end of hostile Martian terrain; the relay station lies on the other end.'
      ],
      [
        'Direct control is impossible due to corrupted interface mappings.',
        'Re-calibrate controls, navigate the terrain, solve emergency prompts, and reach the relay.'
      ]
    ]
  },
  round2: {
    title: 'ROUND 2 — SOLAR STORM EMERGENCY',
    subtitle: 'CRITICAL POWER FLUCTUATION',
    pairs: [
      [
        'The solar storm intensifies across the Martian surface!',
        'Increasing solar radiation triggers a catastrophic main power outage within the rover.'
      ],
      [
        'Rover power is down to a critical emergency threshold.',
        'Seven core systems are competing for limited power—sacrifices must be made to survive.'
      ]
    ]
  },
  round3: {
    title: 'ROUND 3 — DISTRESS SIGNAL RECOVERY',
    subtitle: 'EMERGENCY FREQUENCY INTERCEPT',
    pairs: [
      [
        'The solar storm has passed; rover power and core systems have stabilized.',
        'Scanning surrounding channels... CRITICAL DISTRESS SIGNAL DETECTED!'
      ],
      [
        'Source: Unknown Stranded Astronaut. Signal: Heavily distorted.',
        'Audio voice channels are ruined, but an embedded Morse code transmission is active. Recover the message!'
      ]
    ]
  }
};

export default function CinematicStoryline({ type = 'intro', onComplete, isAdmin = false }) {
  const storyline = STORYLINES[type] || STORYLINES.intro;
  const [currentPairIndex, setCurrentPairIndex] = useState(0);
  const [fadeState, setFadeState] = useState('in'); // 'in', 'visible', 'out'
  const [line1Text, setLine1Text] = useState('');
  const [line2Text, setLine2Text] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  const pair = storyline.pairs[currentPairIndex] || storyline.pairs[0];
  const targetLine1 = pair[0] || '';
  const targetLine2 = pair[1] || '';

  const isLastPair = currentPairIndex === storyline.pairs.length - 1;

  // Typewriter effect for the 2 lines
  useEffect(() => {
    setLine1Text('');
    setLine2Text('');
    setIsTyping(true);
    setFadeState('in');

    let l1Idx = 0;
    let l2Idx = 0;
    let cancelled = false;

    // Type line 1 first
    const interval1 = setInterval(() => {
      if (cancelled) return;
      if (l1Idx < targetLine1.length) {
        setLine1Text(targetLine1.slice(0, l1Idx + 1));
        l1Idx++;
      } else {
        clearInterval(interval1);
        // Type line 2 after short pause
        setTimeout(() => {
          if (cancelled) return;
          const interval2 = setInterval(() => {
            if (cancelled) return;
            if (l2Idx < targetLine2.length) {
              setLine2Text(targetLine2.slice(0, l2Idx + 1));
              l2Idx++;
            } else {
              clearInterval(interval2);
              setIsTyping(false);

              // Auto advance after reading pause
              const autoAdvanceTimeout = setTimeout(() => {
                if (cancelled) return;
                // If it's the last pair:
                // If type === 'intro', DO NOT auto-redirect or close! Stay on final slide until Admin starts Round 1!
                // If round storyline, immediately advance to the game!
                if (!isLastPair) {
                  advanceNextPair();
                } else if (type !== 'intro') {
                  if (onComplete) onComplete();
                }
              }, 4500);

              return () => clearTimeout(autoAdvanceTimeout);
            }
          }, 24);
        }, 300);
      }
    }, 24);

    return () => {
      cancelled = true;
      clearInterval(interval1);
    };
  }, [currentPairIndex, type]);

  const advanceNextPair = () => {
    if (currentPairIndex < storyline.pairs.length - 1) {
      setFadeState('out');
      setTimeout(() => {
        setCurrentPairIndex((prev) => prev + 1);
      }, 700);
    } else {
      // Last slide reached
      if (type !== 'intro') {
        if (onComplete) onComplete();
      }
      // If type === 'intro', stay on this screen waiting for Admin to start Round 1
    }
  };

  const handleSkip = () => {
    if (type === 'intro') {
      // For intro, jump to the final slide and stay there
      setFadeState('out');
      setTimeout(() => {
        setCurrentPairIndex(storyline.pairs.length - 1);
      }, 300);
    } else {
      // For round storylines, immediately start the game
      if (onComplete) onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black px-6 py-12 select-none overflow-hidden">
      {/* Background Starfield & Martian Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-950/20 via-black to-black pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse" />

      {/* Header */}
      <div className="relative z-10 text-center max-w-4xl mx-auto space-y-2">
        <div className="flex items-center justify-center gap-2 text-cyan-400 font-rajdhani tracking-widest text-sm uppercase">
          <Radio className="w-4 h-4 animate-ping" />
          <span>{storyline.subtitle}</span>
        </div>
        <h1 className="text-2xl md:text-4xl font-bold font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-amber-500 tracking-wider">
          {storyline.title}
        </h1>
        <div className="text-xs text-slate-400 font-mono">
          SEQUENCE [{currentPairIndex + 1}/{storyline.pairs.length}]
        </div>
      </div>

      {/* Main 2-Line Cinematic Reveal Area with Fade */}
      <div className="relative z-10 w-full max-w-4xl mx-auto my-auto flex flex-col items-center justify-center min-h-[220px]">
        <div
          className={`transition-opacity duration-700 ease-in-out text-center space-y-6 px-6 py-8 rounded-2xl bg-black/60 border border-cyan-500/20 backdrop-blur-md w-full shadow-[0_0_50px_rgba(0,229,255,0.1)] ${
            fadeState === 'out' ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
        >
          {/* Line 1 */}
          <p className="text-xl md:text-3xl font-rajdhani font-semibold text-slate-100 leading-relaxed tracking-wide min-h-[42px]">
            {line1Text}
            {isTyping && !line2Text && <span className="typewriter-cursor" />}
          </p>

          {/* Line 2 */}
          <p className="text-lg md:text-2xl font-rajdhani font-medium text-cyan-300 leading-relaxed tracking-wide min-h-[38px]">
            {line2Text}
            {isTyping && line2Text && <span className="typewriter-cursor" />}
          </p>
        </div>
      </div>

      {/* Footer Controls & Progress */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex items-center justify-between pt-6 border-t border-slate-800/80">
        {/* Step dots */}
        <div className="flex items-center gap-2">
          {storyline.pairs.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-500 ${
                idx === currentPairIndex
                  ? 'w-8 bg-cyan-400 shadow-[0_0_10px_#00e5ff]'
                  : idx < currentPairIndex
                  ? 'w-2 bg-cyan-800'
                  : 'w-2 bg-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Buttons / Standby Status */}
        {type === 'intro' && isLastPair ? (
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-mono text-xs tracking-widest uppercase animate-pulse">
            <Radio className="w-4 h-4 text-cyan-400" />
            <span>MISSION BRIEFING COMPLETE • STANDBY FOR MISSION CONTROL TO INITIATE ROUND 1...</span>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <button
              onClick={advanceNextPair}
              className="px-6 py-2.5 rounded-lg btn-space-cyber text-sm flex items-center gap-2 cursor-pointer"
            >
              <span>
                {currentPairIndex < storyline.pairs.length - 1
                  ? 'NEXT TRANSMISSION'
                  : type === 'intro'
                  ? 'STANDBY FOR ROUND 1'
                  : 'ENTER GAME ARENA ➔'}
              </span>
            </button>

            <button
              onClick={handleSkip}
              className="px-4 py-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{type === 'intro' ? 'SKIP TO BRIEFING' : 'SKIP TO GAME'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
