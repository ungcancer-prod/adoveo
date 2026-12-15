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
   2. Visar gymkortet ovanför Adoveos egen växlare (En gång / Månadsvis)
      på landningssidan. Kortet följer växlaren:
        En gång   -> KORT.engang (Drop-in, src/assets/gympengen-dropin.png)
        Månadsvis -> KORT.manad  (Årskort, src/assets/gympengen-arskort.png)
      Adoveos växlare är en checkbox: ikryssad = Månadsvis.
   3. Visar villkorstexten som hör till läget (.legal-monthly /
      .legal-onetime, texten ligger i Adoveo).
   Utseendet ligger i css/02-gymkort.css och css/01-sida.css.

   VANLIGASTE ÄNDRINGEN: byt bild i src/assets/ (samma filnamn).
   Ingen emoji någonstans i den här filen eller i Adoveo.
   ========================================================================== */
(function () {
  if (window.__ucGympengen) { return; }      /* lås mot dubbel-init */
  window.__ucGympengen = true;

  /* Mappen scriptet ligger i (GitHub Pages). Bilder i src/assets hamnar där. */
  var SELF = document.currentScript && document.currentScript.src;
  var ASSETS = SELF ? SELF.replace(/[^\/]*$/, '') : 'https://ungcancer-prod.github.io/adoveo/';

  /* ---------- KORTEN ---------- */
  /* Korten är bilder, gjorda i Canva (3x, 1674 x 1080 px, transparenta hörn).
     Byt bild: ersätt filen i src/assets/ med samma namn och pusha.
     alt: det en skärmläsare läser upp, ska säga det som står på kortet. */
  var KORT = {
    engang: {
      bild: 'gympengen-dropin.png',
      alt: 'Drop-in. Ge en gång. För att ingen ung vuxen ska möta cancer ensam.'
    },
    manad: {
      bild: 'gympengen-arskort.png',
      alt: 'Årskort. Stötta månadsvis.'
    }
  };

  var el = UC.el;

  /* Båda bilderna laddas direkt, så att bytet går utan blink. */
  [KORT.engang, KORT.manad].forEach(function (k) { (new Image()).src = ASSETS + k.bild; });

  /* ---------- kortet ---------- */
  function kort(k, lage) {
    return el('img', {
      'class': 'uc-gk uc-gk--' + lage,
      src: ASSETS + k.bild,
      alt: k.alt,
      width: '1674',
      height: '1080',
      decoding: 'async'
    });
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

  /* Villkorstexten (ligger i Adoveo): .legal-monthly vid Månadsvis,
     .legal-onetime vid En gång. Sätts bara om, om den inte redan stämmer. */
  function villkor(manadsvis) {
    var m = document.querySelectorAll('.legal-monthly');
    var e = document.querySelectorAll('.legal-onetime');
    for (var i = 0; i !== m.length; i++) { if ((m[i].style.display === 'none') === manadsvis) { m[i].style.display = manadsvis ? '' : 'none'; } }
    for (var j = 0; j !== e.length; j++) { if ((e[j].style.display === 'none') !== manadsvis) { e[j].style.display = manadsvis ? 'none' : ''; } }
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
    var lage = manadsvis ? 'manad' : 'engang';
    villkor(manadsvis);
    if (plats.getAttribute('data-lage') === lage && plats.firstChild) { return true; }   /* redan rätt kort */
    var nytt = manadsvis ? kort(KORT.manad, 'manad') : kort(KORT.engang, 'engang');
    while (plats.firstChild) { plats.removeChild(plats.firstChild); }
    plats.appendChild(nytt);
    plats.setAttribute('data-lage', lage);
    return true;
  }

  function start() {
    document.documentElement.classList.add('uc-gympengen');
    /* Växlaren kan komma efter att sidan laddats: försök en stund. */
    var n = 0;
    var iv = setInterval(function () {
      if (rita() || ++n > 40) { clearInterval(iv); }
    }, 250);
    /* Adoveo kryssar i växlaren själv när sidan öppnas (Månadsvis förvalt),
       utan change-händelse. Därför kollas läget också med jämna mellanrum;
       rita() gör ingenting om rätt kort redan visas. */
    setInterval(rita, 400);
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
