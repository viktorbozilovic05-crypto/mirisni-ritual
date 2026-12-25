# Više sezona po parfemu

## Šta se menja za korisnika

**Forma „Novi parfem“**
- Umesto padajućeg izbora sa jednom sezonom, polje „Sezona“ postaje red od četiri dugmeta: Proleće, Leto, Jesen, Zima. Svako se uključuje i isključuje zasebno, pa je moguća bilo koja kombinacija (Jesen + Zima, Proleće + Leto, Proleće + Jesen...).
- Ispod stoji prečica „Sve sezone“ koja uključuje sva četiri odjednom.
- Bar jedna sezona mora biti izabrana; inače se ispod polja pojavljuje poruka „Izaberite bar jednu sezonu.“
- Novi parfem podrazumevano ima uključene sve četiri sezone (kao i do sada „Sve sezone“).

**Kartice i predlog za danas**
- Oznaka sezone prikazuje izabrane sezone redom kroz godinu, razdvojene kosom crtom: „Jesen / Zima“, „Proleće / Leto“.
- Kad su izabrane sve četiri, piše „Sve sezone“.

**Filter po sezoni**
- Izbor „Zima“ prikazuje svaki parfem kome je zima označena: samo zimske, Jesen / Zima i parfeme za sve sezone. Isto važi za ostale tri sezone.
- Izbor „Sve sezone“ ostaje u filteru i prikazuje samo parfeme sa sve četiri sezone (kao što „Oba“ radi kod vremena dana).
- „Bilo koja sezona“ i dalje prikazuje sve.

**Postojeći podaci**
- Već sačuvani parfemi ostaju: jedna sezona postaje lista sa tom sezonom, a „Sve sezone“ postaje sve četiri. Ništa se ne briše.
- Probni parfemi: Terre d'Hermès dobija Jesen / Zima, Acqua di Giò dobija Proleće / Leto, da se nova mogućnost odmah vidi.

## Šta se ne menja
- Pretraga, filter po vremenu dana, sortiranje, statistika, dugme „−5%“ i „Predloži za danas“ rade kao do sada (predlog i dalje prati filtere).

## Tehnički detalji
- `src/lib/perfumes.ts`
  - `SEASONS` postaje četiri prave sezone; `Perfume.season: Season` se zamenjuje sa `seasons: Season[]` (bez duplikata, redosled kao u `SEASONS`, najmanje jedna).
  - Nova pomoćna funkcija `seasonLabel(seasons)` vraća „Sve sezone“ za sve četiri, inače spoj sa „ / “.
  - `parsePerfume` prihvata i stari zapis (`season` kao tekst) i novi (`seasons` kao niz), pa ključ skladišta ostaje `kolekcija-parfema:v1`; prvo sledeće čuvanje upisuje novi oblik.
  - `SeasonFilter` = jedna sezona | „Sve sezone“ | „sve“. `filterPerfumes`: pojedinačna sezona traži `seasons.includes(...)`, „Sve sezone“ traži sve četiri. Vrednosti u adresi (`sezona=Zima`) ostaju iste.
  - `createPerfume` normalizuje listu sezona.
- `src/components/perfume/PerfumeForm.tsx`: grupa dugmadi sa `aria-pressed`, prečica „Sve sezone“, provera da je bar jedna izabrana.
- `src/components/perfume/PerfumeCard.tsx`, `SuggestionCard.tsx`: prikaz preko `seasonLabel`.
- `src/routes/index.tsx`: filter sezone koristi novu listu opcija (četiri sezone + „Sve sezone“).
- `src/test/perfumes.test.ts`: testovi za novo pravilo filtera (pojedinačna sezona uključuje kombinacije i sve sezone; „Sve sezone“ samo sve četiri), za čitanje starog zapisa i za `seasonLabel`; postojeći testovi se usklađuju sa novim probnim podacima.
- Provera u prikazu za telefon: dodavanje parfema sa Jesen + Zima, filteri „Zima“/„Leto“/„Sve sezone“, i da stari sačuvani parfemi ostaju posle osvežavanja.
