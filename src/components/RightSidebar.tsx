import { CarItem, LogEntry, RankInfo, formatCurrency } from '../types/game';

interface RightSidebarProps {
  rank: RankInfo;
  progressPct: number;
  activeCar: CarItem;
  collected: number;
  logs: LogEntry[];
}

export function RightSidebar({
  rank,
  progressPct,
  activeCar,
  collected,
  logs,
}: RightSidebarProps) {
  return (
    <aside className="lg:col-span-5 flex flex-col gap-gutter-sm">
      {/* GETTING RICH RANK CARD */}
      <article className="rounded-lg bg-surface-container p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-primary uppercase">Getting Rich</span>
          <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
            Next: {formatCurrency(rank.next)}
          </span>
        </div>
        <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface uppercase">
          {rank.name}
        </h2>
        <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="font-body text-body-sm text-on-surface-variant text-pretty">
          {rank.desc}
        </p>
      </article>

      {/* ACTIVE RIDE SUMMARY */}
      <article className="rounded-lg bg-surface-container p-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Current Ride
          </span>
          <h3 className="font-title text-title-lg text-on-surface">{activeCar.name}</h3>
          <p className="font-body text-body-sm text-primary">{activeCar.perk}</p>
        </div>
        <div className="rounded bg-surface-container-high px-gutter-md py-gutter-sm flex flex-col items-end shrink-0">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Cash Grabbed
          </span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {formatCurrency(collected)}
          </span>
        </div>
      </article>

      {/* LIVE STREET HUSTLE LOG */}
      <article className="rounded-lg bg-surface-container p-gutter-md flex-1 flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-title text-title-md text-on-surface uppercase">Street Wire</h3>
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Live Log
          </span>
        </div>
        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
          {logs.map((entry, idx) => (
            <li key={entry.id} className={idx === 0 ? 'text-primary' : ''}>
              • {entry.text}
            </li>
          ))}
        </ul>
      </article>
    </aside>
  );
}
