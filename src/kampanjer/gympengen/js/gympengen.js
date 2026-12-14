/* ==========================================================================
   UNG CANCER — GYMPENGEN (kampanj 317, januari 2027)
   --------------------------------------------------------------------------
   Laddas bara i Gympengen-kampanjen, via Theme → Head Markup:
     <link rel="stylesheet" href="https://ungcancer-prod.github.io/adoveo/kampanj-gympengen.css">
     <script src="https://ungcancer-prod.github.io/adoveo/kampanj-gympengen.js"></script>

   Koncept: den 8 januari bryter flest sitt nyårslöfte. Givaren ger ett
   gymkort som aldrig blir oanvänt, en gång eller varje månad (Swish).

   Vad scriptet gör:
   1. Märker sidan med klassen uc-gympengen på <html>.
   2. Ritar gymkortet ovanför Adoveos egen växlare (En gång / Månadsvis)
      på landningssidan. Kortet följer växlaren:
        En gång   -> KORT.engang (medlemskortet, svart)
        Månadsvis -> KORT.manad  (klippkortet, med en stämpel per månad)
      Adoveos växlare är en checkbox: ikryssad = Månadsvis.
   Utseendet ligger i css/02-gymkort.css.

   VANLIGASTE ÄNDRINGEN: kortens namn och texter i KORT nedan.
   Ingen emoji någonstans i den här filen eller i Adoveo.
   ========================================================================== */
(function () {
  if (window.__ucGympengen) { return; }      /* lås mot dubbel-init */
  window.__ucGympengen = true;

  /* ---------- KORTEN ---------- */
  /* Namnen är arbetsnamn och kan bytas här utan att något annat ändras.
     etikett: liten text uppe till höger
     namn:    stora ordet på kortet
     rad:     raden under namnet
     innehavare: handskriven text nere till vänster
     Tom text ('') = raden visas inte.
     nummer:  under streckkoden (bara engang) */
  var KORT = {
    engang: {
      etikett: 'MEDLEMSKORT',
      namn: 'GYMKORT',
      rad: '',
      innehavare: '',
      nummer: 'NR 0801-2027'
    },
    manad: {
      etikett: 'MÅNADSGIVARE',
      namn: 'KLIPPKORT',
      rad: 'Ett klipp i månaden',
      innehavare: '',
      stampel: 'FC',
      manader: ['JAN', 'FEB', 'MAR', 'APR', 'MAJ', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEC'],
      stamplade: 1          /* hur många rutor som visas stämplade */
    }
  };
  var AVSANDARE = 'UNG CANCER';

  /* Streckkodens streck (bredd i enheter), bara dekor. */
  var STRECK = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2];

  var el = UC.el;

  /* ---------- kortet ---------- */
  function engang(k) {
    var streck = el('div', { 'class': 'uc-gk__streckkod', 'aria-hidden': 'true' });
    STRECK.forEach(function (w) {
      var s = el('span');
      s.style.flexGrow = String(w);
      streck.appendChild(s);
    });
    return el('div', { 'class': 'uc-gk uc-gk--engang', role: 'img', 'aria-label': k.namn + (k.rad ? '. ' + k.rad : '') }, [
      el('div', { 'class': 'uc-gk__topp' }, [
        el('span', { 'class': 'uc-gk__avsandare', text: AVSANDARE }),
        el('span', { 'class': 'uc-gk__etikett', text: k.etikett })
      ]),
      el('div', { 'class': 'uc-gk__mitt' }, [
        el('span', { 'class': 'uc-gk__namn', text: k.namn }),
        k.rad ? el('span', { 'class': 'uc-gk__rad', text: k.rad }) : null
      ]),
      el('div', { 'class': 'uc-gk__botten' }, [
        k.innehavare ? el('span', { 'class': 'uc-gk__innehavare', text: k.innehavare }) : null,
        el('div', { 'class': 'uc-gk__kod' }, [
          streck,
          el('span', { 'class': 'uc-gk__nummer', text: k.nummer })
        ])
      ])
    ]);
  }

  function manad(k) {
    var rutor = el('div', { 'class': 'uc-gk__rutor', 'aria-hidden': 'true' });
    k.manader.forEach(function (m, i) {
      var klar = i < k.stamplade;
      rutor.appendChild(el('span', {
        'class': 'uc-gk__ruta' + (klar ? ' uc-gk__ruta--stamplad' : ''),
        text: klar ? k.stampel : m
      }));
    });
    return el('div', { 'class': 'uc-gk uc-gk--manad', role: 'img', 'aria-label': k.namn + (k.rad ? '. ' + k.rad : '') }, [
      el('div', { 'class': 'uc-gk__topp' }, [
        el('div', { 'class': 'uc-gk__mitt' }, [
          el('span', { 'class': 'uc-gk__namn', text: k.namn }),
          el('span', { 'class': 'uc-gk__etikett', text: k.rad.toUpperCase() })
        ]),
        el('span', { 'class': 'uc-gk__avsandare', text: AVSANDARE })
      ]),
      rutor,
      el('div', { 'class': 'uc-gk__botten' }, [
        k.innehavare ? el('span', { 'class': 'uc-gk__innehavare', text: k.innehavare }) : null,
        el('span', { 'class': 'uc-gk__etikett', text: k.etikett })
      ])
    ]);
  }

  /* ---------- Adoveos växlare ---------- */
  /* Kryssrutan vars närmaste omgivning innehåller både "En gång" och
     "Månadsvis". Sidan kan ha fler kryssrutor (t.ex. i formuläret), så den
     med kortast omgivande text vinner: det är växlaren själv. */
  function vaxlare() {
    var alla = document.querySelectorAll('input[type="checkbox"]');
    var bast = null, kortast = Infinity;
    for (var i = 0; i !== alla.length; i++) {
      var box = alla[i].parentElement;
      var t = box ? box.textContent : '';
      if (t.indexOf('Månadsvis') !== -1 && t.indexOf('En gång') !== -1 && t.length < kortast) {
        bast = alla[i];
        kortast = t.length;
      }
    }
    return bast;
  }

  /* Platsen för kortet: precis före växlarens behållare. */
  var plats = null;

  function rita() {
    var cb = vaxlare();
    if (!cb) { return false; }
    var box = cb.parentElement;
    if (box && box.tagName === 'LABEL') { box = box.parentElement; }
    if (!box || !box.parentElement) { return false; }
    if (!plats || !plats.isConnected) {
      plats = el('div', { 'class': 'uc-gk-plats' });
      box.parentElement.insertBefore(plats, box);
    }
    var manadsvis = cb.checked;
    var nytt = manadsvis ? manad(KORT.manad) : engang(KORT.engang);
    while (plats.firstChild) { plats.removeChild(plats.firstChild); }
    plats.appendChild(nytt);
    plats.setAttribute('data-lage', manadsvis ? 'manad' : 'engang');
    return true;
  }

  function start() {
    document.documentElement.classList.add('uc-gympengen');
    /* Växlaren kan komma efter att sidan laddats: försök en stund. */
    var n = 0;
    var iv = setInterval(function () {
      if (rita() || ++n > 40) { clearInterval(iv); }
    }, 250);
    /* Ritas om när givaren växlar. Lyssnar på hela sidan, så att det
       fungerar även om Adoveo byter ut växlaren. */
    document.addEventListener('change', function (e) {
      if (e.target && e.target.type === 'checkbox') { rita(); }
    });
  }

  UC.klar(start);

  /* Gör korten åtkomliga när vi felsöker i konsolen. */
  window.__ucGympengenData = { kort: KORT };
})();
