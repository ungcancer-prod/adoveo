/* ==========================================================================
   UNG CANCER — GYMPENGEN (januari 2027)
   --------------------------------------------------------------------------
   Laddas bara i Gympengen-kampanjen, via Theme → Head Markup:
     <link rel="stylesheet" href="https://ungcancer-prod.github.io/adoveo/kampanj-gympengen.css">
     <script src="https://ungcancer-prod.github.io/adoveo/kampanj-gympengen.js"></script>

   Koncept: den 8 januari bryter flest sitt nyårslöfte. Givaren ger ett
   gymkort som aldrig blir oanvänt, en gång eller varje månad (Swish).

   STATUS 2026-12-14: grunden. Scriptet märker sidan så att CSS:en kan
   känna igen den. Kortet och växlaren (ge kort nu / bli månadsgivare)
   byggs när kampanjens flöde i Adoveo är klart.

   VANLIGASTE ÄNDRINGEN: korten och texterna i KORT och TEXT nedan.
   Ingen emoji någonstans i den här filen eller i Adoveo.
   ========================================================================== */
(function () {
  if (window.__ucGympengen) { return; }      /* lås mot dubbel-init */
  window.__ucGympengen = true;

  /* ---------- KORTEN ---------- */
  /* Namnen är arbetsnamn och kan bytas här utan att något annat ändras. */
  var KORT = {
    engang: { namn: 'Medlemskortet', rad: 'Giltigt tills cancern ger upp' },
    manad:  { namn: 'Klippkortet',   rad: 'Ett klipp i månaden' },
    varumarke: { namn: 'Fuck Cancer Gym', rad: 'Det enda gymkortet som aldrig blir oanvänt' }
  };

  /* ---------- TEXTER ---------- */
  var TEXT = {
    engang: 'Ge kort nu',
    manad: 'Bli månadsgivare'
  };

  UC.klar(function () {
    document.documentElement.classList.add('uc-gympengen');
  });

  /* Gör korten och texterna åtkomliga när vi felsöker i konsolen. */
  window.__ucGympengenData = { kort: KORT, text: TEXT };
})();
