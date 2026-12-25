import { Shuffle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TIME_LABELS, seasonLabel, type Perfume } from "@/lib/perfumes";

export function SuggestionCard({
  perfume,
  canReroll,
  onReroll,
  onClose,
}: {
  perfume: Perfume;
  canReroll: boolean;
  onReroll: () => void;
  onClose: () => void;
}) {
  return (
    <section
      aria-label="Predlog za danas"
      className="mb-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-card"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-widest text-primary-foreground/70">
            Predlog za danas
          </p>
          <h2 className="mt-2 font-display text-3xl leading-tight break-words">{perfume.name}</h2>
          <p className="mt-1 truncate text-sm text-primary-foreground/80">{perfume.brand}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="-mr-2 -mt-2 shrink-0 text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
          onClick={onClose}
          aria-label="Zatvori predlog"
        >
          <X className="size-4" />
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        {[perfume.concentration, seasonLabel(perfume.seasons), TIME_LABELS[perfume.time]].map(
          (tag) => (
            <span key={tag} className="rounded-full bg-primary-foreground/15 px-2.5 py-1">
              {tag}
            </span>
          ),
        )}
        <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 tabular-nums">
          Preostalo {perfume.percent}%
        </span>
      </div>

      {perfume.note && (
        <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">{perfume.note}</p>
      )}

      <Button variant="secondary" className="mt-4 w-full" onClick={onReroll} disabled={!canReroll}>
        <Shuffle className="size-4" />
        Izvuci ponovo
      </Button>
    </section>
  );
}
