import { formatCurrency } from '../types/game';

interface TopHudProps {
  rankName: string;
  cash: number;
  netWorth: number;
  passivePerSec: number;
  paused: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onReset: () => void;
}

export function TopHud({
  rankName,
  cash,
  netWorth,
  passivePerSec,
  paused,
  muted,
  onToggleMute,
  onTogglePause,
  onReset,
}: TopHudProps) {
  return (
    <header className="bg-surface-container rounded-lg px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span
            role="status"
            className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-primary/15 text-primary font-label text-label-lg"
          >
            $
          </span>
          <h1 className="font-headline text-headline-md text-primary tracking-tight whitespace-nowrap">
            VICE MILE
          </h1>
        </div>
        <span
          role="status"
          className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm uppercase whitespace-nowrap shrink-0"
        >
          {rankName}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-lg">
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">Cash</span>
          <span className="font-headline text-headline-md text-primary tabular-nums">
            {formatCurrency(cash)}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">Net Worth</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {formatCurrency(netWorth)}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">Passive / Sec</span>
          <span className="font-label text-label-lg text-mint tabular-nums">
            +{formatCurrency(passivePerSec)}/s
          </span>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface-container-high text-on-surface transition-colors duration-[80ms] hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
        >
          <span className="material-symbols-outlined">
            {muted ? 'volume_off' : 'volume_up'}
          </span>
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? 'Resume driving' : 'Pause driving'}
          title={paused ? 'Resume (P)' : 'Pause (P)'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface-container-high text-on-surface transition-colors duration-[80ms] hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
        >
          <span className="material-symbols-outlined">
            {paused ? 'play_arrow' : 'pause'}
          </span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface font-label text-label-sm uppercase transition-colors duration-[80ms] hover:bg-secondary hover:text-on-secondary whitespace-nowrap shrink-0 cursor-pointer"
        >
          New Run
        </button>
      </div>
    </header>
  );
}
