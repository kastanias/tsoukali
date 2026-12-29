/* Απόδειξη: από κείμενο ή από JSON του Claude σε υλικά, ποσότητες και τιμές. Χωρίς DOM. */
(function (root) {
  'use strict';
  const K = typeof module !== 'undefined' && module.exports ? require('./data.js') : root.K;
  /* Κεφαλαία, χωρίς τόνους, και τα λατινικά που μοιάζουν γίνονται ελληνικά (τα ταμεία τα μπλέκουν) */
  const LAT = {A:'Α', B:'Β', E:'Ε', Z:'Ζ', H:'Η', I:'Ι', K:'Κ', M:'Μ', N:'Ν', O:'Ο', P:'Ρ', T:'Τ', Y:'Υ', X:'Χ'};
  const norm = s => String(s || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ABEZHIKMNOPTYX]/g, c => LAT[c]).replace(/\s+/g, ' ').trim();
  /* Με τη σειρά: το πρώτο που ταιριάζει κερδίζει. [υλικό, ναι, όχι] */
  const D = [
    ['tomcan', /(ΤΟΜΑΤ|ΝΤΟΜΑΤ).*(ΨΙΛΟΚ|ΚΟΝΚΑΣ|ΚΥΒ|ΚΟΝΣ|ΑΠΟΦΛ|400)|ΠΑΣΑΤΑ/, /ΠΟΛΤ|ΠΕΛΤΕ|ΧΥΜΟΣ|ΚΕΤΣΑΠ/], ['tomato', /ΤΟΜΑΤ/, /ΠΟΛΤ|ΠΕΛΤΕ|ΧΥΜ|ΚΕΤΣΑΠ|ΣΑΛΤΣ|ΛΙΑΣΤ/],
    ['sweetpot', /ΓΛΥΚΟΠΑΤΑΤ/], ['potato', /ΠΑΤΑΤ/, /ΤΣΙΠ|CΗΙΡ|ΠΡΟΤΗΓ|ΠΟΥΡΕ|LΑΥS/], ['onion', /ΚΡΕΜ+ΥΔ/, /ΣΚΟΝΗ|ΝΙΦΑΔ/], ['garlic', /ΣΚΟΡΔ/, /ΣΚΟΝΗ|ΨΩΜ/],
    ['carrot', /ΚΑΡΟΤ/, /ΧΥΜ/], ['mixveg', /ΑΝΑΜ.*ΛΑΧ|ΛΑΧΑΝΙΚΑ.*ΑΝΑΜ/], ['cabbage', /ΛΑΧΑΝ/, /ΤΟΥΡΣ|ΒΡΥΞ/], ['lettuce', /ΜΑΡΟΥΛ|ΙCΕΒΕRG|ΣΑΛΑΤΑ.*(ΑΙΣ|ΜΑΡ)/], ['lemon', /ΛΕΜΟΝ/, /ΧΥΜ|ΤΣΑΙ|ΑΝΑΨ|ΥΓΡΟ|ΑΡΩΜ/], ['pepper', /ΠΙΠΕΡΙ(Α|Ε)/, /ΤΟΥΡΣ|ΚΑΤΕΨ/],
    ['broccoli', /ΜΠΡΟΚΟΛ/], ['mushroom', /ΜΑΝΙΤΑΡ/, /ΣΟΥΠ|ΚΡΕΜ/], ['leek', /ΠΡΑΣ(Α|Ο)(?![Α-ΩA-Z])/], ['caul', /ΚΟΥΝΟΥΠ/], ['cucumber', /ΑΓΓΟΥΡ/, /ΤΟΥΡΣ/], ['banana', /ΜΠΑΝΑΝ|ΒΑΝΑΝΑ/, /ΓΙΑΟΥΡ|ΧΥΜ/], ['apple', /ΜΗΛ(Α|Ο)(?![Α-ΩA-Z])/, /ΧΥΜ|ΞΥΔ|ΞΙΔ/],
    ['chwings', /ΦΤΕΡΟΥΓ/], ['chliver', /ΣΥΚΩΤΑΚ|ΣΥΚΩΤ.*ΚΟΤ|ΚΟΤ.*ΣΥΚΩΤ/], ['fava', /ΦΑΒΑ/], ['sardcan', /ΣΑΡΔΕΛ/], ['cream', /ΚΡΕΜ.*(ΓΑΛ|ΜΑΓΕΙΡ)/, /ΣΩΜ|ΠΡΟΣΩΠ/], ['paste', /ΠΕΛΤΕ|ΤΟΜΑΤΟΠΟΛΤ|ΠΟΛΤΟΣ/],
    ['chmince', /ΚΙΜ.*ΚΟΤ|ΚΟΤ.*ΚΙΜ/], ['bmince', /ΚΙΜ.*(ΜΟΣΧ|ΒΟΔ|ΒΟΕΙ)|(ΜΟΣΧ|ΒΟΔ|ΒΟΕΙ).*ΚΙΜ/], ['pmince', /ΚΙΜΑ/], ['chbreast', /(ΚΟΤ).*(ΣΤΗΘ|ΦΙΛΕΤ|ΦΙΛ(?![Α-ΩA-Z])|ΣΤΗ(?![Α-ΩA-Z]))|(ΣΤΗΘ|ΦΙΛΕΤ).*ΚΟΤ/, /ΜΠΟΥΤ|ΝUGG|ΠΑΝΕ/],
    ['chlegs', /ΚΟΤ.*(ΜΠΟΥΤ|ΚΟΠΑΝ)|(ΜΠΟΥΤ|ΚΟΠΑΝ).*ΚΟΤ/], ['chwhole', /ΚΟΤΟΠ.*(ΟΛΟΚ|ΝΩΠ|Τ65|65%)|ΚΟΤΟΠΟΥΛΟ$/, /ΝUGG|ΠΑΝΕ|ΖΩΜ/], ['sausage', /ΛΟΥΚΑΝ/], ['pneck', /ΛΑΙΜ|ΧΟΙΡ.*ΜΠΡΙΖ|ΜΠΡΙΖ.*ΧΟΙΡ/], ['turkey', /ΓΑΛΟΠ/],
    ['egg', /ΑΥΓΑ|ΑΥΓΟ(?![Α-ΩA-Z])/, /ΣΟΚΟΛ|ΖΥΜΑΡ/], ['feta', /ΦΕΤΑ(?![Α-ΩA-Z])/, /ΦΕΤΕΣ|ΤΟΣΤ/], ['yogurt', /ΓΙΑΟΥΡΤ|ΣΤΡΑΓΓ/, /ΕΠΙΔ/], ['milk', /ΓΑΛΑ(?![Α-ΩA-Z])|ΓΑΛΑΚΤ/, /ΣΟΚΟΛ|ΣΩΜΑΤ|ΚΡΕΜ|ΚΑΚΑΟ/], ['cheese', /ΓΚΟΥΝΤΑ|ΕΝΤΑΜ|GΟUDΑ|ΕDΑΜ|ΚΑΣΕΡ|ΤΥΡΙ.*(ΦΕΤ|ΤΟΣΤ)|ΕΜΕΝΤ|ΡΕΓΚΑΤΟ/],
    ['orzo', /ΚΡΙΘΑΡΑΚ/], ['pasta', /ΜΑΚΑΡΟΝ|ΣΠΑΓΓΕΤ|SΡΑGΗ|ΖΥΜΑΡΙΚ|ΠΕΝΝΕ|ΡΕΝΝΕ|ΒΙΔΕΣ/, /ΣΑΛΤΣ/], ['rice', /ΡΥΖΙ|ΡΥΖ(?![Α-ΩA-Z])/, /ΓΚΟΦΡ|ΡΥΖΟΓ|ΡΟΦΗΜ/], ['lentil', /ΦΑΚΕΣ|ΦΑΚΗ/], ['gigantes', /ΓΙΓΑΝΤ/], ['mavro', /ΜΑΥΡΟΜΑΤ/],
    ['beancan', /ΦΑΣΟΛ.*(ΚΟΚΚΙΝ|ΚΟΝΣ|ΚΟΥΤΙ|400|240)/, /ΦΑΣΟΛΑΚ/], ['gbeans', /ΦΑΣΟΛΑΚ/], ['beans', /ΦΑΣΟΛ/], ['chickcan', /ΡΕΒ[ΙΥ]Θ.*(ΚΟΝΣ|ΚΟΥΤΙ|ΒΡΑΣ|400|240)/], ['chick', /ΡΕΒ[ΙΥ]Θ/], ['bulgur', /ΠΛΙΓΟΥΡ|ΠΛΗΓΟΥΡ/], ['trahana', /ΤΡΑΧΑΝ/],
    ['corn', /ΚΑΛΑΜΠ/, /ΛΑΔΙ|ΠΟΠ|ΡΟΡ|ΝΙΦΑΔ/], ['tuna', /ΤΟΝ(ΟΣ|ΟΥ|ΟΝ)|ΤUΝΑ/, /ΤΟΝΩΤ/], ['oats', /ΒΡΩΜΗ/, /ΡΟΦΗΜ|ΜΠΑΡΑ/], ['pita', /ΠΙΤΕΣ|ΠΙΤΑ(?![Α-ΩA-Z])|ΠΙΤΤΕΣ/, /ΤΥΡΟΠ|ΣΠΑΝΑΚΟΠ|ΦΥΛΛΟ/], ['bread', /ΨΩΜΙ|ΑΡΤΟΣ|ΨΩΜ(?![Α-ΩA-Z])/, /ΤΡΙΜ/],
    ['peas', /ΑΡΑΚ/], ['spinach', /ΣΠΑΝΑΚ/, /ΠΙΤ/], ['cod', /ΜΠΑΚΑΛΙΑΡ|ΒΑΚΑΛΑ/],
    ['oil', /ΕΛΑΙΟΛ|ΕΛ\.? ?ΛΑΔΟ/], ['salt', /ΑΛΑΤΙ/], ['bpepper', /ΠΙΠΕΡΙ(?![Α-ΩA-Z])/], ['oregano', /ΡΙΓΑΝ/], ['paprika', /ΠΑΠΡΙΚ/], ['cumin', /ΚΥΜΙΝ/], ['cinnamon', /ΚΑΝΕΛ/], ['curry', /ΚΑΡΥ(?![Α-ΩA-Z])|CURRΥ/], ['bay', /ΔΑΦΝ/], ['vinegar', /ΞΙΔΙ|ΞΥΔΙ|ΒΑΛΣΑΜ/], ['stock', /ΖΩΜΟ|ΚΥΒΟΙ/], ['mustard', /ΜΟΥΣΤΑΡ/], ['soy', /ΣΟΓΙΑ/, /ΡΟΦΗΜ|ΓΑΛΑ/], ['flour', /ΑΛΕΥΡΙ/], ['honey', /ΜΕΛΙ(?![Α-ΩA-Z])/]
  ];
  const guess = t => { const s = norm(t); for (const [id, yes, no] of D) if (yes.test(s) && !(no && no.test(s))) return id; return null; };
  const f = s => parseFloat(String(s).replace(',', '.'));

  /* Ποσότητα που γράφει το όνομα, σε γρ. ή τεμάχια */
  function sizeOf(t, id) {
    const s = String(t).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), g = K.I[id]; if (!g || g.s) return 0; let m;
    if (g.u !== 'g') { if ((m = s.match(/(\d{1,2})\s*(ΑΔΑ|ΤΕΜ|TEM|ΤΜΧ|TMX|PCS)/))) return +m[1]; return 0; }
    if ((m = s.match(/(\d+)\s*[XΧ]\s*(\d+)\s*(G|Γ)/))) return m[1] * m[2];
    if ((m = s.match(/(\d+(?:[.,]\d+)?)\s*(?:[KΚ][GΓ]|[KΚ][IΙ][ΛL]|[LΛ][TΤ]?(?![A-ZΑ-Ω]))/))) return Math.round(f(m[1]) * 1000);
    if ((m = s.match(/(\d{2,4})\s*(?:G|Γ|M[LΛ]|ΜL)/))) return +m[1];
    return 0;
  }
  /* Μία γραμμή της απόδειξης σε {t, id, q, e, sure}. n: πόσα ή πόσα κιλά έγραψε το ταμείο */
  function item(t, e, n) {
    const id = guess(t), g = id && K.I[id]; if (!id) return {t, id:null, q:0, e, sure:true};
    if (g.s) return {t, id, q:1, e, sure:true};
    const sz = sizeOf(t, id);
    if (n && n % 1 && g.u === 'g') return {t, id, q:Math.round(n * 1000), e, sure:true};
    if (n && n % 1) { const w = {lemon:130, cucumber:300, banana:170, apple:180, pepper:180, egg:60}[id] || 0; return {t, id, q:w ? Math.max(1, Math.round(n * 1000 / w)) : 1, e, sure:false}; }
    const c = n || 1; if (sz) return {t, id, q:sz * c, e, sure:true};
    if (g.a === 'veg' && g.pack === 1 && !n) return {t, id, q:Math.max(1, Math.round(e / g.eur)), e, sure:false};
    if (K.STEP[id]) return {t, id, q:Math.max(50, Math.round(e / g.eur * g.pack / 50) * 50), e, sure:false};
    return {t, id, q:g.pack * c, e, sure:!!(g.pack === 1 || n)};
  }
  const STOP = /ΣΥΝΟΛΟ|ΠΛΗΡΩΤ|ΜΕΤΡΗΤ|ΚΑΡΤΑ|VΙSΑ|ΜΑSΤΕR|ΡΕΣΤΑ|ΦΠΑ|ΑΦΜ|Α\.Φ\.Μ|ΑΞΙΑ|ΚΑΘΑΡ|ΥΠΟΛΟΙΠ|ΤΑΜΕΙ|ΗΜΕΡΟΜ|ΤΗΛ|ΑΠΟΔΕΙΞ|ΠΟΝΤΟΙ|ΚΕΡΔΙΣ/;
  /* Λάθη που κάνει το διάβασμα σε εκτυπωτές ταμείου: το 0 βγαίνει Θ ή Ο, και το 7 βγαίνει «Τ7» */
  function digits(l) {
    for (let k = 0; k < 6; k++) l = l.replace(/([\d.,-])[ΘθΟοOo](?=[\d.,ΘθΟοOo\s]|$|[GΓ])/g, '$10').replace(/(^|[\s-])[ΘθΟοOo](?=[.,]\s?[\dΘθΟοOoΤ])/g, '$10');
    return l.replace(/([\d.,])[ΤT](?=\d)/g, '$1').replace(/(\d)\s([.,])\s?(?=\d\d(\D|$))/g, '$1$2').replace(/(\d[.,])\s(?=\d\d(\D|$))/g, '$1');
  }
  const VAT = [6, 13, 24], r2 = v => Math.round(v * 100) / 100;
  function parse(text) {
    const out = []; let hold = null, total = 0;
    for (const raw of String(text || '').split(/\r?\n/)) {
      const line = digits(raw.replace(/[|_~«»]/g, ' ').trim()), s = norm(line); if (s.length < 3) continue;
      let nums = [...line.matchAll(/-?\d{1,4}[.,]\d{2}(?!\d)(\s*%)?/g)].filter(m => !m[1]);
      /* Η στήλη του ΦΠΑ μοιάζει με τιμή: 13,00 ή 24,00 μετά την κανονική */
      if (nums.length > 1 && VAT.includes(Math.trunc(f(nums[nums.length - 1][0])))) nums = nums.slice(0, -1);
      let price = nums.length ? f(nums[nums.length - 1][0]) : null, soft = false, cut = nums.length ? line.indexOf(nums[0][0]) : -1;
      const q = s.match(/(\d{1,3}(?:[.,]\d{1,3})?)\s*(?:[KΚ][^\s\d.,]?|[KΚ]\d|[KΚ]ΙΛ[ΑΟ]?|ΤΕΜ|ΤΜΧ)?\.?\s*[ΧX×*]{1,2}\s*(\d{1,3}[.,]\d{2})/), letters = (s.replace(/ΕUR|\d\s*[KΚ][^\s\d]|ΤΕΜ|ΤΜΧ|ΚΙΛ[ΑΟ]/g, '').match(/[Α-ΩA-Z]/g) || []).length;
      if (/ΣΥΝΟΛ/.test(s) && !/ΥΠΟΣ|ΦΠΑ|ΕΙΔ/.test(s) && price > 0) { total = Math.max(total, price); continue; }
      if (STOP.test(s)) { hold = null; continue; }
      if (q && letters < 4) {
        const n = f(q[1]), u = f(q[2]), v = r2(n * u), last = out[out.length - 1], near = last && !last.n && (Math.abs(v - last.e) < .03 || (last.soft && Math.abs(v - last.e) < v * .1));
        if (near) { last.n = n; last.e = last.soft ? v : last.e; last.soft = false; hold = null; } else hold = {n, u, v};
        continue;
      }
      if (/ΕΚΠΤ|ΠΡΟΣΦΟΡ/.test(s) || price < 0) { if (out.length && price) out[out.length - 1].e = Math.max(0, r2(out[out.length - 1].e - Math.abs(price))); continue; }
      /* Χάθηκε το κόμμα: «434» στο τέλος της γραμμής είναι 4,34 */
      if (price === null) { const m = line.match(/\s{2,}(\d{3,4})(?:\s+\d{1,4}\s*%?)?\s*[ΑΒΓABC]?$/); if (m) { price = +m[1] / 100; soft = true; cut = line.lastIndexOf(m[1]); } }
      if (price === null || !(price > 0) || price > 300 || letters < 3) continue;
      if (soft && hold && Math.abs(hold.v - price) < hold.v * .1) { price = hold.v; soft = false; }
      const name = line.slice(0, cut).replace(/[^\p{L}\d%.,\/ ]/gu, ' ').replace(/\s+/g, ' ').trim() || line;
      out.push({t:name.slice(0, 60), e:price, soft, n:hold && Math.abs(hold.v - price) < .03 ? hold.n : 0}); hold = null;
    }
    return {items:out.map(x => { const y = item(x.t, x.e, x.n); if (x.soft) y.sure = false; return y; }), total};
  }
  /* Ό,τι γυρίζει ο Claude, καθαρισμένο */
  function clean(j) {
    const L = Array.isArray(j) ? j : j && Array.isArray(j.items) ? j.items : [];
    return {items:L.slice(0, 80).map(x => {
      const id = x && K.I[x.id] ? x.id : null, e = Math.min(300, Math.max(0, +(x && x.e) || 0)), q = Math.min(20000, Math.max(0, +(x && x.q) || 0)), t = String((x && x.t) ?? '').slice(0, 60);
      if (!e) return null; if (!id) return {t, id:null, q:0, e, sure:true}; if (K.I[id].s) return {t, id, q:1, e, sure:true};
      return q ? {t, id, q:Math.round(q), e, sure:true} : item(t, e, 0).id === id ? item(t, e, 0) : {t, id, q:K.I[id].pack, e, sure:false};
    }).filter(Boolean), total:Math.max(0, +(j && j.total) || 0)};
  }
  /* Τιμή για τη συσκευασία που ξέρει η εφαρμογή. null όταν βγαίνει κάτι απίθανο */
  function packPrice(x, prices) {
    if (!x.id || !(x.q > 0) || !(x.e > 0)) return null; const g = K.I[x.id], p = g.s ? x.e : x.e * g.pack / x.q, was = K.priceOf(x.id, prices);
    return p > was * 3.5 || p < was / 3.5 ? null : Math.round(p * 100) / 100;
  }
  const catalog = () => Object.entries(K.I).map(([id, g]) => id + ' = ' + g.n + (g.s ? ' (q πάντα 1)' : g.u === 'g' ? (g.ml ? ' (q σε ml)' : ' (q σε γραμμάρια)') : ' (q σε ' + (g.us || 'τεμάχια') + ')')).join('\n');
  const api = {norm, guess, parse, clean, packPrice, catalog, item};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RC = api;
})(typeof window !== 'undefined' ? window : globalThis);
