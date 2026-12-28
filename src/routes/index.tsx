import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { Plus, Scale, Search, Shuffle, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { CollectionStats } from "@/components/perfume/CollectionStats";
import { CompareView } from "@/components/perfume/CompareView";
import { PerfumeCard } from "@/components/perfume/PerfumeCard";
import { PerfumeForm } from "@/components/perfume/PerfumeForm";
import { SuggestionCard } from "@/components/perfume/SuggestionCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALL_SEASONS,
  ALL_TIMES,
  MAX_COMPARE,
  SAMPLE_PERFUMES,
  SEASON_FILTERS,
  SORTS,
  SORT_LABELS,
  TIMES,
  createPerfume,
  filterPerfumes,
  loadPerfumes,
  pickSuggestion,
  savePerfumes,
  sortPerfumes,
  toggleCompare,
  toSeasonFilter,
  toSortOrder,
  toTimeFilter,
  updatePerfume,
  wearPerfume,
  type Perfume,
  type PerfumeInput,
  type TimeFilter,
} from "@/lib/perfumes";
import { cn } from "@/lib/utils";

const TITLE = "Kolekcija parfema";
const DESCRIPTION =
  "Vodite evidenciju o svojim parfemima, preostaloj količini i prilikama za nošenje.";

const SEARCH_DEFAULTS = {
  q: "",
  vreme: ALL_TIMES as string,
  sezona: ALL_SEASONS as string,
  red: "dodato",
};

const searchSchema = z.object({
  q: z.string().default(SEARCH_DEFAULTS.q).catch(SEARCH_DEFAULTS.q),
  vreme: z.string().default(SEARCH_DEFAULTS.vreme).catch(SEARCH_DEFAULTS.vreme),
  sezona: z.string().default(SEARCH_DEFAULTS.sezona).catch(SEARCH_DEFAULTS.sezona),
  red: z.string().default(SEARCH_DEFAULTS.red).catch(SEARCH_DEFAULTS.red),
});

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: ALL_TIMES, label: "Svi" },
  ...TIMES.map((t) => ({ value: t, label: t === "oba" ? "Oba" : t === "dan" ? "Dan" : "Veče" })),
];

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams(SEARCH_DEFAULTS)] },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  // null dok se lista ne učita iz pregledača
  const [perfumes, setPerfumes] = useState<Perfume[] | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  // Parfem koji se trenutno menja; null kad forma dodaje novi.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [suggestionId, setSuggestionId] = useState<string | null>(null);
  // Parfemi označeni za poređenje (najviše dva) i da li je poređenje otvoreno.
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  // Tekst pretrage se drži i lokalno da kucanje ostane glatko; adresa ga prati.
  const [query, setQuery] = useState(search.q);
  const time = toTimeFilter(search.vreme);
  const season = toSeasonFilter(search.sezona);
  const sort = toSortOrder(search.red);

  function setSearch(patch: Partial<typeof SEARCH_DEFAULTS>) {
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });
  }

  function handleQuery(value: string) {
    setQuery(value);
    setSearch({ q: value });
  }

  function resetFilters() {
    setQuery("");
    setSearch({ q: "", vreme: ALL_TIMES, sezona: ALL_SEASONS });
  }

  useEffect(() => {
    setPerfumes(loadPerfumes());
  }, []);

  function update(next: Perfume[]) {
    setPerfumes(next);
    savePerfumes(next);
  }

  function handleAdd(input: PerfumeInput) {
    update([createPerfume(input), ...(perfumes ?? [])]);
    setFormOpen(false);
    toast.success("Parfem je dodat u kolekciju.");
  }

  function openAdd() {
    setEditingId(null);
    setFormOpen(true);
  }

  function handleEdit(id: string) {
    setEditingId(id);
    setFormOpen(true);
  }

  function handleSave(input: PerfumeInput) {
    update((perfumes ?? []).map((p) => (p.id === editingId ? updatePerfume(p, input) : p)));
    setFormOpen(false);
    toast.success("Izmene su sačuvane.");
  }

  function handleDelete(id: string) {
    const before = perfumes ?? [];
    const removed = before.find((p) => p.id === id);
    update(before.filter((p) => p.id !== id));
    if (removed) {
      toast(`„${removed.name}“ je obrisan.`, {
        action: { label: "Poništi", onClick: () => update(before) },
      });
    }
  }

  function handleWear(id: string) {
    update((perfumes ?? []).map((p) => (p.id === id ? wearPerfume(p) : p)));
  }

  function handleCompare(id: string) {
    setCompareIds(
      toggleCompare(
        compared.map((p) => p.id),
        id,
      ),
    );
  }

  function handleSeed() {
    update(SAMPLE_PERFUMES.map(createPerfume));
  }

  const list = perfumes ?? [];
  const visible = sortPerfumes(filterPerfumes(list, { query, time, season }), sort);
  const editing = list.find((p) => p.id === editingId) ?? null;
  const suggestion = list.find((p) => p.id === suggestionId) ?? null;
  // Obrisani parfemi ispadaju iz poređenja.
  const compared = compareIds
    .map((id) => list.find((p) => p.id === id))
    .filter((p): p is Perfume => p !== undefined);
  const compareFull = compared.length >= MAX_COMPARE;
  const canReroll = visible.some((p) => p.id !== suggestionId);

  // Predlog se bira iz trenutno prikazanih parfema (cela kolekcija kad nema filtera).
  function handleSuggest() {
    setSuggestionId(pickSuggestion(visible, suggestionId)?.id ?? null);
  }

  const filtersActive = query.trim() !== "" || time !== ALL_TIMES || season !== ALL_SEASONS;

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl leading-tight text-foreground">
              Kolekcija parfema
            </h1>
            {perfumes === null && <p className="text-xs text-muted-foreground">Učitavanje…</p>}
          </div>
          <Button onClick={openAdd} className="shrink-0">
            <Plus className="size-4" />
            Dodaj
          </Button>
        </div>
      </header>

      <main className={cn("mx-auto max-w-3xl px-4 py-5", compared.length > 0 ? "pb-28" : "pb-16")}>
        {perfumes !== null && list.length === 0 && (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed px-6 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Sparkles className="size-5" />
            </div>
            <h2 className="mt-4 font-display text-2xl text-foreground">Kolekcija je prazna</h2>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Dodajte svoj prvi parfem ili ubacite nekoliko probnih da vidite kako sve izgleda.
            </p>
            <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
              <Button onClick={openAdd}>
                <Plus className="size-4" />
                Dodaj parfem
              </Button>
              <Button variant="outline" onClick={handleSeed}>
                Ubaci probne parfeme
              </Button>
            </div>
          </div>
        )}

        {list.length > 0 && <CollectionStats perfumes={list} />}

        {list.length > 0 && (
          <section aria-label="Pretraga i filteri" className="mb-4 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => handleQuery(e.target.value)}
                placeholder="Pretraži po nazivu ili brendu"
                aria-label="Pretraga po nazivu ili brendu"
                className="h-10 pl-9"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div
                role="radiogroup"
                aria-label="Vreme dana"
                className="col-span-2 grid grid-cols-4 gap-1 rounded-lg bg-muted p-1"
              >
                {TIME_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    role="radio"
                    aria-checked={time === f.value}
                    onClick={() => setSearch({ vreme: f.value })}
                    className={cn(
                      "h-8 rounded-md text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      time === f.value
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <Select value={season} onValueChange={(v) => setSearch({ sezona: v })}>
                <SelectTrigger aria-label="Sezona" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_SEASONS}>Bilo koja sezona</SelectItem>
                  {SEASON_FILTERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSearch({ red: v })}>
                <SelectTrigger aria-label="Sortiranje" className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORTS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {SORT_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {filtersActive && (
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 pt-1">
                <p className="text-xs text-muted-foreground" role="status">
                  Prikazano {visible.length} od {list.length}
                </p>
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <X className="size-4" />
                  Poništi filtere
                </Button>
              </div>
            )}
          </section>
        )}

        {suggestion ? (
          <SuggestionCard
            perfume={suggestion}
            canReroll={canReroll}
            onReroll={handleSuggest}
            onClose={() => setSuggestionId(null)}
          />
        ) : (
          list.length > 0 && (
            <Button className="mb-4 w-full" onClick={handleSuggest} disabled={visible.length === 0}>
              <Shuffle className="size-4" />
              Predloži za danas
            </Button>
          )
        )}

        {list.length > 0 && visible.length === 0 && (
          <p className="rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">
            Nijedan parfem ne odgovara pretrazi i filterima.
          </p>
        )}

        {visible.length > 0 && (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visible.map((p) => (
              <PerfumeCard
                key={p.id}
                perfume={p}
                onDelete={handleDelete}
                onEdit={handleEdit}
                onWear={handleWear}
                compared={compareIds.includes(p.id)}
                compareFull={compareFull}
                onCompare={handleCompare}
              />
            ))}
          </ul>
        )}
      </main>

      {compared.length > 0 && (
        <section
          aria-label="Poređenje"
          className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur-md"
        >
          <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground" role="status">
                Izabrano {compared.length} od {MAX_COMPARE}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {compareFull
                  ? compared.map((p) => p.name).join(" · ")
                  : "Izaberite još jedan parfem"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 text-muted-foreground"
              onClick={() => setCompareIds([])}
              aria-label="Poništi izbor za poređenje"
            >
              <X className="size-4" />
            </Button>
            <Button
              className="shrink-0"
              disabled={!compareFull}
              onClick={() => setCompareOpen(true)}
            >
              <Scale className="size-4" />
              Uporedi
            </Button>
          </div>
        </section>
      )}

      <Dialog open={compareOpen && compareFull} onOpenChange={setCompareOpen}>
        <DialogContent className="max-h-dvh overflow-y-auto sm:max-h-[90dvh]">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-2xl font-normal">Poređenje</DialogTitle>
            <DialogDescription>Dva izabrana parfema, jedan pored drugog.</DialogDescription>
          </DialogHeader>
          <CompareView perfumes={compared} />
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-dvh overflow-y-auto sm:max-h-[90dvh]">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-2xl font-normal">
              {editing ? "Izmena parfema" : "Novi parfem"}
            </DialogTitle>
            <DialogDescription>Podaci se čuvaju samo u ovom pregledaču.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <PerfumeForm
              key={editing.id}
              initial={editing}
              onSubmit={handleSave}
              onCancel={() => setFormOpen(false)}
            />
          ) : (
            <PerfumeForm key="novi" onSubmit={handleAdd} onCancel={() => setFormOpen(false)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
