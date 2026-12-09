/* Dashboard section "Subscribers & emails": subscriber list + live email preview + send buttons.
   Live: talks to the site's Netlify functions (subscribers, send-specials). Demo: window.DEMO_SUBS sample list. */
(function () {
  const STORE = window.STORE, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const DEMO = Array.isArray(window.DEMO_SUBS);
  const token = () => { try { return (JSON.parse(localStorage.getItem('decap-cms-user') || '{}') || {}).token || ''; } catch (e) { return ''; } };
  const api = (path, opts) => fetch('/.netlify/functions/' + path, Object.assign({}, opts, { headers: Object.assign({ 'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json' }, (opts || {}).headers) }))
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || ('Error ' + r.status)); return j; });
  const css = `
  .sw-box{font-family:Archivo,system-ui,sans-serif;color:#16181b;padding:6px 2px}
  .sw-top{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin-bottom:12px}
  .sw-n{font:400 44px/1 Anton,Impact,sans-serif}.sw-n small{display:block;font:700 12px Archivo,sans-serif;letter-spacing:.12em;color:#666}
  .sw-top input{flex:1 1 180px;min-height:40px;border:2px solid #ddd;border-radius:999px;padding:0 16px;font:600 14px Archivo,sans-serif}
  .sw-b{min-height:40px;border:0;border-radius:999px;padding:0 16px;font:800 14px Archivo,sans-serif;cursor:pointer;background:#eee;color:#16181b}
  .sw-b.p{background:var(--sec,#1f9d55);color:var(--sec-ink,#fff)}.sw-b.warn{background:#b3261e;color:#fff}.sw-b:disabled{opacity:.5;cursor:default}
  .sw-list{max-height:250px;overflow:auto;border:1px solid #e5e5e0;border-radius:12px}
  .sw-list table{width:100%;border-collapse:collapse;font-size:14px}.sw-list th,.sw-list td{text-align:left;padding:9px 12px;border-bottom:1px solid #eee}
  .sw-list th{position:sticky;top:0;background:#f7f7f4;font-size:12px;letter-spacing:.06em;color:#666}
  .sw-h{font:800 13px Archivo,sans-serif;letter-spacing:.1em;color:#666;margin:20px 0 8px}
  .sw-prev{width:100%;height:520px;border:1px solid #e5e5e0;border-radius:12px;background:#f2f2ef}
  .sw-send{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}.sw-send input{min-height:40px;border:2px solid #ddd;border-radius:999px;padding:0 14px;font:600 14px Archivo,sans-serif;flex:0 1 240px}
  .sw-msg{font:700 14px Archivo,sans-serif;min-height:1.3em;margin-top:10px}.sw-msg.err{color:#b3261e}.sw-msg.ok{color:#1f7a45}
  .sw-note{font-size:13px;color:#666;margin-top:6px}.sw-demo{display:inline-block;font:800 11px Archivo,sans-serif;letter-spacing:.1em;background:#fff3cd;color:#7a5a00;padding:4px 8px;border-radius:6px}`;
  function mount(el, getData) {
    if (!document.getElementById('sw-css')) { const st = document.createElement('style'); st.id = 'sw-css'; st.textContent = css; document.head.appendChild(st); }
    el.innerHTML = `<div class="sw-box">
      <div class="sw-top"><div class="sw-n"><span data-n>…</span><small>SUBSCRIBERS</small></div>
        <input type="search" placeholder="Search names or emails" aria-label="Search subscribers" data-q>
        <button type="button" class="sw-b" data-copy>Copy all emails</button>${DEMO ? '<span class="sw-demo">SAMPLE LIST (DEMO)</span>' : ''}</div>
      <div class="sw-list" data-list><p style="padding:12px;margin:0;color:#666">Loading subscribers…</p></div>
      <div class="sw-h">EMAIL PREVIEW: THIS WEEK'S SPECIALS</div>
      <iframe class="sw-prev" title="Email preview" data-prev sandbox="allow-same-origin"></iframe>
      <p class="sw-note">The deals, banner and giveaway come from the website page; the subject and intro from this page. Publish your changes first, then send.</p>
      <div class="sw-send"><input type="email" placeholder="Your email for a test" aria-label="Test email address" data-test>
        <button type="button" class="sw-b" data-sendtest>Send me a test</button>
        <button type="button" class="sw-b p" data-sendall>Send to all subscribers</button></div>
      <div class="sw-msg" role="status" aria-live="polite" data-msg></div></div>`;
    const $ = s => el.querySelector(s), msg = (t, c) => { const m = $('[data-msg]'); m.textContent = t; m.className = 'sw-msg ' + (c || ''); };
    let subs = [], confirmArm = 0;
    const renderList = () => {
      const q = $('[data-q]').value.trim().toLowerCase(), rows = subs.filter(s => !q || (s.email + ' ' + (s.name || '')).toLowerCase().includes(q));
      $('[data-n]').textContent = subs.length;
      $('[data-sendall]').textContent = 'Send to all ' + subs.length + ' subscriber' + (subs.length === 1 ? '' : 's');
      $('[data-list]').innerHTML = subs.length ? `<table><thead><tr><th>Name</th><th>Email</th><th>Signed up</th></tr></thead><tbody>${rows.map(s =>
        `<tr><td>${esc(s.name || '—')}</td><td>${esc(s.email)}</td><td style="white-space:nowrap">${esc(s.date ? new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '')}</td></tr>`).join('')}</tbody></table>`
        : '<p style="padding:12px;margin:0;color:#666">No subscribers yet. They appear here as people sign up on the website.</p>';
    };
    const load = () => (DEMO ? Promise.resolve({ subscribers: window.DEMO_SUBS }) : api('subscribers'))
      .then(j => { subs = j.subscribers || []; renderList(); })
      .catch(e => { $('[data-list]').innerHTML = '<p style="padding:12px;margin:0;color:#b3261e">Could not load subscribers: ' + esc(e.message) + '</p>'; });
    let last = '';
    const preview = () => { const d = getData(); const k = JSON.stringify(d); if (k === last) return; last = k;
      const r = window.SpecialsEmail.build(d, STORE); $('[data-prev]').srcdoc = r.html.replace(/src="(?!https?:)([^"]+)"/g, (m, p) => 'src="' + new URL('../' + p, location.href).href + '"'); };
    $('[data-q]').addEventListener('input', renderList);
    $('[data-copy]').addEventListener('click', () => { const t = subs.map(s => s.email).join(', ');
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => msg('Copied ' + subs.length + ' email addresses.', 'ok')).catch(() => msg('Could not copy here. Select the list and copy it by hand.', 'err')); });
    $('[data-sendtest]').addEventListener('click', () => { const to = $('[data-test]').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return msg('Enter your email address for the test.', 'err');
      if (DEMO) return msg('Demo: in the live dashboard this sends the test email to ' + to + '.', '');
      msg('Sending test…'); api('send-specials', { method: 'POST', body: JSON.stringify({ test_to: to }) }).then(j => msg('Test sent to ' + to + '. Check your inbox.', 'ok')).catch(e => msg('Not sent: ' + e.message, 'err')); });
    $('[data-sendall]').addEventListener('click', () => { const b = $('[data-sendall]');
      if (!subs.length) return msg('There are no subscribers to send to yet.', 'err');
      if (!confirmArm) { confirmArm = 1; b.classList.add('warn'); b.textContent = 'Yes, send to ' + subs.length + ' now'; msg('Tap again to confirm. This cannot be undone.', 'err');
        setTimeout(() => { confirmArm = 0; b.classList.remove('warn'); renderList(); }, 6000); return; }
      confirmArm = 0; b.classList.remove('warn');
      if (DEMO) { renderList(); return msg('Demo: in the live dashboard this emails this week\'s specials to all ' + subs.length + ' subscribers.', ''); }
      b.disabled = true; msg('Sending to ' + subs.length + ' subscribers…');
      api('send-specials', { method: 'POST', body: JSON.stringify({ all: true }) }).then(j => msg('Sent to ' + (j.sent || 0) + ' subscribers.', 'ok')).catch(e => msg('Not sent: ' + e.message, 'err')).finally(() => { b.disabled = false; renderList(); }); });
    load(); preview();
    return preview;
  }
  // Specials, giveaway and banner come from the website settings (settings.json); this entry adds the email subject and intro.
  let SITE = null, siteAt = 0;
  const siteSettings = () => {
    try { const f = (window.repoFiles || {})['settings.json']; if (f && f.content) return JSON.parse(f.content); } catch (x) {}
    if (Date.now() - siteAt > 10000) { siteAt = Date.now(); fetch('../settings.json', { cache: 'no-store' }).then(r => r.json()).then(j => { SITE = j; }).catch(() => {}); }
    return SITE || {};
  };
  const Control = window.createClass({
    getData() { const e = this.props.entry; let mine = {}; try { mine = e.get('data').toJS(); } catch (x) {}
      return Object.assign({}, siteSettings(), mine); },
    componentDidMount() { this.refresh = mount(this.el, () => this.getData()); this.iv = setInterval(() => this.refresh(), 1500); },
    componentWillUnmount() { clearInterval(this.iv); },
    componentDidUpdate() { this.refresh && this.refresh(); },
    shouldComponentUpdate() { return true; },
    render() { return window.h('div', { ref: el => { this.el = el; }, className: this.props.classNameWrapper }); }
  });
  window.CMS.registerWidget('subscribers', Control);
})();
