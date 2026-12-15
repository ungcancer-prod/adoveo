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
   3. Flyttar rubriken (h3.uc-cta-once / h3.uc-cta-monthly i Description)
      till under kortet och visar den, och villkorstexten (.legal-monthly /
      .legal-onetime i Bottom text), som hör till läget.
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

  /* Texter i Adoveo som hör till ett läge. Den som inte hör till läget
     döljs. Ändras bara om det inte redan stämmer.
       Description:  h3.uc-cta-monthly / h3.uc-cta-once (rubriken)
       Bottom text:  p.legal-monthly / p.legal-onetime (villkoren) */
  var LAGESTEXT = [
    { manad: '.uc-cta-monthly', engang: '.uc-cta-once' },
    { manad: '.legal-monthly', engang: '.legal-onetime' }
  ];
  function visaOm(sel, synlig) {
    var alla = document.querySelectorAll(sel);
    for (var i = 0; i !== alla.length; i++) {
      var dold = alla[i].style.display === 'none';
      if (dold === synlig) { alla[i].style.display = synlig ? '' : 'none'; }
    }
  }
  function villkor(manadsvis) {
    LAGESTEXT.forEach(function (t) {
      visaOm(t.manad, manadsvis);
      visaOm(t.engang, !manadsvis);
    });
  }

  /* Rubrikerna (h3.uc-cta-once och h3.uc-cta-monthly) ligger i Adoveos
     Description, ovanför kortet. Här flyttas de till precis under kortet,
     före växlaren. Görs bara om de inte redan ligger där. */
  function flyttaRubrik() {
    if (!plats || !plats.parentNode) { return; }
    var ref = plats;
    ['.uc-cta-once', '.uc-cta-monthly'].forEach(function (sel) {
      var r = document.querySelector(sel);
      if (!r) { return; }
      if (ref.nextElementSibling !== r) { ref.parentNode.insertBefore(r, ref.nextElementSibling); }
      ref = r;
    });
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
    flyttaRubrik();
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
