import { Check, Minus, Moon, Pencil, Scale, Sun, SunMoon, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  TIME_LABELS,
  WEAR_STEP,
  formatVolume,
  levelLabel,
  seasonLabel,
  type Perfume,
} from "@/lib/perfumes";
import { cn } from "@/lib/utils";

const TIME_ICONS = { dan: Sun, veče: Moon, oba: SunMoon } as const;

export function PerfumeCard({
  perfume,
  onDelete,
  onEdit,
  onWear,
  compared,
  compareFull,
  onCompare,
}: {
  perfume: Perfume;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onWear: (id: string) => void;
  /** Da li je parfem označen za poređenje. */
  compared: boolean;
  /** Oba mesta za poređenje su već zauzeta. */
  compareFull: boolean;
  onCompare: (id: string) => void;
}) {
  const low = perfume.percent <= 15;
  const TimeIcon = TIME_ICONS[perfume.time];

  return (
    <li
      className={cn(
        "rounded-2xl border bg-card p-4 shadow-card transition-colors",
        compared && "border-primary ring-1 ring-primary",
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4">
        {/* Bočica sa nivoom */}
        <div className="flex shrink-0 flex-col items-center" aria-hidden="true">
          <div className="h-2 w-4 rounded-t-sm bg-primary" />
          <div className="h-1 w-2 bg-primary/60" />
          <div className="relative h-16 w-11 overflow-hidden rounded-lg border-2 border-primary/80 bg-muted">
            <div
              className={cn(
                "absolute inset-x-0 bottom-0 transition-[height] duration-500",
                low ? "bg-destructive/70" : "bg-level",
              )}
              style={{ height: `${perfume.percent}%` }}
            />
          </div>
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {perfume.brand}
          </p>
          <h3 className="truncate font-display text-xl leading-tight text-foreground">
            {perfume.name}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
            <span className="rounded-full bg-primary px-2.5 py-1 text-primary-foreground">
              {perfume.concentration}
            </span>
            {perfume.volumeMl !== null && (
              <span className="rounded-full bg-secondary px-2.5 py-1 tabular-nums text-secondary-foreground">
                {formatVolume(perfume.volumeMl)}
              </span>
            )}
            <span className="rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">
              {seasonLabel(perfume.seasons)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">
              <TimeIcon className="size-3" />
              {TIME_LABELS[perfume.time]}
            </span>
          </div>
          {perfume.occasion && (
            <p className="mt-2 text-sm break-words text-foreground">
              <span className="text-muted-foreground">Prilika: </span>
              {perfume.occasion}
            </p>
          )}
        </div>

        <div className="-mr-2 -mt-2 flex shrink-0 flex-col">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(perfume.id)}
            aria-label={`Obriši ${perfume.name}`}
          >
            <Trash2 className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(perfume.id)}
            aria-label={`Izmeni ${perfume.name}`}
          >
            <Pencil className="size-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 text-sm">
          <span
            className={cn(
              "min-w-0 truncate",
              low ? "font-medium text-destructive" : "text-muted-foreground",
            )}
          >
            {levelLabel(perfume.percent)}
          </span>
          <span className="font-medium tabular-nums text-foreground">{perfume.percent}%</span>
          <Button
            variant="outline"
            size="sm"
            className="h-8 shrink-0 gap-1 px-2.5 tabular-nums"
            disabled={perfume.percent <= 0}
            onClick={() => onWear(perfume.id)}
            aria-label={`Umanji ${perfume.name} za ${WEAR_STEP}%`}
          >
            <Minus className="size-3.5" />
            {WEAR_STEP}%
          </Button>
        </div>
        <div
          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Preostala količina"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={perfume.percent}
        >
          <div
            className={cn("h-full rounded-full", low ? "bg-destructive/70" : "bg-level")}
            style={{ width: `${perfume.percent}%` }}
          />
        </div>
      </div>

      {perfume.note && (
        <p className="mt-3 border-t pt-3 text-sm leading-relaxed text-muted-foreground">
          {perfume.note}
        </p>
      )}

      <Button
        variant={compared ? "default" : "ghost"}
        size="sm"
        className={cn("mt-3 h-8 w-full gap-1.5", !compared && "text-muted-foreground")}
        aria-pressed={compared}
        aria-label={`Uporedi ${perfume.name}`}
        disabled={!compared && compareFull}
        onClick={() => onCompare(perfume.id)}
      >
        {compared ? <Check className="size-3.5" /> : <Scale className="size-3.5" />}
        {compared ? "Izabran za poređenje" : "Uporedi"}
      </Button>
    </li>
  );
}
