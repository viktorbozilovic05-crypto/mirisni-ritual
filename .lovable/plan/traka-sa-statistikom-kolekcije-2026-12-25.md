# Traka sa statistikom kolekcije

## Šta dobijate
Na vrhu stranice, ispod naslova a iznad pretrage, pojavljuje se traka sa tri broja:

```text
+-----------+-----------+-----------+
|     4     |    55%    |     1     |
|  parfema  |  prosek   | ispod 20% |
+-----------+-----------+-----------+
```

- **Ukupan broj parfema** u kolekciji.
- **Prosečan procenat u bočici**, zaokružen na ceo broj.
- **Broj bočica ispod 20%** — istaknut crvenom kad je veći od nule.

## Dogovorena pravila
- Statistika se računa za **celu kolekciju**; pretraga, filteri i sortiranje je ne menjaju.
- **Dve granice ostaju**: kartica je crvena („Pri kraju“) na 15% ili manje, a statistika broji bočice strogo ispod 20% (bočica sa tačno 20% se ne broji).
- Brojevi se odmah osvežavaju posle dodavanja, brisanja, „Poništi“ i dugmeta „−5%“.

## Šta se menja u aplikaciji
1. Dodaje se računanje statistike (ukupno, prosek, broj ispod 20%) na istom mestu gde su i ostala pravila o parfemima.
2. Dodaje se nova traka sa tri polja, u tri jednake kolone koje staju u širinu telefona bez pomeranja u stranu.
3. Tekst „4 parfema u kolekciji“ ispod naslova se uklanja, jer isti podatak prelazi u traku; tokom učitavanja tu ostaje „Učitavanje…“.
4. Kad je kolekcija prazna, traka se ne prikazuje — ostaje samo postojeća poruka „Kolekcija je prazna“ sa dugmadima.

## Šta se ne menja
- Čuvanje podataka (samo u pregledaču), forma, kartice, pretraga, filteri, sortiranje i dugme „−5%“.
- Nema novih stranica, prijave ni spoljnih servisa.

## Tehnički detalji
- `src/lib/perfumes.ts`: konstanta `LOW_STOCK_BELOW = 20` i čista funkcija `collectionStats(list)` koja vraća `{ count, averagePercent, lowCount }`; `averagePercent` je `Math.round` proseka, a za praznu listu 0. Postojeća granica od 15% u `levelLabel` i na kartici ostaje netaknuta.
- `src/components/perfume/CollectionStats.tsx`: nova prikazna komponenta (`<dl>` sa tri para pojam–vrednost), boje samo kroz postojeće tokene (`bg-card`, `text-muted-foreground`, `text-destructive`), `tabular-nums` za brojeve.
- `src/routes/index.tsx`: prikaz `<CollectionStats>` nad punom listom (`list`, ne `visible`) kad je `list.length > 0`; uklanjanje `countLabel` iz zaglavlja ili njegova upotreba za oblik reči „parfem/parfema“ u traci.
- `src/test/perfumes.test.ts`: test za `collectionStats` — probni parfemi (72, 45, 12, 90) daju 4, 55% i 1; bočica sa tačno 20% se ne broji, sa 19% se broji; prazna lista daje nule.
- Provera u pregledu za telefon (394 px): traka se vidi, brojevi se menjaju posle „−5%“ i brisanja, a ostaju isti kad se uključi filter.

## Opcione ideje
- Dodir na „ispod 20%“ koji odmah sortira po „Najmanje preostalo“.
