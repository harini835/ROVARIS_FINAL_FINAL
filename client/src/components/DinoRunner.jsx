import React, { useRef, useEffect, useState } from 'react';
import { Trophy, RefreshCw, Zap, CheckCircle2 } from 'lucide-react';

export default function DinoRunner({
  title,
  message,
  scoreText,
  statusText
}) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Game variables
    let currentScore = 0;
    let groundY = 190;
    let rover = {
      x: 50,
      y: groundY - 30,
      width: 44,
      height: 30,
      vy: 0,
      gravity: 0.7,
      jumpPower: -12,
      isGrounded: true
    };

    let obstacles = [];
    let obstacleTimer = 0;
    let gameSpeed = 5;
    let isRunning = true;

    const spawnObstacle = () => {
      const type = Math.random() > 0.5 ? 'rock' : 'crater';
      obstacles.push({
        x: canvas.width + 20,
        y: type === 'rock' ? groundY - 26 : groundY - 8,
        width: type === 'rock' ? 24 : 32,
        height: type === 'rock' ? 26 : 8,
        type
      });
    };

    const handleJump = () => {
      if (rover.isGrounded && isRunning) {
        rover.vy = rover.jumpPower;
        rover.isGrounded = false;
      } else if (!isRunning) {
        // Restart
        resetGame();
      }
    };

    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleJump();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const resetGame = () => {
      currentScore = 0;
      setScore(0);
      obstacles = [];
      rover.y = groundY - 30;
      rover.vy = 0;
      rover.isGrounded = true;
      gameSpeed = 5;
      isRunning = true;
      setGameOver(false);
      setIsPlaying(true);
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Martian Sky & Distant Mountains
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      skyGrad.addColorStop(0, '#100508');
      skyGrad.addColorStop(1, '#5C2210');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, groundY);

      // Distant Hills
      ctx.fillStyle = '#381207';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(80, groundY - 40);
      ctx.lineTo(190, groundY - 15);
      ctx.lineTo(310, groundY - 50);
      ctx.lineTo(460, groundY - 20);
      ctx.lineTo(600, groundY - 45);
      ctx.lineTo(700, groundY);
      ctx.closePath();
      ctx.fill();

      // 2. Draw Martian Ground Terrain
      ctx.fillStyle = '#A6421F';
      ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
      ctx.strokeStyle = '#D85A2A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(canvas.width, groundY);
      ctx.stroke();

      if (isRunning) {
        // Update rover physics
        rover.vy += rover.gravity;
        rover.y += rover.vy;

        if (rover.y >= groundY - rover.height) {
          rover.y = groundY - rover.height;
          rover.vy = 0;
          rover.isGrounded = true;
        }

        // Spawn obstacles
        obstacleTimer++;
        if (obstacleTimer > 80 + Math.random() * 60) {
          spawnObstacle();
          obstacleTimer = 0;
          gameSpeed += 0.05;
        }

        // Score update
        currentScore++;
        if (currentScore % 5 === 0) {
          setScore(Math.floor(currentScore / 5));
        }

        // Update & Draw Obstacles
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const obs = obstacles[i];
          obs.x -= gameSpeed;

          // Draw obstacle
          if (obs.type === 'rock') {
            ctx.fillStyle = '#260F07';
            ctx.strokeStyle = '#5E2914';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(obs.x, obs.y + obs.height);
            ctx.lineTo(obs.x + obs.width * 0.3, obs.y);
            ctx.lineTo(obs.x + obs.width * 0.8, obs.y + 4);
            ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            // Crater
            ctx.fillStyle = '#1A0C06';
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
          }

          // Collision Detection
          const padding = 4;
          if (
            rover.x + padding < obs.x + obs.width &&
            rover.x + rover.width - padding > obs.x &&
            rover.y + padding < obs.y + obs.height &&
            rover.y + rover.height > obs.y
          ) {
            // Crash
            isRunning = false;
            setGameOver(true);
            setHighScore((prev) => Math.max(prev, Math.floor(currentScore / 5)));
          }

          // Remove offscreen
          if (obs.x + obs.width < 0) {
            obstacles.splice(i, 1);
          }
        }
      }

      // 3. Draw Red Mars Rover
      ctx.save();
      ctx.translate(rover.x, rover.y);

      // Chassis
      ctx.fillStyle = '#E53935';
      ctx.fillRect(0, 8, rover.width, rover.height - 14);

      // Solar Panel
      ctx.fillStyle = '#0D47A1';
      ctx.fillRect(4, 2, rover.width * 0.5, 6);

      // Mast Camera
      ctx.fillStyle = '#263238';
      ctx.fillRect(rover.width - 12, 0, 8, 10);
      ctx.fillStyle = '#00E5FF';
      ctx.beginPath();
      ctx.arc(rover.width - 8, 4, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Wheels
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(8, rover.height - 4, 6, 0, Math.PI * 2);
      ctx.arc(rover.width / 2, rover.height - 4, 6, 0, Math.PI * 2);
      ctx.arc(rover.width - 8, rover.height - 4, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 select-none animate-in fade-in zoom-in-95 duration-300">
      {/* Early Completion Victory Banner */}
      <div className="glass-panel-mars rounded-2xl p-6 md:p-8 text-center space-y-3 border-emerald-500/40 shadow-[0_0_40px_rgba(0,230,118,0.2)]">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-400 text-emerald-300 font-mono text-xs font-bold tracking-widest uppercase animate-pulse">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>MISSION OBJECTIVE COMPLETE</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black font-orbitron text-white">
          {title || "ROUND OBJECTIVE COMPLETED!"}
        </h2>
        <p className="text-sm md:text-base font-rajdhani text-slate-200 max-w-2xl mx-auto leading-relaxed">
          {message || "Your squadron successfully completed this round. Your score is locked. Enjoy the Martian Dino Runner while the other teams finish this round!"}
        </p>

        {scoreText && (
          <div className="pt-2 font-mono text-lg text-amber-300 font-bold">
            {scoreText}
          </div>
        )}
      </div>

      {/* Mini-Game Frame */}
      <div className="glass-panel rounded-2xl p-6 border-cyan-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <span className="font-orbitron font-bold text-slate-100">MARTIAN DINO RUNNER</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">UNTRACKED MINI-GAME</span>
          </div>

          <div className="flex items-center gap-6 font-mono text-sm">
            <div className="text-slate-400">
              DISTANCE: <span className="text-cyan-300 font-bold">{score}m</span>
            </div>
            <div className="text-slate-400">
              BEST: <span className="text-amber-400 font-bold">{highScore}m</span>
            </div>
          </div>
        </div>

        {/* Canvas Runner */}
        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-black cursor-pointer shadow-inner">
          <canvas
            ref={canvasRef}
            width={720}
            height={240}
            className="w-full h-auto block"
          />

          {gameOver && (
            <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center space-y-3">
              <div className="text-rose-400 font-orbitron font-bold text-xl tracking-wider">
                ROVER COLLISION DETECTED
              </div>
              <div className="text-xs font-mono text-slate-300">
                FINAL RUN DISTANCE: <span className="text-cyan-400 font-bold">{score}m</span>
              </div>
              <div className="text-xs text-amber-300 font-mono animate-pulse">
                PRESS SPACE OR TAP SCREEN TO RETRY
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
          <div>CONTROLS: [SPACE] OR [UP ARROW] OR TAP TO JUMP OVER CRATERS & ROCKS</div>
          <div className="text-emerald-400">{statusText || "STATUS: SQUADRON SCORE PRESERVED"}</div>
        </div>
      </div>
    </div>
  );
}
