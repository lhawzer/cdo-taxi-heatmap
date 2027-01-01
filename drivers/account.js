// Sign-up, trial, subscription and owner screens. Opens the map only when the server says the driver has access.
(() => {
  const $ = id => document.getElementById(id);
  const SCREENS = ['wait', 'auth', 'details', 'acct', 'owner'];
  const WORDS = {
    BAD_PHONE: 'Enter a Philippine mobile number, such as 0917 123 4567.', BAD_NAME: 'Enter your name.',
    PHONE_USED: 'This mobile number already had a free trial. Sign in to that account, or message the owner.',
    BAD_CODE: 'This invite code was not found. Check it, or leave it empty.', BAD_REF: 'The reference number must have 13 digits. Check your GCash receipt.', REF_USED: 'This reference number was already used.',
    ALREADY_WAITING: 'You already have a payment waiting to be checked.', NOT_OWNER: 'Only the owner can do this.',
    PHONE_EXISTS: 'This mobile number already has an account. Sign in instead, or message the owner if it is not yours.', BAD_PASSWORD: 'Choose a password with at least 8 characters that is harder to guess.',
    'Invalid login credentials': 'Wrong mobile number or password. If you forgot it, tap “Forgot password?” below.',
    'rate limit': 'Too many tries. Wait a few minutes and try again.', 'different from the old': 'Choose a password you have not used here.',
    'Password should': 'Choose a longer password that is harder to guess.', 'fetch': 'No connection. Check your signal and try again.', 'Failed to send a request': 'No connection. Check your signal and try again.',
  };
  const explain = e => { const m = String(e && e.message || e), k = Object.keys(WORDS).find(k => m.includes(k)); if (!k) console.error(e); return k ? WORDS[k] : 'Something went wrong. Please try again.'; };
  const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
  const date = t => new Date(t).toLocaleString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const pretty = p => p.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3');
  let acct = null, mapOn = false, started = false, gen = 0;

  function screen(name) { for (const s of SCREENS) $('g-' + s).hidden = s !== name; $('gate').hidden = name === 'map'; $('app').hidden = name !== 'map'; mapOn = name === 'map'; if (!mapOn) { $('remind').hidden = true; if ($('alert').open) $('alert').close(); } scrollTo({ top: 0 }); }
  const ms = t => t ? Date.parse(t) : 0;
  const ends = d => Math.max(ms(d.trial_ends), ms(d.paid_until));
  // what the driver has now, in the server's time
  function status(a) {
    const d = a.driver, now = ms(a.now), left = ends(d) - now, days = Math.ceil(left / 864e5), paid = ms(d.paid_until) > now, n = days + (days === 1 ? ' day' : ' days') + ' left';
    if (a.admin) return { title: 'Owner account', text: 'Your access never ends.', tab: 'My account' };
    if (left > 0) return { title: !paid ? 'Free trial' : a.payments.some(p => p.status === 'approved') ? 'Subscribed' : 'Free days', soon: left <= (paid ? 3 : 1) * 864e5 && !a.admin && !a.payments.some(p => p.status === 'pending'), day: days, text: n + '. Ends ' + date(ends(d)) + '.', tab: days <= 3 ? (paid ? 'Renew: ' : 'Trial: ') + n : 'My account' };
    if (a.access) return { title: 'Payment being checked', text: 'You can use the map until ' + date(d.grace_until) + ' while the owner checks your payment.', tab: 'Payment being checked' };
    return { title: d.paid_until ? 'Your subscription has ended' : 'Your free trial has ended', text: a.payments.some(p => p.status === 'pending') ? 'Your payment is waiting to be checked. The map opens when the owner approves it.' : 'Subscribe to open the map again.', tab: 'My account' };
  }
  function drawAccount() {
    const s = status(acct), set = acct.settings, waiting = acct.payments.some(p => p.status === 'pending');
    $('a-title').textContent = s.title; $('a-text').textContent = s.text; $('acct').textContent = s.tab;
    $('a-map').hidden = !acct.access; $('a-owner').hidden = !acct.admin; $('a-owner').textContent = 'Owner page' + (acct.todo ? ': ' + acct.todo + ' waiting' : '');
    $('f-pay').hidden = waiting || acct.admin || !set.gcash_number; $('p-closed').hidden = waiting || acct.admin || !!set.gcash_number;
    $('p-amt').textContent = '₱' + set.price; $('p-num').textContent = pretty(set.gcash_number); $('p-name').textContent = set.gcash_name;
    const inv = acct.invites; $('a-inv').hidden = acct.admin || !set.invite_days;
    $('i-text').textContent = 'You both get ' + set.invite_days + ' free days when their first payment is approved.'; $('i-code').textContent = acct.driver.code;
    $('i-count').textContent = inv.joined ? inv.joined + ' joined, ' + inv.paid + ' paid.' : 'Nobody has joined with your code yet.';
    drawReminder(s);
    $('a-hist').hidden = !acct.payments.length;
    $('a-pays').replaceChildren(...acct.payments.map(p => { const li = el('li'); li.append(el('span', '₱' + p.amount + ', ' + date(p.sent_at) + ', ref ' + p.ref), el('b', { pending: 'Being checked', approved: 'Approved', rejected: 'Not found' }[p.status])); return li; }));
  }
  // shown above the map in the last day of a trial or the last 3 days of a subscription; Later hides it until the next day
  const later = (v) => { try { if (v) localStorage.setItem('cdo-remind', v); return localStorage.getItem('cdo-remind'); } catch (e) { return ''; } };
  function drawReminder(s = status(acct)) {
    const key = acct.driver.code + ' ' + ends(acct.driver) + ' ' + s.day; $('remind').hidden = !mapOn || !s.soon || later() === key;
    $('r-text').textContent = (s.title === 'Free trial' ? 'Your free trial ends ' : 'Your access ends ') + date(ends(acct.driver)) + '. Pay ₱' + acct.settings.price + ' for 30 more days. You keep the time you have left.';
    $('r-no').onclick = () => { later(key); $('remind').hidden = true; };
  }
  const showAccount = () => { drawAccount(); screen('acct'); };

  // The demand model comes from the server only for drivers with access; the map script runs after it.
  async function openMap() {
    if (!started) {
      screen('wait'); const code = await api.model(); if (!code) throw Error('The model is not uploaded');
      screen('map');
      const run = (text, src) => new Promise((yes, no) => { const s = el('script'); if (src) { s.src = src; s.onload = yes; s.onerror = () => no(Error('fetch')); } else s.textContent = text; document.body.append(s); if (!src) yes(); });
      if (!self.Z_LOADED) { await run(code + '\nself.Z_LOADED=1;'); }
      await run(window.TAXI_APP, window.TAXI_APP ? '' : 'app.js'); started = true;
    } else screen('map');
    drawAccount();
  }
  async function route(toMap = true) {
    const g = ++gen;
    if (!await api.signedIn()) return screen('auth');
    const a = await api.account(); if (g !== gen) return; acct = a;
    if (!a) { await api.signOut(); return screen('auth'); }
    if (!a.driver) return screen('details');
    known(1);
    if (a.access && toMap) return openMap();
    showAccount();
  }
  const fail = e => { screen('wait'); $('g-wait').textContent = explain(e) + ' '; const b = el('button', 'Try again'); b.onclick = boot; $('g-wait').append(b); };
  const boot = () => { $('g-wait').textContent = 'Loading…'; screen('wait'); return route().catch(fail); };

  // shared reports, in the shape the map script expects
  const cache = new Map(); let since = null, tell = null, polling = false;
  async function poll() {
    if (!tell || polling || document.hidden || !mapOn && since) return; polling = true;
    try { const r = await api.reports(since); since = r.now; for (const d of r.docs) cache.set(d.id, d.data); tell({ metadata: { fromCache: false }, docs: [...cache].map(([id, v]) => ({ id, data: () => v })) }); }
    catch (e) { if (String(e.message).includes('NO_ACCESS')) check(); }
    polling = false;
  }
  window.taxi = {
    user: { id: async () => 'me' },
    db: { collection: () => ({ onSnapshot(fn) { tell = fn; poll(); } }), doc: () => ({ onSnapshot() {}, async set(v) { await api.saveReport(v); cache.set('me', v); } }) },
  };
  setInterval(poll, 3e4);
  // close the map when the time runs out, and open it when a payment is approved
  async function check() {
    if (document.hidden || !acct || !acct.driver || $('gate').hidden === false && $('g-acct').hidden) return;
    try { const a = await api.account(); if (!a) return boot(); const had = acct.access; acct = a; if (mapOn && !a.access) showAccount(); else if (!mapOn && !had && a.access) await openMap(); else drawAccount(); } catch (e) { /* no signal: try again later */ }
  }
  window.taxiCheck = check;
  setInterval(check, 3e5); document.addEventListener('visibilitychange', () => { check(); poll(); });

  function form(id, run) {
    const f = $(id), say = f.querySelector('.say');
    f.onsubmit = async ev => { ev.preventDefault(); const b = f.querySelector('button:not([type])'); if (b.disabled) return; b.disabled = true; say.textContent = ''; say.classList.remove('ok');
      try { const m = await run(Object.fromEntries(new FormData(f)), f); if (m) { say.textContent = m; say.classList.add('ok'); } } catch (e) { say.textContent = explain(e); }
      b.disabled = false; };
  }
  form('f-up', async (v, f) => {
    if (v.name.trim().length < 2) throw Error('BAD_NAME');
    await api.signUp(v.phone, v.password);
    const d = $('f-det'); d.elements.name.value = v.name; d.elements.invite.value = v.invite;
    try { await api.startTrial(v.name, v.invite); } catch (e) { screen('details'); d.querySelector('.say').textContent = explain(e); return; }
    f.reset(); await route();
  });
  form('f-det', async v => { await api.startTrial(v.name, v.invite); await route(); });
  form('f-in', async (v, f) => { await api.signIn(v.phone, v.password); f.reset(); await route(); });
  form('f-forgot', async (v, f) => { await api.askReset(v.phone); f.reset(); f.querySelector('.say').textContent = ''; side('asked'); });
  form('f-pay', async (v, f) => { acct = await api.pay(v.ref); f.reset(); showAccount(); });
  form('f-pw', async (v, f) => { await api.changePassword(v.password); f.reset(); return 'New password saved.'; });
  form('f-set', async v => { await api.ownerSettings(v.gname, v.gnum, +v.gdays); return 'Saved. Drivers now see these details.'; });
  const side = to => { $('f-up').hidden = to !== 'up'; $('f-in').hidden = to !== 'in'; $('f-forgot').hidden = to !== 'forgot'; $('asked').hidden = to !== 'asked'; };
  $('go-forgot').onclick = () => { $('f-forgot').elements.phone.value = $('f-in').elements.phone.value; side('forgot'); };
  for (const b of document.querySelectorAll('[data-to]')) b.onclick = () => side(b.dataset.to);
  // a phone that has used an account opens on Sign in, not on the sign-up form
  var known = v => { try { if (v) localStorage.setItem('cdo-known', '1'); return localStorage.getItem('cdo-known'); } catch (e) { return ''; } };
  if (known()) side('in');
  for (const b of document.querySelectorAll('[data-out]')) b.onclick = async () => { await api.signOut().catch(() => {}); location.reload(); };
  $('acct').onclick = () => { showAccount(); check(); };
  $('a-map').onclick = () => openMap().catch(fail);
  const copier = (id, text) => { const b = $(id), t = b.textContent; b.onclick = async () => { try { await navigator.clipboard.writeText(text()); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Copy did not work'; } setTimeout(() => { b.textContent = t; }, 2000); }; };
  copier('p-copy', () => acct.settings.gcash_number);
  copier('i-copy', () => 'Try the CDO taxi heatmap free for ' + acct.settings.trial_days + ' days. Use my invite code ' + acct.driver.code + ' and we both get ' + acct.settings.invite_days + ' free days after your first payment: ' + location.href.split('#')[0] + '#invite-' + acct.driver.code);
  $('r-pay').onclick = () => { showAccount(); $('f-pay').scrollIntoView(); };
  const code = /^#invite-([0-9a-zA-Z]{1,12})$/.exec(location.hash); if (code) for (const f of ['f-up', 'f-det']) $(f).elements.invite.value = code[1].toUpperCase();

  async function owner() {
    const d = await api.ownerList(), now = ms(d.now), on = d.drivers.filter(x => x.paid && ms(x.paid_until) > now).length;
    $('o-sum').textContent = d.drivers.length + (d.drivers.length === 1 ? ' driver, ' : ' drivers, ') + on + ' subscribed. ₱' + d.month_total + ' approved this month.';
    const act = (b, run) => { b.onclick = async () => { b.disabled = true; $('o-say').textContent = ''; try { await run(); await owner(); } catch (e) { $('o-say').textContent = explain(e); b.disabled = false; } }; };
    // a second tap is needed for anything that takes access away
    const twice = (b, run) => { const t = b.textContent; b.onclick = () => { b.textContent = 'Tap again: ' + t.toLowerCase(); act(b, run); setTimeout(() => { if (b.isConnected && !b.disabled) { b.textContent = t; twice(b, run); } }, 5000); }; };
    const pay = p => { const c = el('div', '', 'card'), a = el('div', '', 'acts'); c.append(el('b', p.name + ', ₱' + p.amount), el('p', 'Ref ' + p.ref), el('p', pretty(p.phone) + ', sent ' + date(p.sent_at) + (p.status === 'pending' ? '' : ', ' + p.status), 's'), a);
      if (p.status !== 'approved') { const y = el('button', 'Approve', p.status === 'pending' ? 'main' : ''); act(y, () => api.ownerDecide(p.id, true)); a.append(y); }
      if (p.status !== 'rejected') { const n = el('button', p.status === 'pending' ? 'Reject' : 'Undo approval'); twice(n, () => api.ownerDecide(p.id, false)); a.append(n); } return c; };
    const list = (u, L, none) => $(u).replaceChildren(...(L.length ? L : [el('p', none, 's')]));
    const asked = d.drivers.filter(x => x.reset_asked); $('o-ask').hidden = !asked.length;
    $('o-asks').replaceChildren(...asked.map(x => { const c = el('div', '', 'card'), a = el('div', '', 'acts'), tel = el('a', 'Call ' + pretty(x.phone), 'b'), b = el('button', 'Make temporary password', 'main'), n = el('button', 'Not needed'), out = el('p'); tel.href = 'tel:' + x.phone;
      b.onclick = async () => { b.disabled = true; try { out.textContent = 'Temporary password: ' + await api.ownerReset(x.id) + '. It shows only now, so call the driver before you leave this page.'; n.hidden = true; } catch (e) { out.textContent = explain(e); b.disabled = false; } };
      act(n, () => api.ownerClearReset(x.id)); a.append(b, tel, n); c.append(el('b', x.name), el('p', 'Asked ' + date(x.reset_asked), 's'), a, out); return c; }));
    list('o-pend', d.payments.filter(p => p.status === 'pending').map(pay), 'No payments waiting.');
    list('o-done', d.payments.filter(p => p.status !== 'pending').map(pay), 'None yet.');
    list('o-drv', d.drivers.map(x => { const c = el('div', '', 'card'), e = ends(x), b = el('button', 'Reset password'), a = el('div', '', 'acts'), out = el('p');
      c.append(el('b', x.name), el('p', pretty(x.phone) + '. ' + (x.phone === acct.driver.phone ? 'Owner, access never ends' : (e > now ? (ms(x.paid_until) > now ? (x.paid ? 'Subscribed until ' : 'Free days until ') : 'Free trial until ') : 'Ended ') + date(e)) + (x.host ? '. Invited by ' + x.host : ''), 's'), a, out); a.append(b);
      const reset = () => { b.textContent = 'Tap again to reset'; b.onclick = async () => { b.disabled = true; try { out.textContent = 'Temporary password: ' + await api.ownerReset(x.id) + '. Call the driver on the number above to give it.'; } catch (er) { out.textContent = explain(er); } }; }; b.onclick = reset; return c; }), 'No drivers yet.');
    if (!$('f-set').contains(document.activeElement)) { $('f-set').elements.gname.value = d.settings.gcash_name; $('f-set').elements.gnum.value = d.settings.gcash_number; $('f-set').elements.gdays.value = d.settings.invite_days; }
  }
  // Spaces in the numbers keep spreadsheets from dropping the first 0 or rounding the reference. A leading quote stops a name from running as a formula.
  const csv = rows => '\ufeff' + rows.map(r => r.map(v => { v = String(v ?? ''); return '"' + (/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""') + '"'; }).join(',')).join('\r\n');
  $('o-csv').onclick = async () => {
    const b = $('o-csv'), say = $('o-csvmsg'); b.disabled = true; say.textContent = '';
    try {
      const L = await api.ownerExport(), day = new Date(Date.now() + 288e5).toISOString().slice(0, 10);
      const when = t => t ? new Date(Date.parse(t) + 288e5).toISOString().slice(0, 16).replace('T', ' ') : '';
      if (!L.length) say.textContent = 'No payments yet.';
      else if (api.preview) say.textContent = 'The download works in the real app only.';
      else {
        const a = el('a'); a.href = URL.createObjectURL(new Blob([csv([['Driver', 'Mobile number', 'Sent', 'Checked', 'Amount (PHP)', 'GCash reference', 'Status', 'Access ends'],
          ...L.map(p => [p.name, pretty(p.phone), when(p.sent_at), when(p.decided_at), p.amount, p.ref.replace(/^(\d{4})(\d{3})(\d{6})$/, '$1 $2 $3'), p.status, when(p.ends)])])], { type: 'text/csv' }));
        a.download = 'cdo-taxi-payments-' + day + '.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
        say.textContent = 'Saved ' + L.length + (L.length === 1 ? ' payment' : ' payments') + '. Look in your phone’s Downloads.';
      }
    } catch (e) { say.textContent = explain(e); }
    b.disabled = false;
  };
  const openOwner = () => { screen('owner'); $('o-say').textContent = ''; owner().catch(e => { $('o-say').textContent = explain(e); }); };
  $('a-owner').onclick = $('o-new').onclick = openOwner; $('o-back').onclick = () => route(false).catch(fail);
  // let drivers check what they typed on a small keyboard
  for (const i of document.querySelectorAll('#gate input[type=password]')) { const w = el('span', '', 'pw'), b = el('button', 'Show'); b.type = 'button'; i.replaceWith(w); w.append(i, b); b.onclick = ev => { ev.preventDefault(); const on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Hide' : 'Show'; }; }
  // Android Chrome offers this when the app can be added to the Home screen
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); $('a-inst').hidden = false; $('a-inst').onclick = () => { e.prompt(); $('a-inst').hidden = true; }; });
  boot();
})();
