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
  DEFAULT_VOLUME,
  MAX_VOLUME,
  SEASONS,
  TIMES,
  TIME_LABELS,
  clampPercent,
  parseVolume,
  volumeOptions,
  type Concentration,
  type Perfume,
  type PerfumeInput,
  type Season,
  type TimeOfDay,
} from "@/lib/perfumes";
import { cn } from "@/lib/utils";

const CUSTOM_VOLUME = "druga";

export function PerfumeForm({
  initial,
  onSubmit,
  onCancel,
}: {
  /** Parfem koji se menja; bez njega forma dodaje novi. */
  initial?: Perfume;
  onSubmit: (input: PerfumeInput) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [concentration, setConcentration] = useState<Concentration>(
    initial?.concentration ?? "Eau de Parfum",
  );
  const [seasons, setSeasons] = useState<Season[]>(initial?.seasons ?? [...SEASONS]);
  const [time, setTime] = useState<TimeOfDay>(initial?.time ?? "oba");
  const [percent, setPercent] = useState(initial?.percent ?? 100);
  const [occasion, setOccasion] = useState(initial?.occasion ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [showErrors, setShowErrors] = useState(false);
  // Zapremina: izabrana iz liste ili ručno upisana („Druga vrednost“).
  const [volume, setVolume] = useState<number>(initial?.volumeMl ?? DEFAULT_VOLUME);
  const [customVolume, setCustomVolume] = useState<string | null>(null);

  const volumes = volumeOptions(brand);
  // Ako izabrana zapremina više nije u listi (npr. brend je promenjen), ostaje kao ručni unos.
  const volumeIsCustom = customVolume !== null || !volumes.some((o) => o.ml === volume);
  const volumeText = customVolume ?? String(volume).replace(".", ",");
  const volumeMl = volumeIsCustom ? parseVolume(volumeText) : volume;
  const volumeError = volumeMl === null;

  function handleVolumeSelect(value: string) {
    if (value === CUSTOM_VOLUME) {
      setCustomVolume(volumeText);
      return;
    }
    setVolume(Number(value));
    setCustomVolume(null);
  }

  const nameError = name.trim() === "";
  const brandError = brand.trim() === "";
  const seasonError = seasons.length === 0;
  const allSeasons = seasons.length === SEASONS.length;

  function toggleSeason(s: Season) {
    setSeasons((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (nameError || brandError || seasonError || volumeError) {
      setShowErrors(true);
      return;
    }
    onSubmit({ name, brand, concentration, seasons, time, percent, volumeMl, occasion, note });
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
        {showErrors && nameError && (
          <p className="text-xs text-destructive">Unesite naziv parfema.</p>
        )}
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
        <Label htmlFor="pf-volume">Zapremina bočice</Label>
        <div className={cn("grid gap-2", volumeIsCustom && "grid-cols-[minmax(0,1fr)_auto]")}>
          <Select
            value={volumeIsCustom ? CUSTOM_VOLUME : String(volume)}
            onValueChange={handleVolumeSelect}
          >
            <SelectTrigger id="pf-volume" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {volumes.map((o) => (
                <SelectItem key={o.ml} value={String(o.ml)}>
                  {o.label}
                </SelectItem>
              ))}
              <SelectItem value={CUSTOM_VOLUME}>Druga vrednost…</SelectItem>
            </SelectContent>
          </Select>
          {volumeIsCustom && (
            <div className="flex items-center gap-1">
              <Input
                type="text"
                inputMode="decimal"
                value={volumeText}
                onChange={(e) => setCustomVolume(e.target.value)}
                placeholder="npr. 10"
                maxLength={6}
                aria-label="Zapremina u ml"
                aria-invalid={showErrors && volumeError}
                className="w-20 text-right tabular-nums"
              />
              <span className="text-sm text-muted-foreground">ml</span>
            </div>
          )}
        </div>
        {showErrors && volumeError && (
          <p className="text-xs text-destructive">
            Unesite zapreminu između 0,5 i {MAX_VOLUME} ml.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <Label id="pf-season-label">Sezona</Label>
          <button
            type="button"
            onClick={() => setSeasons([...SEASONS])}
            disabled={allSeasons}
            className="rounded-sm text-xs font-medium text-foreground underline underline-offset-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:text-muted-foreground disabled:no-underline"
          >
            Sve sezone
          </button>
        </div>
        <div
          role="group"
          aria-labelledby="pf-season-label"
          className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1"
        >
          {SEASONS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={seasons.includes(s)}
              onClick={() => toggleSeason(s)}
              className={cn(
                "h-9 rounded-md text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                seasons.includes(s)
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s}
            </button>
          ))}
        </div>
        {showErrors && seasonError ? (
          <p className="text-xs text-destructive">Izaberite bar jednu sezonu.</p>
        ) : (
          <p className="text-xs text-muted-foreground">Možete označiti jednu ili više sezona.</p>
        )}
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
        <Label htmlFor="pf-occasion">Prilika</Label>
        <Input
          id="pf-occasion"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          placeholder="npr. Izlazak, hladne večeri"
          maxLength={80}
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
