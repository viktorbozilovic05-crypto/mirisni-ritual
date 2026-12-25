import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  CONCENTRATIONS,
  SEASONS,
  TIMES,
  TIME_LABELS,
  clampPercent,
  type Concentration,
  type PerfumeInput,
  type Season,
  type TimeOfDay,
} from "@/lib/perfumes";
import { cn } from "@/lib/utils";

export function PerfumeForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (input: PerfumeInput) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [concentration, setConcentration] = useState<Concentration>("Eau de Parfum");
  const [season, setSeason] = useState<Season>("Sve sezone");
  const [time, setTime] = useState<TimeOfDay>("oba");
  const [percent, setPercent] = useState(100);
  const [note, setNote] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const nameError = name.trim() === "";
  const brandError = brand.trim() === "";

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (nameError || brandError) {
      setShowErrors(true);
      return;
    }
    onSubmit({ name, brand, concentration, season, time, percent, note });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pf-name">Naziv</Label>
        <Input
          id="pf-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="npr. Sauvage"
          maxLength={80}
          aria-invalid={showErrors && nameError}
        />
        {showErrors && nameError && <p className="text-xs text-destructive">Unesite naziv parfema.</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pf-brand">Brend</Label>
        <Input
          id="pf-brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder="npr. Dior"
          maxLength={80}
          aria-invalid={showErrors && brandError}
        />
        {showErrors && brandError && <p className="text-xs text-destructive">Unesite brend.</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pf-conc">Tip / koncentracija</Label>
          <Select value={concentration} onValueChange={(v) => setConcentration(v as Concentration)}>
            <SelectTrigger id="pf-conc" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONCENTRATIONS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-season">Sezona</Label>
          <Select value={season} onValueChange={(v) => setSeason(v as Season)}>
            <SelectTrigger id="pf-season" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SEASONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label id="pf-time-label">Vreme dana</Label>
        <div
          role="radiogroup"
          aria-labelledby="pf-time-label"
          className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
        >
          {TIMES.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={time === t}
              onClick={() => setTime(t)}
              className={cn(
                "h-9 rounded-md text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                time === t
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t === "oba" ? "Oba" : TIME_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="pf-percent">Preostalo u bočici</Label>
          <div className="flex items-center gap-1">
            <Input
              id="pf-percent"
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              value={percent}
              onChange={(e) => setPercent(clampPercent(Number(e.target.value)))}
              className="h-8 w-16 text-right tabular-nums"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
        </div>
        <Slider
          aria-label="Preostalo u bočici"
          min={0}
          max={100}
          step={1}
          value={[percent]}
          onValueChange={(v) => setPercent(clampPercent(v[0] ?? 0))}
          className="py-2"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pf-note">Beleška</Label>
        <Textarea
          id="pf-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Utisci, prilike, komplimenti…"
          rows={3}
          maxLength={400}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel}>
          Otkaži
        </Button>
        <Button type="submit">Sačuvaj</Button>
      </div>
    </form>
  );
}
