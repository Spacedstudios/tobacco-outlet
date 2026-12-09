import { authorized, getSubscribers, json, STORE, unsubUrl } from './_lib/common.mjs';
import tpl from './_lib/email-template.cjs';
const RESEND = 'https://api.resend.com';
const post = async (path, body) => {
  const r = await fetch(RESEND + path, { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Email service error ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
};
export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (!(await authorized(req))) return json({ error: 'Please log in to the dashboard again.' }, 401);
  if (!process.env.RESEND_API_KEY || !process.env.FROM_EMAIL) return json({ error: 'Sending is not set up yet (missing RESEND_API_KEY or FROM_EMAIL).' }, 500);
  const body = await req.json().catch(() => ({}));
  const base = ((context && context.site && context.site.url) || process.env.URL || '').replace(/\/$/, '');
  // The email always uses the PUBLISHED files, so it matches the live website.
  const get = f => fetch(base + '/' + f, { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  // Specials come from settings.json; the email subject and intro from emails.json (its own dashboard page).
  const settings = Object.assign({}, await get('settings.json'), await get('emails.json'));
  const store = { ...STORE, site: base };
  const make = to => { const u = unsubUrl(base, to); const m = tpl.build(settings, store, { unsubscribeUrl: u });
    return { from: process.env.FROM_EMAIL, to: [to], subject: m.subject, html: m.html, text: m.text,
      headers: { 'List-Unsubscribe': `<${u}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }; };
  try {
    if (body.test_to) {
      const to = String(body.test_to).trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return json({ error: 'That test address does not look right.' }, 400);
      const m = make(to); m.subject = '[TEST] ' + m.subject;
      await post('/emails', m);
      return json({ sent: 1, test: true });
    }
    if (!body.all) return json({ error: 'Nothing to send.' }, 400);
    const subs = await getSubscribers(context);
    let sent = 0;
    for (let i = 0; i < subs.length; i += 100) {
      await post('/emails/batch', subs.slice(i, i + 100).map(s => make(s.email)));
      sent += Math.min(100, subs.length - i);
    }
    return json({ sent });
  } catch (e) { return json({ error: e.message }, 500); }
};
