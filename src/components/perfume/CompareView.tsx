import type { ReactNode } from "react";

import { TIME_LABELS, seasonLabel, type Perfume } from "@/lib/perfumes";
import { cn } from "@/lib/utils";

function Level({ percent }: { percent: number }) {
  const low = percent <= 15;
  return (
    <div>
      <span
        className={cn(
          "font-display text-2xl tabular-nums",
          low ? "text-destructive" : "text-foreground",
        )}
      >
        {percent}%
      </span>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div
          className={cn("h-full rounded-full", low ? "bg-destructive/70" : "bg-level")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

const ROWS: { label: string; value: (p: Perfume) => ReactNode }[] = [
  { label: "Brend", value: (p) => p.brand },
  { label: "Koncentracija", value: (p) => p.concentration },
  { label: "Sezona", value: (p) => seasonLabel(p.seasons) },
  { label: "Vreme dana", value: (p) => TIME_LABELS[p.time] },
  { label: "U bočici", value: (p) => <Level percent={p.percent} /> },
  {
    label: "Beleška",
    value: (p) =>
      p.note ? (
        <span className="leading-relaxed text-muted-foreground">{p.note}</span>
      ) : (
        <span className="text-muted-foreground">Bez beleške</span>
      ),
  },
];

/** Dva parfema jedan pored drugog, red po red. */
export function CompareView({ perfumes }: { perfumes: Perfume[] }) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm">
      <thead>
        <tr>
          {perfumes.map((p) => (
            <th
              key={p.id}
              scope="col"
              className="w-1/2 border-b px-2 pb-3 align-top font-display text-xl font-normal leading-tight break-words text-foreground first:pl-0 last:pr-0"
            >
              {p.name}
            </th>
          ))}
        </tr>
      </thead>
      {ROWS.map((row) => (
        <tbody key={row.label} className="border-b last:border-b-0">
          <tr>
            <th
              scope="rowgroup"
              colSpan={perfumes.length}
              className="pt-3 text-xs font-medium uppercase tracking-widest text-muted-foreground"
            >
              {row.label}
            </th>
          </tr>
          <tr>
            {perfumes.map((p) => (
              <td
                key={p.id}
                className="px-2 pb-3 pt-1 align-top break-words text-foreground first:pl-0 last:pr-0"
              >
                {row.value(p)}
              </td>
            ))}
          </tr>
        </tbody>
      ))}
    </table>
  );
}
