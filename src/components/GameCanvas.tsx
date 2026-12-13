import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { CarItem, formatCurrency } from '../types/game';
import { soundFX } from '../utils/sound';

interface Entity {
  x: number;
  lane: number;
  y: number;
  type: 'cash' | 'briefcase' | 'cone' | 'cop';
  w: number;
  h: number;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface GameCanvasHandle {
  moveUp: () => void;
  moveDown: () => void;
  triggerBoost: () => void;
  resetEntities: () => void;
}

interface GameCanvasProps {
  car: CarItem;
  cash: number;
  paused: boolean;
  onCollectCash: (amount: number, isBriefcase: boolean) => void;
  onBust: (type: 'cop' | 'cone', fine: number) => void;
  onBoostChange: (boosting: boolean) => void;
  onResume: () => void;
}

const LANES = [180, 240, 300];
const CANVAS_WIDTH = 720;
const CANVAS_HEIGHT = 360;

export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(function GameCanvas(
  { car, cash, paused, onCollectCash, onBust, onBoostChange, onResume },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const carRef = useRef(car);
  const cashRef = useRef(cash);
  const pausedRef = useRef(paused);
  const onCollectRef = useRef(onCollectCash);
  const onBustRef = useRef(onBust);
  const onBoostChangeRef = useRef(onBoostChange);

  carRef.current = car;
  cashRef.current = cash;
  pausedRef.current = paused;
  onCollectRef.current = onCollectCash;
  onBustRef.current = onBust;
  onBoostChangeRef.current = onBoostChange;

  const stateRef = useRef({
    playerLane: 1,
    playerY: LANES[1],
    boostTimer: 0,
    roadOffset: 0,
    spawnTimer: 0,
    entities: [
      { x: 340, lane: 1, y: LANES[1], type: 'cash', w: 34, h: 24 },
      { x: 520, lane: 0, y: LANES[0], type: 'briefcase', w: 34, h: 24 },
      { x: 640, lane: 2, y: LANES[2], type: 'cop', w: 34, h: 24 },
    ] as Entity[],
    popups: [] as Popup[],
    wasBoosting: false,
  });

  const touchStartYRef = useRef<number | null>(null);

  const moveUp = () => {
    if (pausedRef.current) return;
    if (stateRef.current.playerLane > 0) {
      stateRef.current.playerLane -= 1;
    }
  };

  const moveDown = () => {
    if (pausedRef.current) return;
    if (stateRef.current.playerLane < 2) {
      stateRef.current.playerLane += 1;
    }
  };

  const triggerBoost = () => {
    if (pausedRef.current) return;
    stateRef.current.boostTimer = 75;
    if (!stateRef.current.wasBoosting) {
      stateRef.current.wasBoosting = true;
      onBoostChangeRef.current(true);
    }
    soundFX.playNitro();
  };

  const resetEntities = () => {
    stateRef.current.playerLane = 1;
    stateRef.current.playerY = LANES[1];
    stateRef.current.boostTimer = 0;
    stateRef.current.wasBoosting = false;
    stateRef.current.spawnTimer = 0;
    stateRef.current.popups = [];
    stateRef.current.entities = [
      { x: 340, lane: 1, y: LANES[1], type: 'cash', w: 34, h: 24 },
      { x: 520, lane: 0, y: LANES[0], type: 'briefcase', w: 34, h: 24 },
      { x: 640, lane: 2, y: LANES[2], type: 'cop', w: 34, h: 24 },
    ];
    onBoostChangeRef.current(false);
  };

  useImperativeHandle(ref, () => ({
    moveUp,
    moveDown,
    triggerBoost,
    resetEntities,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    function spawnEntity() {
      const lane = Math.floor(Math.random() * 3);
      const roll = Math.random();
      let type: Entity['type'] = 'cash';
      if (roll < 0.28) type = 'cop';
      else if (roll < 0.42) type = 'cone';
      else if (roll > 0.90) type = 'briefcase';

      stateRef.current.entities.push({
        x: CANVAS_WIDTH + 40,
        lane,
        y: LANES[lane],
        type,
        w: 34,
        h: 24,
      });
    }

    function drawSkyline(roadOffset: number) {
      if (!ctx) return;
      ctx.fillStyle = '#0D0E10';
      ctx.fillRect(0, 0, CANVAS_WIDTH, 138);

      const bColors = ['#141619', '#1B1E23', '#252930'];
      for (let i = 0; i < 14; i++) {
        const bx = ((i * 75 - ((roadOffset * 0.25) % 75) + 75) % (CANVAS_WIDTH + 150)) - 75;
        const bh = 42 + ((i * 37) % 58);
        ctx.fillStyle = bColors[i % bColors.length];
        ctx.fillRect(bx, 138 - bh, 58, bh);

        ctx.fillStyle = i % 3 === 0 ? '#A3FF12' : '#FFE5B4';
        for (let wy = 138 - bh + 8; wy < 126; wy += 14) {
          ctx.fillRect(bx + 10, wy, 6, 6);
          ctx.fillRect(bx + 26, wy, 6, 6);
          ctx.fillRect(bx + 42, wy, 6, 6);
        }
      }

      ctx.fillStyle = '#252930';
      ctx.fillRect(0, 138, CANVAS_WIDTH, 14);
      ctx.fillStyle = '#A3FF12';
      ctx.fillRect(0, 150, CANVAS_WIDTH, 3);

      ctx.fillStyle = '#141619';
      ctx.fillRect(0, 153, CANVAS_WIDTH, 207);

      ctx.fillStyle = '#F5F3EE';
      for (let x = -(roadOffset % 64); x < CANVAS_WIDTH; x += 64) {
        ctx.fillRect(x, 210, 34, 4);
        ctx.fillRect(x, 270, 34, 4);
      }
    }

    function drawPlayerCar(x: number, y: number, activeCar: CarItem, boostTimer: number) {
      if (!ctx) return;
      ctx.fillStyle = '#0D0E10';
      ctx.fillRect(x - 32, y + 10, 68, 12);

      if (boostTimer > 0) {
        ctx.fillStyle = '#A3FF12';
        ctx.fillRect(x - 48, y - 4, 16, 10);
        ctx.fillStyle = '#FFE5B4';
        ctx.fillRect(x - 42, y - 2, 10, 6);
      }

      ctx.fillStyle = activeCar.color;
      ctx.fillRect(x - 30, y - 12, 64, 22);

      ctx.fillStyle = activeCar.accent;
      ctx.fillRect(x - 16, y - 22, 34, 12);

      ctx.fillStyle = '#0D0E10';
      ctx.fillRect(x - 10, y - 20, 22, 8);

      ctx.fillStyle = '#0D0E10';
      ctx.fillRect(x - 22, y + 6, 14, 10);
      ctx.fillRect(x + 12, y + 6, 14, 10);
      ctx.fillStyle = '#F5F3EE';
      ctx.fillRect(x - 18, y + 9, 6, 4);
      ctx.fillRect(x + 16, y + 9, 6, 4);
    }

    function drawEntity(e: Entity) {
      if (!ctx) return;
      if (e.type === 'cash') {
        ctx.fillStyle = '#A3FF12';
        ctx.fillRect(e.x - 14, e.y - 10, 28, 18);
        ctx.fillStyle = '#0D0E10';
        ctx.font = 'bold 14px Doto, monospace';
        ctx.fillText('$', e.x - 5, e.y + 4);
      } else if (e.type === 'briefcase') {
        ctx.fillStyle = '#FFE5B4';
        ctx.fillRect(e.x - 16, e.y - 12, 32, 22);
        ctx.fillStyle = '#0D0E10';
        ctx.fillRect(e.x - 6, e.y - 16, 12, 5);
        ctx.font = 'bold 12px Doto, monospace';
        ctx.fillText('$$', e.x - 9, e.y + 4);
      } else if (e.type === 'cone') {
        ctx.fillStyle = '#FF5449';
        ctx.fillRect(e.x - 10, e.y - 10, 20, 18);
        ctx.fillStyle = '#F5F3EE';
        ctx.fillRect(e.x - 7, e.y - 3, 14, 5);
      } else if (e.type === 'cop') {
        ctx.fillStyle = '#1B1E23';
        ctx.fillRect(e.x - 28, e.y - 12, 56, 22);
        ctx.fillStyle = '#F5F3EE';
        ctx.fillRect(e.x - 12, e.y - 20, 26, 10);
        ctx.fillStyle = Math.floor(Date.now() / 150) % 2 === 0 ? '#FF5449' : '#BDE0FE';
        ctx.fillRect(e.x - 4, e.y - 24, 10, 4);
      }
    }

    function loop(now: number) {
      const dt = Math.min((now - lastTime) / (1000 / 60), 3);
      lastTime = now;

      const s = stateRef.current;
      const activeCar = carRef.current;

      if (!pausedRef.current) {
        const speedPx = (activeCar.speed / 12) * (s.boostTimer > 0 ? 1.55 : 1) * dt;
        s.roadOffset += speedPx;

        if (s.boostTimer > 0) {
          s.boostTimer = Math.max(0, s.boostTimer - dt);
          if (s.boostTimer === 0 && s.wasBoosting) {
            s.wasBoosting = false;
            onBoostChangeRef.current(false);
          }
        }

        s.playerY += (LANES[s.playerLane] - s.playerY) * Math.min(1, 0.28 * dt);
        s.spawnTimer += dt;
        if (s.spawnTimer > 36) {
          s.spawnTimer = 0;
          spawnEntity();
        }

        for (let i = s.entities.length - 1; i >= 0; i--) {
          const e = s.entities[i];
          e.x -= e.type === 'cop' ? speedPx * 1.18 : speedPx;

          if (Math.abs(e.x - 120) < 38 && Math.abs(e.y - s.playerY) < 22) {
            if (e.type === 'cash' || e.type === 'briefcase') {
              const isBriefcase = e.type === 'briefcase';
              const baseAmt = isBriefcase ? 250 : 65;
              const gain = Math.round(baseAmt * activeCar.mult);
              s.popups.push({
                x: 130,
                y: s.playerY - 24,
                text: `+${formatCurrency(gain)}`,
                color: '#A3FF12',
                life: 32,
              });
              soundFX.playPickup(isBriefcase);
              onCollectRef.current(gain, isBriefcase);
            } else {
              const fine = Math.min(cashRef.current, 75);
              s.popups.push({
                x: 130,
                y: s.playerY - 24,
                text: `-${formatCurrency(fine)} BUST`,
                color: '#FF5449',
                life: 36,
              });
              soundFX.playBust();
              onBustRef.current(e.type, fine);
            }
            s.entities.splice(i, 1);
            continue;
          }
          if (e.x < -60) s.entities.splice(i, 1);
        }

        for (let i = s.popups.length - 1; i >= 0; i--) {
          s.popups[i].y -= 1.2 * dt;
          s.popups[i].life -= dt;
          if (s.popups[i].life <= 0) s.popups.splice(i, 1);
        }
      }

      drawSkyline(s.roadOffset);
      s.entities.forEach(drawEntity);
      drawPlayerCar(120, s.playerY, activeCar, s.boostTimer);

      if (ctx) {
        s.popups.forEach((p) => {
          ctx.fillStyle = p.color;
          ctx.font = 'bold 16px "Pixelify Sans", sans-serif';
          ctx.fillText(p.text, p.x, p.y);
        });
      }

      animId = requestAnimationFrame(loop);
    }

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (pausedRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickY = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
    if (clickY < 210) {
      stateRef.current.playerLane = 0;
    } else if (clickY < 270) {
      stateRef.current.playerLane = 1;
    } else {
      stateRef.current.playerLane = 2;
    }
  };

  return (
    <div className="relative w-full rounded bg-surface-container-low overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onClick={handleCanvasClick}
        onTouchStart={(e) => {
          touchStartYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartYRef.current === null) return;
          const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
          const diff = endY - touchStartYRef.current;
          if (diff < -20) moveUp();
          else if (diff > 20) moveDown();
          touchStartYRef.current = null;
        }}
        className="w-full h-auto block cursor-pointer select-none"
        aria-label="Sunset Strip 2D Street Run canvas"
      />
      {paused && (
        <div className="absolute inset-0 bg-surface/90 flex flex-col items-center justify-center gap-gutter-md p-gutter-lg">
          <p className="font-headline text-headline-lg text-primary uppercase">Run Paused</p>
          <p className="font-body text-body-md text-on-surface-variant text-center">
            Trade deals or upgrade your car, then hit Resume.
          </p>
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg uppercase hover:bg-secondary hover:text-on-secondary transition-colors duration-[80ms] cursor-pointer"
          >
            Resume Drive
          </button>
        </div>
      )}
    </div>
  );
});
