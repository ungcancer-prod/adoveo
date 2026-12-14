/* ==========================================================================
   UNG CANCER — EGNA KAMPANJER: delad grund (JS)
   --------------------------------------------------------------------------
   Läggs först i varje kampanj under src/kampanjer/ (kampanj-<namn>.js).
   Påverkar INTE P2P (uc-p2p) eller gåvokorten (uc-gavokort).

   Ger kampanjens eget script window.UC:
     UC.id()       kampanjens id i Adoveo, t.ex. '318' ('' om okänt)
     UC.klar(fn)   kör fn när sidan är inläst (direkt om den redan är det)
     UC.el(tag, attrs, barn)   bygger ett element med createElement
                   (inga markup-strängar, se spelboken sektion 7).
                   Barn som är null hoppas över.
   och ritar formen #shape-box.

   Ingen emoji någonstans i den här filen.
   ========================================================================== */
(function () {
  if (window.UC) { return; }                 /* lås mot dubbel-init */

  /* Formen #shape-box. Samma form som i P2P och gåvokorten. */
  var SHAPES = {
    'shape-box': 'M0.998 0.993L0.748 0.994L0.5 0.992L0.252 1L0.006 0.992L0.003 0.747L0 0.5L0.007 0.252L0.006 0.005L0.252 0.006L0.5 0L0.748 0.009L0.998 0.001L1 0.252L0.993 0.5L0.995 0.748L0.998 0.993Z'
  };

  /* Adoveo skriver var campaignId = 'Campaign [ungcancer.adoveo.com, ID: 318]'
     i sidan. Annars adressen /start/318/ eller ett dolt #campaign-id. */
  function id() {
    var m = typeof window.campaignId === 'string' && window.campaignId.match(/ID:\s*(\d+)/);
    if (m) { return m[1]; }
    m = location.pathname.match(/\/start\/(\d+)/);
    if (m) { return m[1]; }
    var e = document.getElementById('campaign-id');
    return e && e.value ? e.value : '';
  }

  function klar(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  function el(tag, attrs, barn) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') { e.textContent = attrs[k]; } else { e.setAttribute(k, attrs[k]); }
    });
    (barn || []).forEach(function (b) {
      if (b === null || b === undefined || b === false) { return; }   /* hoppa över tomma */
      e.appendChild(typeof b === 'string' ? document.createTextNode(b) : b);
    });
    return e;
  }

  function shapes() {
    var NS = 'http://www.w3.org/2000/svg';
    var saknas = Object.keys(SHAPES).filter(function (k) { return !document.getElementById(k); });
    if (!saknas.length) { return; }
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.pointerEvents = 'none';
    var defs = document.createElementNS(NS, 'defs');
    saknas.forEach(function (k) {
      var cp = document.createElementNS(NS, 'clipPath');
      cp.setAttribute('id', k);
      cp.setAttribute('clipPathUnits', 'objectBoundingBox');
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', SHAPES[k]);
      cp.appendChild(path);
      defs.appendChild(cp);
    });
    svg.appendChild(defs);
    document.body.appendChild(svg);
  }

  window.UC = { id: id, klar: klar, el: el };
  klar(shapes);
})();
