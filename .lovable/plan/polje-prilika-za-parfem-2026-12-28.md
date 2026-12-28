# Polje „Prilika“ za parfem

## Šta se dobija

- U formi za novi parfem pojavljuje se novo polje **Prilika**, odmah iznad beleške. U njega se slobodno upisuje za šta se parfem nosi, na primer „Izlazak, hladne večeri“ ili „Svaki dan, posao“.
- Polje nije obavezno; parfem može da se sačuva i bez prilike.
- Isto polje se vidi i pri izmeni postojećeg parfema, jer dodavanje i izmena koriste istu formu. Tako prilika može da se dopiše i parfemima koji su već u kolekciji.
- Na kartici parfema prilika se prikazuje kao kratak red ispod oznaka (koncentracija, zapremina, sezona, vreme dana). Ako prilika nije upisana, taj red se ne prikazuje.
- Prilika se čuva u pregledaču zajedno sa ostalim podacima.
- Probni parfemi dobijaju po jednu priliku kao primer.

## Šta ostaje isto

- Pretraga, filteri, sortiranje, statistika, predlog za danas i poređenje rade kao do sada.
- Parfemi dodati ranije ostaju netaknuti, samo bez upisane prilike.
- Ostatak izgleda se ne menja.

## Tehnički detalji

- `src/lib/perfumes.ts`: polje `occasion: string` u `Perfume`; `parsePerfume` vraća prazan tekst kad ga stari zapis nema; `createPerfume` i `updatePerfume` skraćuju razmake na krajevima; `SAMPLE_PERFUMES` dobijaju vrednosti.
- `src/components/perfume/PerfumeForm.tsx`: `Input` „Prilika“ sa primerom u placeholder-u i ograničenjem od 80 znakova, popunjen iz `initial` pri izmeni.
- `src/components/perfume/PerfumeCard.tsx`: red sa prilikom, prikazan samo kad nije prazan.
- `src/test/perfumes.test.ts`: test da se prilika čuva i skraćuje, i da stari zapis bez nje i dalje važi.
- Provera u pregledaču na telefonskoj širini: dodavanje sa prilikom i bez nje, izmena, prikaz na kartici, čuvanje posle osvežavanja.

## Dodatne ideje (nisu deo ovog plana)

- Da pretraga pronalazi parfeme i po prilici.
- Da se prilika prikaže u predlogu za danas i u poređenju.
- Ponuđene gotove prilike na dodir, uz slobodan unos.
