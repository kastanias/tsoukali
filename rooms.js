/* Κοινή λίστα χωρίς Claude: ένα δωμάτιο σε Firebase Realtime Database, μόνο με REST και EventSource, χωρίς SDK.
   Κάθε έγγραφο γράφεται σαν κείμενο JSON, γιατί η βάση πετάει τους άδειους πίνακες.
   Τα τσεκαρίσματα γράφονται ένα ένα, ώστε να τσεκάρουν δύο άτομα μαζί χωρίς να σβήνει ο ένας τον άλλον. */
(function (root) {
  'use strict';
  const okUrl = u => /^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/i.test(u) || /^http:\/\/localhost:\d+\/?$/.test(u);
  const newCode = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return [...a].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join(''); };
  const okCode = c => /^[a-z0-9]{20,40}$/.test(c || '');
  const invite = r => 'TSOUKALI-' + btoa(r.u.replace(/\/$/, '') + '|' + r.c).replace(/=+$/, '');
  function readInvite(s) {
    const m = String(s || '').match(/TSOUKALI-([A-Za-z0-9+/]+)/); if (!m) return null;
    try { const [u, c] = atob(m[1]).split('|'); return okUrl(u) && okCode(c) ? {u, c} : null; } catch (e) { return null; }
  }
  function room(r) {
    const at = r.u.replace(/\/$/, '') + '/rooms/' + r.c; let tree = {}, es = null, dead = false;
    const send = async (body, how) => {
      let x; try { x = await fetch(at + '.json', {method:how || 'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}); } catch (e) { throw {code:'unavailable'}; }
      if (!x.ok) throw {code:x.status === 401 || x.status === 403 ? 'denied' : 'unavailable'};
    };
    const put = (path, v) => {
      const p = path.split('/').filter(Boolean); if (!p.length) { tree = v && typeof v === 'object' ? v : {}; return; }
      let o = tree; for (const k of p.slice(0, -1)) o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {};
      if (v === null) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v;
    };
    const docs = () => Object.keys(tree.d || {}).map(id => {
      let v = null; try { v = JSON.parse(tree.d[id].j); } catch (e) {}
      if (v && id === 'week') { v.ticks = {}; for (const k in tree.ticks || {}) if (tree.ticks[k] === true) v.ticks[k] = true; v._at = tree.tv || v._at; }
      return {id, data:() => v};
    }).filter(d => d.data());
    return {
      set:(k, body) => {
        const p = {}; if (k === 'week') { const {ticks, ...rest} = body, t = {}; for (const i in ticks) if (ticks[i]) t[i] = true; p['d/week'] = {j:JSON.stringify(rest)}; p.ticks = Object.keys(t).length ? t : null; p.tv = body._at; } else p['d/' + k] = {j:JSON.stringify(body)};
        return send(p);
      },
      del:k => send({['d/' + k]:null}),
      tick:(id, on, v) => send({['ticks/' + id]:on ? true : null, tv:v}),
      listen(next, state) {
        const on = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m) return; if (e.type === 'put') put(m.path, m.data); else for (const k in m.data || {}) put(m.path + '/' + k, m.data[k]); state(true); next(docs()); };
        let again;
        const open = () => {
          clearTimeout(again); if (dead) return; if (es) es.close(); es = new EventSource(at + '.json');
          es.addEventListener('put', on); es.addEventListener('patch', on); es.addEventListener('cancel', () => state(false, 'denied'));
          es.onerror = async () => {
            if (dead) return; let why = ''; if (es.readyState === 2) { again = setTimeout(open, 8000); try { const x = await fetch(at + '/tv.json'); if (x.status === 401 || x.status === 403 || x.status === 404) why = 'denied'; } catch (e) {} }
            if (!dead) state(false, why);
          };
        };
        /* Όταν το κινητό κοιμάται, η σύνδεση κόβεται χωρίς να το πει. Στην επιστροφή ξανασυνδέομαι. */
        let slept = 0; const wake = () => { if (document.hidden) slept = Date.now(); else if (slept && Date.now() - slept > 15000) open(); };
        open(); addEventListener('online', open); document.addEventListener('visibilitychange', wake);
        return () => { dead = true; clearTimeout(again); removeEventListener('online', open); document.removeEventListener('visibilitychange', wake); es.close(); };
      }
    };
  }
  root.ROOMS = {room, okUrl, okCode, newCode, invite, readInvite};
})(window);
