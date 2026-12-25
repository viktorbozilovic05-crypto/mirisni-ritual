import { LOW_STOCK_BELOW, collectionStats, type Perfume } from "@/lib/perfumes";
import { cn } from "@/lib/utils";

function perfumeNoun(n: number): string {
  return n % 10 === 1 && n % 100 !== 11 ? "parfem" : "parfema";
}

export function CollectionStats({ perfumes }: { perfumes: Perfume[] }) {
  const stats = collectionStats(perfumes);
  const items = [
    { label: perfumeNoun(stats.count), value: String(stats.count), alert: false },
    { label: "prosek", value: `${stats.averagePercent}%`, alert: false },
    {
      label: `ispod ${LOW_STOCK_BELOW}%`,
      value: String(stats.lowCount),
      alert: stats.lowCount > 0,
    },
  ];

  return (
    <dl
      aria-label="Statistika kolekcije"
      className="mb-4 grid grid-cols-3 divide-x rounded-2xl border bg-card shadow-card"
    >
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col-reverse items-center px-2 py-3">
          <dt className="truncate text-xs text-muted-foreground">{item.label}</dt>
          <dd
            className={cn(
              "font-display text-2xl leading-tight tabular-nums",
              item.alert ? "text-destructive" : "text-foreground",
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
