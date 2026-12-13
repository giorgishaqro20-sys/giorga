import { CARS, DealItem, LifestyleItem, formatCurrency } from '../types/game';

interface ConsoleMatrixProps {
  cash: number;
  deals: DealItem[];
  ownedCars: string[];
  activeCarId: string;
  lifestyle: LifestyleItem[];
  onBuyDeal: (id: string) => void;
  onSellDeal: (id: string) => void;
  onCarAction: (id: string) => void;
  onBuyLifestyle: (id: string) => void;
}

export function ConsoleMatrix({
  cash,
  deals,
  ownedCars,
  activeCarId,
  lifestyle,
  onBuyDeal,
  onSellDeal,
  onCarAction,
  onBuyLifestyle,
}: ConsoleMatrixProps) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-sm items-stretch">
      {/* COLUMN 1: STREET TRADING */}
      <div className="bg-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <header className="flex items-center justify-between pb-gutter-xs">
          <h2 className="font-headline text-headline-md text-primary uppercase">Street Trading</h2>
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Flip Deals
          </span>
        </header>
        <div className="flex flex-col gap-gutter-sm">
          {deals.map((d) => {
            const diff = Math.round(((d.price - d.prev) / d.prev) * 100);
            const sign = diff >= 0 ? '+' : '';
            const canBuy = cash >= d.price;
            const canSell = d.owned > 0;

            return (
              <article
                key={d.id}
                className={`rounded ${d.bg} text-on-pastel p-gutter-md flex flex-col gap-gutter-sm`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-pastel">{d.name}</h3>
                  <span className="font-label text-label-lg text-on-pastel tabular-nums">
                    {formatCurrency(d.price)}
                  </span>
                </header>
                <div className="flex items-center justify-between">
                  <p className="font-body text-body-sm text-on-pastel">
                    Owned: <strong className="tabular-nums">{d.owned}</strong>
                  </p>
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-surface text-on-surface tabular-nums">
                    {sign}
                    {diff}%
                  </span>
                </div>
                <footer className="flex items-center gap-gutter-sm pt-gutter-xs">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyDeal(d.id)}
                    className="flex-1 py-gutter-xs px-gutter-sm rounded-sm bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-[80ms] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Buy
                  </button>
                  <button
                    type="button"
                    disabled={!canSell}
                    onClick={() => onSellDeal(d.id)}
                    className="flex-1 py-gutter-xs px-gutter-sm rounded-sm bg-surface-container-high text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-[80ms] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Sell
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </div>

      {/* COLUMN 2: GARAGE & CARS */}
      <div className="bg-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <header className="flex items-center justify-between pb-gutter-xs">
          <h2 className="font-headline text-headline-md text-primary uppercase">
            Garage &amp; Cars
          </h2>
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Multipliers
          </span>
        </header>
        <div className="flex flex-col gap-gutter-sm">
          {CARS.map((c) => {
            const owned = ownedCars.includes(c.id);
            const equipped = activeCarId === c.id;
            const canBuy = !owned && cash >= c.price;

            const btnLabel = equipped
              ? 'Equipped'
              : owned
                ? 'Drive'
                : `Buy ${formatCurrency(c.price)}`;

            const btnClass = equipped
              ? 'bg-primary text-on-primary'
              : owned || canBuy
                ? 'bg-secondary text-on-secondary hover:bg-primary hover:text-on-primary cursor-pointer'
                : 'bg-surface-container text-on-surface-variant opacity-50 pointer-events-none';

            return (
              <div
                key={c.id}
                className="rounded bg-surface-container-high p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">{c.name}</h3>
                  <span className="font-label text-label-sm text-primary tabular-nums">
                    {c.price === 0 ? 'Starter' : formatCurrency(c.price)}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">{c.perk}</p>
                <button
                  type="button"
                  disabled={!equipped && !owned && !canBuy}
                  onClick={() => onCarAction(c.id)}
                  className={`w-full py-gutter-xs px-gutter-sm rounded-sm font-label text-label-sm uppercase transition-colors duration-[80ms] ${btnClass}`}
                >
                  {btnLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* COLUMN 3: RICH LIFESTYLE */}
      <div className="bg-surface-container rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <header className="flex items-center justify-between pb-gutter-xs">
          <h2 className="font-headline text-headline-md text-primary uppercase">Rich Lifestyle</h2>
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Passive Cash
          </span>
        </header>
        <div className="flex flex-col gap-gutter-sm">
          {lifestyle.map((l) => {
            const canBuy = cash >= l.price;
            return (
              <article
                key={l.id}
                className={`rounded ${l.bg} text-on-pastel p-gutter-md flex flex-col gap-gutter-sm`}
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-pastel">{l.name}</h3>
                  <span className="font-label text-label-lg text-on-pastel tabular-nums">
                    {formatCurrency(l.price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-on-pastel">
                    +{formatCurrency(l.income)}/sec each
                  </span>
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-surface text-on-surface tabular-nums">
                    Owned: {l.owned}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyLifestyle(l.id)}
                  className="w-full py-gutter-xs px-gutter-sm rounded-sm bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-[80ms] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  Acquire Asset
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
