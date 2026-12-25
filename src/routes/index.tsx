import { createFileRoute } from "@tanstack/react-router";
import { Plus, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PerfumeCard } from "@/components/perfume/PerfumeCard";
import { PerfumeForm } from "@/components/perfume/PerfumeForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  SAMPLE_PERFUMES,
  createPerfume,
  loadPerfumes,
  savePerfumes,
  type Perfume,
  type PerfumeInput,
} from "@/lib/perfumes";

const TITLE = "Kolekcija parfema";
const DESCRIPTION =
  "Vodite evidenciju o svojim parfemima, preostaloj količini i prilikama za nošenje.";

export const Route = createFileRoute("/")({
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

function countLabel(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} parfem`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} parfema`;
  return `${n} parfema`;
}

function Index() {
  // null dok se lista ne učita iz pregledača
  const [perfumes, setPerfumes] = useState<Perfume[] | null>(null);
  const [formOpen, setFormOpen] = useState(false);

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

  function handleSeed() {
    update(SAMPLE_PERFUMES.map(createPerfume));
  }

  const list = perfumes ?? [];

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl leading-tight text-foreground">
              Kolekcija parfema
            </h1>
            <p className="text-xs text-muted-foreground">
              {perfumes === null ? "Učitavanje…" : `${countLabel(list.length)} u kolekciji`}
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)} className="shrink-0">
            <Plus className="size-4" />
            Dodaj
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5 pb-16">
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
              <Button onClick={() => setFormOpen(true)}>
                <Plus className="size-4" />
                Dodaj parfem
              </Button>
              <Button variant="outline" onClick={handleSeed}>
                Ubaci probne parfeme
              </Button>
            </div>
          </div>
        )}

        {list.length > 0 && (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {list.map((p) => (
              <PerfumeCard key={p.id} perfume={p} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </main>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-dvh overflow-y-auto sm:max-h-[90dvh]">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-2xl font-normal">Novi parfem</DialogTitle>
            <DialogDescription>Podaci se čuvaju samo u ovom pregledaču.</DialogDescription>
          </DialogHeader>
          <PerfumeForm onSubmit={handleAdd} onCancel={() => setFormOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
