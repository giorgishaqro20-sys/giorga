import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConsoleMatrix } from './components/ConsoleMatrix';
import { GameCanvas, GameCanvasHandle } from './components/GameCanvas';
import { RightSidebar } from './components/RightSidebar';
import { TopHud } from './components/TopHud';
import {
  CARS,
  DealItem,
  INITIAL_DEALS,
  INITIAL_LIFESTYLE,
  LifestyleItem,
  LogEntry,
  RANKS,
  formatCurrency,
} from './types/game';
import { soundFX } from './utils/sound';

const STORAGE_KEY = 'vice_mile_run_v1';

interface SavedRunState {
  cash: number;
  collected: number;
  activeCar: string;
  ownedCars: string[];
  deals: DealItem[];
  lifestyle: LifestyleItem[];
  mogulReached?: boolean;
}

const INITIAL_LOGS: LogEntry[] = [
  { id: 'init-1', text: 'Hit Sunset Strip with $450. Grab cash & dodge patrol cruisers.' },
  { id: 'init-2', text: 'Market prices shift every 6 seconds — buy low, sell high.' },
  { id: 'init-3', text: 'Upgrade your ride in the Garage to multiply street cash.' },
];

function loadSavedState(): SavedRunState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedRunState;
    if (typeof parsed.cash !== 'number' || !Array.isArray(parsed.deals) || !Array.isArray(parsed.lifestyle)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedState(), []);

  const [cash, setCash] = useState<number>(initialSaved?.cash ?? 450);
  const [collected, setCollected] = useState<number>(initialSaved?.collected ?? 0);
  const [activeCarId, setActiveCarId] = useState<string>(initialSaved?.activeCar ?? 'beater');
  const [ownedCars, setOwnedCars] = useState<string[]>(initialSaved?.ownedCars ?? ['beater']);
  const [deals, setDeals] = useState<DealItem[]>(
    () => initialSaved?.deals ?? INITIAL_DEALS.map((d) => ({ ...d }))
  );
  const [lifestyle, setLifestyle] = useState<LifestyleItem[]>(
    () => initialSaved?.lifestyle ?? INITIAL_LIFESTYLE.map((l) => ({ ...l }))
  );
  const [tickCountdown, setTickCountdown] = useState<number>(6);
  const [paused, setPaused] = useState<boolean>(false);
  const [boosting, setBoosting] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [mogulReached, setMogulReached] = useState<boolean>(initialSaved?.mogulReached ?? false);
  const [showMogulBanner, setShowMogulBanner] = useState<boolean>(false);

  const canvasRef = useRef<GameCanvasHandle | null>(null);
  const prevRankNameRef = useRef<string>(RANKS[0].name);

  const activeCar = useMemo(
    () => CARS.find((c) => c.id === activeCarId) ?? CARS[0],
    [activeCarId]
  );

  const passivePerSec = useMemo(
    () => lifestyle.reduce((sum, item) => sum + item.owned * item.income, 0),
    [lifestyle]
  );

  const portfolioValue = useMemo(
    () => deals.reduce((sum, d) => sum + d.owned * d.price, 0),
    [deals]
  );

  const netWorth = useMemo(() => {
    const carVal = ownedCars.reduce(
      (sum, id) => sum + (CARS.find((c) => c.id === id)?.price ?? 0),
      0
    );
    const lifeVal = lifestyle.reduce((sum, l) => sum + l.owned * l.price, 0);
    return cash + portfolioValue + carVal + lifeVal;
  }, [cash, portfolioValue, ownedCars, lifestyle]);

  const currentRank = useMemo(() => {
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (netWorth >= r.min) rank = r;
    }
    return rank;
  }, [netWorth]);

  const progressPct = useMemo(() => {
    return Math.min(
      100,
      Math.max(
        4,
        Math.round(((netWorth - currentRank.min) / (currentRank.next - currentRank.min)) * 100)
      )
    );
  }, [netWorth, currentRank]);

  const addLog = useCallback((text: string) => {
    setLogs((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text },
      ...prev.slice(0, 3),
    ]);
  }, []);

  // Persist run state to localStorage
  useEffect(() => {
    try {
      const payload: SavedRunState = {
        cash,
        collected,
        activeCar: activeCarId,
        ownedCars,
        deals,
        lifestyle,
        mogulReached,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [cash, collected, activeCarId, ownedCars, deals, lifestyle, mogulReached]);

  // Rank-up notification & Vice Mogul milestone check
  useEffect(() => {
    if (prevRankNameRef.current !== currentRank.name) {
      const prevIdx = RANKS.findIndex((r) => r.name === prevRankNameRef.current);
      const nextIdx = RANKS.findIndex((r) => r.name === currentRank.name);
      if (nextIdx > prevIdx) {
        soundFX.playUpgrade();
        addLog(`Promoted to ${currentRank.name}!`);
      }
      prevRankNameRef.current = currentRank.name;
    }

    if (netWorth >= 50000 && !mogulReached) {
      setMogulReached(true);
      setShowMogulBanner(true);
    }
  }, [currentRank.name, netWorth, mogulReached, addLog]);

  // 1-second loop for passive income & market price ticks
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (paused) return;

      if (passivePerSec > 0) {
        setCash((prev) => prev + passivePerSec);
      }

      setTickCountdown((prev) => {
        if (prev <= 1) {
          setDeals((currDeals) =>
            currDeals.map((d) => {
              const swing = 0.78 + Math.random() * 0.46;
              const nextPrice = Math.max(d.min, Math.min(d.max, Math.round(d.price * swing)));
              return { ...d, prev: d.price, price: nextPrice };
            })
          );
          return 6;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [paused, passivePerSec]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        canvasRef.current?.moveUp();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        canvasRef.current?.moveDown();
      } else if (e.key === ' ') {
        e.preventDefault();
        canvasRef.current?.triggerBoost();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCollectCash = useCallback((amount: number) => {
    setCash((prev) => prev + amount);
    setCollected((prev) => prev + amount);
  }, []);

  const handleBust = useCallback(
    (type: 'cop' | 'cone', fine: number) => {
      setCash((prev) => Math.max(0, prev - fine));
      addLog(
        `Clipped a ${type === 'cop' ? 'patrol cruiser' : 'cone'} — paid ${formatCurrency(fine)} fine.`
      );
    },
    [addLog]
  );

  const handleBuyDeal = (id: string) => {
    const deal = deals.find((d) => d.id === id);
    if (!deal || cash < deal.price) return;
    setCash((prev) => prev - deal.price);
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, owned: d.owned + 1 } : d)));
    soundFX.playTrade();
    addLog(`Bought 1 ${deal.name} for ${formatCurrency(deal.price)}.`);
  };

  const handleSellDeal = (id: string) => {
    const deal = deals.find((d) => d.id === id);
    if (!deal || deal.owned <= 0) return;
    setCash((prev) => prev + deal.price);
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, owned: d.owned - 1 } : d)));
    soundFX.playTrade();
    addLog(`Sold 1 ${deal.name} for ${formatCurrency(deal.price)}.`);
  };

  const handleSellAll = () => {
    let total = 0;
    deals.forEach((d) => {
      if (d.owned > 0) total += d.owned * d.price;
    });
    if (total <= 0) return;
    setCash((prev) => prev + total);
    setDeals((prev) => prev.map((d) => ({ ...d, owned: 0 })));
    soundFX.playTrade();
    addLog(`Liquidated entire portfolio for ${formatCurrency(total)}!`);
  };

  const handleCarAction = (id: string) => {
    const car = CARS.find((c) => c.id === id);
    if (!car) return;
    if (ownedCars.includes(car.id)) {
      if (activeCarId === car.id) return;
      setActiveCarId(car.id);
      soundFX.playTrade();
      addLog(`Switched ride to ${car.name}.`);
    } else if (cash >= car.price) {
      setCash((prev) => prev - car.price);
      setOwnedCars((prev) => [...prev, car.id]);
      setActiveCarId(car.id);
      soundFX.playUpgrade();
      addLog(`Unlocked & equipped ${car.name} (${car.mult}x cash)!`);
    }
  };

  const handleBuyLifestyle = (id: string) => {
    const item = lifestyle.find((l) => l.id === id);
    if (!item || cash < item.price) return;
    setCash((prev) => prev - item.price);
    setLifestyle((prev) => prev.map((l) => (l.id === id ? { ...l, owned: l.owned + 1 } : l)));
    soundFX.playUpgrade();
    addLog(`Acquired ${item.name} (+${formatCurrency(item.income)}/s passive).`);
  };

  const handleReset = () => {
    setCash(450);
    setCollected(0);
    setActiveCarId('beater');
    setOwnedCars(['beater']);
    setDeals(INITIAL_DEALS.map((d) => ({ ...d })));
    setLifestyle(INITIAL_LIFESTYLE.map((l) => ({ ...l })));
    setTickCountdown(6);
    setPaused(false);
    setBoosting(false);
    setMogulReached(false);
    setShowMogulBanner(false);
    prevRankNameRef.current = RANKS[0].name;
    setLogs([
      { id: `reset-${Date.now()}`, text: 'Started a fresh Rookie to Rich run with $450.' },
      ...INITIAL_LOGS.slice(1),
    ]);
    canvasRef.current?.resetEntities();
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    soundFX.muted = nextMuted;
    setMuted(nextMuted);
  };

  const displaySpeed = boosting ? Math.round(activeCar.speed * 1.45) : activeCar.speed;

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col gap-gutter-sm p-gutter-md max-w-7xl mx-auto">
      {/* TOP HUD BAR */}
      <TopHud
        rankName={currentRank.name}
        cash={cash}
        netWorth={netWorth}
        passivePerSec={passivePerSec}
        paused={paused}
        muted={muted}
        onToggleMute={handleToggleMute}
        onTogglePause={() => setPaused((p) => !p)}
        onReset={handleReset}
      />

      {/* VICE MOGUL VICTORY BANNER (SHOWN ONLY ON REACHING $50,000 NET WORTH) */}
      {showMogulBanner && (
        <section
          role="status"
          className="rounded-lg bg-primary text-on-primary px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-col">
            <h2 className="font-headline text-headline-md uppercase">
              Vice Mogul Achieved — {formatCurrency(netWorth)} Net Worth!
            </h2>
            <p className="font-body text-body-sm">
              You conquered Sunset Strip. Keep stacking endless cash or start a new run.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowMogulBanner(false)}
              className="px-gutter-md py-gutter-xs rounded-sm bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              Keep Hustling
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-gutter-md py-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-sm uppercase hover:bg-surface hover:text-on-surface transition-colors cursor-pointer"
            >
              New Run
            </button>
          </div>
        </section>
      )}

      {/* UPPER SPLIT: 2D PLAYABLE GAME STAGE (LEFT) + CAR & RANK SUMMARY (RIGHT) */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm items-stretch">
        {/* LEFT: 2D STREET HUSTLE GAME CANVAS */}
        <section className="lg:col-span-7 bg-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                role="status"
                aria-label="Live street run"
                className="inline-block w-2.5 h-2.5 rounded-full bg-primary shrink-0"
              />
              <h2 className="font-title text-title-md text-on-surface uppercase">
                Sunset Strip — 2D Street Run
              </h2>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high text-primary font-label text-label-sm uppercase tabular-nums whitespace-nowrap">
                {activeCar.mult.toFixed(1)}x Hustle
              </span>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-sm uppercase tabular-nums whitespace-nowrap">
                {displaySpeed} MPH
              </span>
            </div>
          </div>

          <GameCanvas
            ref={canvasRef}
            car={activeCar}
            cash={cash}
            paused={paused}
            onCollectCash={handleCollectCash}
            onBust={handleBust}
            onBoostChange={setBoosting}
            onResume={() => setPaused(false)}
          />

          {/* ON-SCREEN ARCADE CONTROLS + KEYCAP HINTS */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => canvasRef.current?.moveUp()}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-[80ms] whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_upward
                </span>
                <span>Lane Up</span>
              </button>
              <button
                type="button"
                onClick={() => canvasRef.current?.moveDown()}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-[80ms] whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_downward
                </span>
                <span>Lane Down</span>
              </button>
              <button
                type="button"
                onClick={() => canvasRef.current?.triggerBoost()}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg uppercase transition-colors duration-[80ms] hover:bg-secondary hover:text-on-secondary whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  bolt
                </span>
                <span>Nitro Boost</span>
              </button>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <span className="inline-flex items-center justify-center min-w-7 h-7 px-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-sm">
                W
              </span>
              <span className="inline-flex items-center justify-center min-w-7 h-7 px-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-sm">
                S
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">Steer</span>
              <span className="inline-flex items-center justify-center px-gutter-sm h-7 rounded-sm bg-secondary text-on-secondary font-label text-label-sm">
                SPACE
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">Nitro</span>
            </div>
          </div>
        </section>

        {/* RIGHT: GETTING RICH PROGRESSION + ACTIVE RIDE + LIVE FEED */}
        <RightSidebar
          rank={currentRank}
          progressPct={progressPct}
          activeCar={activeCar}
          collected={collected}
          logs={logs}
        />
      </main>

      {/* MARKET TICKER / FILTER RAIL */}
      <section className="rounded bg-surface-container-high px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary/15 text-primary font-label text-label-sm uppercase">
            Market Live
          </span>
          <span className="font-label text-label-sm text-on-surface tabular-nums">
            NEXT PRICE TICK: {tickCountdown}s
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-variant">Portfolio Value:</span>
          <span className="font-label text-label-lg text-primary tabular-nums">
            {formatCurrency(portfolioValue)}
          </span>
          <button
            type="button"
            disabled={portfolioValue <= 0}
            onClick={handleSellAll}
            className="px-gutter-md py-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-[80ms] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            Liquidize All
          </button>
        </div>
      </section>

      {/* LOWER 3-COLUMN CONSOLE MATRIX: TRADING | GARAGE & CARS | RICH LIFESTYLE */}
      <ConsoleMatrix
        cash={cash}
        deals={deals}
        ownedCars={ownedCars}
        activeCarId={activeCarId}
        lifestyle={lifestyle}
        onBuyDeal={handleBuyDeal}
        onSellDeal={handleSellDeal}
        onCarAction={handleCarAction}
        onBuyLifestyle={handleBuyLifestyle}
      />

      {/* FOOTER */}
      <footer className="bg-surface-container-low rounded px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-sm text-on-surface-variant uppercase">
          VICE MILE — ROOKIE TO RICH 2D EDITION
        </span>
        <span className="font-body text-body-sm text-on-surface-variant">
          Drive with W/S or Arrow Keys • Space for Nitro • Trade &amp; Upgrade to reach Vice Mogul ($50,000)
        </span>
      </footer>
    </div>
  );
}
