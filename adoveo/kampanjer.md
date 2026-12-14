# Kampanjerna i Adoveo — vad som ligger var

All kod laddas från det här repot. I Adoveo ligger bara två rader per
kampanj: P2P-kampanjerna laddar paketet `uc-p2p` (nedan), gåvokortskampanjerna
`uc-gavokort` (se "Gåvokortskampanjerna" längre ner). Konceptfärgen väljs med Adoveos egen färgväljare.
Allt annat i Adoveo är **innehåll**: rubriker, texter och fältetiketter.
Det finns i `inputfalt/`.

## P2P: de två raderna — samma i alla P2P-kampanjer

**Theme → Head Markup (for Scripts)** — de här två raderna och inget mer.
SVG:n `#shape-box` som låg där tidigare ritas nu av scriptet och kan tas
bort. (Ligger den kvar gör det inget — scriptet använder den då i stället.)

```html
<link rel="stylesheet" href="https://ungcancer-prod.github.io/adoveo/uc-p2p.css">
<script src="https://ungcancer-prod.github.io/adoveo/uc-p2p.js"></script>
```

## Fält som ska vara tomma

| Fält | Varför |
|---|---|
| Theme → Custom CSS | All CSS kommer från repot. |
| Theme → Custom CSS Desktop / Mobile | Låg tidigare kopior av hela CSS:en här. Ska vara tomma. |
| Theme → Campaign Head | Headern byggs av scriptet. Ligger det kvar en gammal header här tas den bort automatiskt, men töm fältet. |
| Theme → Campaign footer | Footern byggs av scriptet (samma på alla sidor). |
| Klassfältet för Campaign Head | Stod `.uc-campaign-head` (med punkt). Kan tömmas. |

## Kampanjerna

| Id | Vad | Konceptfärg | Innehåll |
|---|---|---|---|
| 294 | Summary, huvudsida | – | `inputfalt/294-summary.html` |
| 295 | Födelsedag | rosa i färgväljaren | `inputfalt/295-fodelsedag.html` |
| 297 | Utmaning | grön i färgväljaren | `inputfalt/297-utmaning.html` |
| 298 | Till minne | svart i färgväljaren | `inputfalt/298-till-minne.html` |
| 299 | Pepp | vit i färgväljaren | `inputfalt/299-pepp.html` |
| 308 | Infosida | – | `inputfalt/308-info.html` |

### Insamlingsmålet på insamlingssidan

Adoveos egen mätare på P2P Page renderas inte på insamlingssidorna (testat
2026-11-24, även med nytt mål). Vår mätare (Utmaning, Födelsedag) läser
därför målet ur beskrivningen. I mallen för
titelraden (P2P Page → Description) ska shortcoden för Progress Goal stå
inom ett märke, så här:

```
[mål:{goal}]
```

Scriptet läser siffran och tar bort märket ur texten, så det syns inte på
sidan. Utan märke visas bara summan, utan mätare. Hur insamlat visas per
koncept styrs av `FUND_SHOW` i `src/p2p/js/uc-p2p.js`. På skapa-sidan
förifylls fältet vars etikett innehåller "mål" med 1 000 kr (`GOAL_DEFAULT`).

Insamlingssidorna (`/p/…`) som varje insamlare får hämtar sin kod och färg
från sin konceptkampanj — de behöver inget eget.

## Konceptfärgen

Väljs i **Adoveo admin**, med temats färgväljare för wrapperns bakgrund —
ingen kod. Sidans bakgrund är alltid vit (#ffffff, från repot).

Scriptet läser av den färg du valt och anpassar resten själv: på en mörk
yta blir texten krämvit och logotyperna efter "skapa" får en krämvit
platta; på en ljus yta blir texten svart.

| Koncept | Wrapperns färg i admin |
|---|---|
| 295 Födelsedag | Rosa `#FFB5D8` |
| 297 Utmaning | Grön `#8BEEA5` |
| 298 Till minne | Svart `#282826` |
| 299 Pepp | Vit `#FCF7E3` |

Alla färger är Ung Cancers egna. Theme → Custom CSS ska vara tomt i alla
kampanjer.

## Gåvokortskampanjerna

Gåvokortskampanjerna (flödet från 300 Minnesgåva: belopp, formulär med
arket bredvid, Swish, gåvokortssida med PDF) har ett eget paket. P2P-filerna
laddas inte där.

**Theme → Head Markup (for Scripts)** — de här två raderna:

```html
<link rel="stylesheet" href="https://ungcancer-prod.github.io/adoveo/uc-gavokort.css">
<script src="https://ungcancer-prod.github.io/adoveo/uc-gavokort.js"></script>
```

SVG:n `#shape-box` ritas av scriptet och kan tas bort ur Head Markup.

Ska vara tomma: Theme → Custom CSS (Desktop/Mobile också) och Form-stegets
**Custom script for this step**. Även gåvokortssidans script (uc-blad) finns
nu i paketet, så det som ligger kvar i Adoveo kan tömmas.

**Arkets utseende** styrs av Giftcards-stegets innehåll. 311 har julkortet:
mittblocket (Description) är `<div class="uc-julkort">…</div>`, och då lägger
CSS:en kortets bild som bakgrund (sektion 12, bilden i `src/assets/`). Utan
den klassen blir arket det vita bladet från 300.

Texterna som scriptet skriver (spökskrift på arket, hälsningsförslagen,
knapparna) ligger per kampanj i `KAMPANJER` i `src/gavokort/js/uc-gavokort.js`.

| Id | Vad | Kod | Innehåll |
|---|---|---|---|
| 300 | Minnesgåva | inline i Adoveo (förlagan, inte flyttad) | – |
| 311 | En vanlig jul - Gåvokort | `uc-gavokort` | `inputfalt/311-en-vanlig-jul.html` |

## Ny kampanj

1. Skapa den i Adoveo (P2P-mall eller Summary-mall).
2. Lägg in de två raderna i Head Markup. Töm Custom CSS-fälten och Campaign Head.
3. Konceptkampanj: välj wrapperns färg i Adoveos färgväljare.
4. Ska den synas i menyn: lägg till den i `src/p2p/js/uc-p2p.js` (listorna `MENU_MAIN` / `MENU_MORE`).
5. Fyll i tabellen ovan.

## Egna kampanjer (src/kampanjer/)

Kampanjer med eget utseende och eget flöde, som inte är P2P eller gåvokort.
Varje kampanj har en egen mapp och laddar bara sina egna filer, så en
ändring i en kampanj påverkar ingen annan sida. Grunden i `src/kampanjer/_delat/`
(färger, handstil, `#shape-box`) läggs först i varje kampanjfil.

**Theme → Head Markup (for Scripts)** — två rader, med kampanjens namn:

```html
<link rel="stylesheet" href="https://ungcancer-prod.github.io/adoveo/kampanj-<namn>.css">
<script src="https://ungcancer-prod.github.io/adoveo/kampanj-<namn>.js"></script>
```

Ska vara tomma: Theme → Custom CSS (Desktop/Mobile också), Campaign Head,
Campaign footer och stegens **Custom script for this step**.

| Id | Vad | Mapp | Filer | Innehåll |
|---|---|---|---|---|
| (fylls i) | Gympengen, januari 2027 | `src/kampanjer/gympengen/` | `kampanj-gympengen.css/.js` | `inputfalt/gympengen.html` |

Ny egen kampanj: skapa mappen `src/kampanjer/<namn>/` med `css/` och
`js/<namn>.js`, lägg in de två raderna i Adoveo och fyll i tabellen.

## Spara-fällor i Adoveo

- **Emoji kraschar spara** i alla fält, även i kommentarer.
- **Admin-förhandsvisningen visar inte vår CSS.** Kontrollera alltid på kampanjens riktiga adress.
