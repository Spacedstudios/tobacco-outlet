/* Builds the "specials" email from the website settings. Used by the dashboard preview AND the sending function,
   so what the owner previews is exactly what subscribers get. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SpecialsEmail = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  function build(settings, store, opts) {
    opts = opts || {};
    const S = settings || {}, sp = S.specials || {}, gv = S.giveaway || {}, em = S.emails || {};
    const deals = (sp.deals || []).filter(d => d && d.name);
    const subject = em.subject || ("This week's specials at " + store.name);
    const intro = em.intro || "Here are this week's deals. Stop in, grab it, go!";
    const site = (store.site || '').replace(/\/$/, '');
    const unsub = opts.unsubscribeUrl || '#';
    const abs = p => /^https?:/.test(p || '') ? p : (site ? site + '/' + String(p || '').replace(/^\//, '') : p);
    const rows = deals.map(d => `
      <tr><td style="padding:12px 0;border-bottom:1px dashed #ddd;font:700 16px Arial,sans-serif;color:#16181b">${esc(d.name)}
        ${d.detail ? `<div style="font:400 14px Arial,sans-serif;color:#666;margin-top:2px">${esc(d.detail)}</div>` : ''}</td>
        <td align="right" style="padding:12px 0;border-bottom:1px dashed #ddd;font:700 22px Arial,sans-serif;color:${store.accent};white-space:nowrap">${esc(d.price)}</td></tr>`).join('');
    const showGv = gv.enabled !== false && gv.ribbon && (gv.prizes || []).length && opts.includeGiveaway !== false;
    const gvBlock = showGv ? `
      <tr><td style="padding:22px 28px;background:#1436a8;color:#fff;font:400 15px Arial,sans-serif">
        <div style="font:700 13px Arial,sans-serif;letter-spacing:.12em;color:#ffd400">GIVEAWAY</div>
        <div style="font:700 20px Arial,sans-serif;margin:4px 0 6px">${esc(gv.ribbon)}</div>
        ${esc(gv.lead || '')}<br><span style="color:#ffd400">Prizes: ${esc((gv.prizes || []).map(p => p.name).join(' · '))}</span></td></tr>` : '';
    const banner = sp.banner ? `<tr><td><img src="${esc(abs(sp.banner))}" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto"></td></tr>` : '';
    const html = `<!doctype html><html><body style="margin:0;background:#f2f2ef;padding:20px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="background:${store.dark};padding:18px 28px;border-bottom:4px solid ${store.accent}">
    <div style="font:700 24px Arial Black,Arial,sans-serif;color:#fff;letter-spacing:.02em">${esc(store.name.toUpperCase())}</div>
    <div style="font:700 11px Arial,sans-serif;letter-spacing:.18em;color:${store.light}">${esc(store.tagline || '')}</div></td></tr>
  ${banner}
  <tr><td style="padding:26px 28px 8px;font:400 16px/1.5 Arial,sans-serif;color:#333">
    <div style="font:700 26px Arial,sans-serif;color:#16181b;margin-bottom:8px">${esc(subject)}</div>${esc(intro)}</td></tr>
  <tr><td style="padding:4px 28px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows || '<tr><td style="font:400 15px Arial,sans-serif;color:#666">New deals coming soon. Stop in to see what is on sale.</td></tr>'}</table></td></tr>
  ${gvBlock}
  <tr><td align="center" style="padding:24px 28px">
    <a href="${esc(store.directions)}" style="display:inline-block;background:${store.accent};color:${store.btnInk || '#fff'};font:700 16px Arial,sans-serif;text-decoration:none;padding:14px 28px;border-radius:999px">Get directions</a>
    ${site ? `&nbsp; <a href="${esc(site)}" style="display:inline-block;color:${store.accent};font:700 16px Arial,sans-serif;text-decoration:none;padding:14px 10px">Visit our website</a>` : ''}</td></tr>
  <tr><td style="padding:16px 28px 22px;background:#f7f7f4;font:400 12px/1.5 Arial,sans-serif;color:#777">
    ${esc(store.name)} · ${esc(store.address)} · ${esc(store.phone)}<br>
    Prices plus tax, while supplies last. Age-restricted products: 21+ with valid ID.<br>
    You're getting this because you signed up on our website. <a href="${esc(unsub)}" style="color:#777">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`;
    const text = [subject, '', intro, '', ...deals.map(d => `- ${d.name}${d.detail ? ' (' + d.detail + ')' : ''}: ${d.price}`), '',
      `${store.name}, ${store.address}, ${store.phone}`, 'Age-restricted products: 21+ with valid ID.', `Unsubscribe: ${unsub}`].join('\n');
    return { subject, html, text };
  }
  return { build };
});
