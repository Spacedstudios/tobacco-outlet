// Shared helpers for the dashboard's email functions (Netlify Functions).
// Environment variables to set in Netlify (Site settings → Environment variables):
//   GITHUB_REPO        owner/repo of this site, e.g. spacedstudios/stop-n-go-market (dashboard logins are checked against it)
//   NETLIFY_API_TOKEN  a Netlify personal access token (reads the sign-up form submissions)
//   RESEND_API_KEY     API key from resend.com (sends the emails)
//   FROM_EMAIL         e.g. "Loudon Stop N Go Market <specials@yourdomain.com>" (domain verified in Resend)
//   UNSUB_SECRET       any long random text (signs unsubscribe links)
import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';
export const STORE = {"name": "Tobacco Outlet", "address": "916 Mulberry St, Loudon, TN 37774", "phone": "(865) 657-3697", "accent": "#f05a28", "btnInk": "#ffffff", "dark": "#17331f", "light": "#f6b93b", "tagline": "LOUDON, TN \u00b7 21+", "directions": "https://www.google.com/maps/dir/?api=1&destination=916+Mulberry+St+Loudon+TN+37774"};
export const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

// Only people who can publish this site's dashboard (push access to the GitHub repo) may list or email subscribers.
export async function authorized(req) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!t || !process.env.GITHUB_REPO) return false;
  const r = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}`, { headers: { Authorization: `token ${t}`, 'User-Agent': 'store-dashboard', Accept: 'application/vnd.github+json' } });
  if (!r.ok) return false;
  const j = await r.json();
  return !!(j.permissions && (j.permissions.push || j.permissions.admin));
}

export const unsubStore = () => getStore('unsubscribes');
export const sign = email => crypto.createHmac('sha256', process.env.UNSUB_SECRET || 'change-me').update(email.toLowerCase()).digest('base64url').slice(0, 32);
export const unsubUrl = (base, email) => `${base}/.netlify/functions/unsubscribe?e=${Buffer.from(email.toLowerCase()).toString('base64url')}&s=${sign(email)}`;

// Everyone who signed up on the website form "specials-signup", newest info per email, minus unsubscribes.
export async function getSubscribers(context) {
  const site = (context && context.site && context.site.id) || process.env.SITE_ID;
  const tok = process.env.NETLIFY_API_TOKEN;
  if (!site || !tok) throw new Error('Email list is not set up yet (missing NETLIFY_API_TOKEN).');
  const all = [];
  for (let page = 1; page <= 50; page++) {
    const r = await fetch(`https://api.netlify.com/api/v1/sites/${site}/submissions?per_page=100&page=${page}`, { headers: { Authorization: `Bearer ${tok}` } });
    if (!r.ok) throw new Error(`Could not read sign-ups (${r.status}).`);
    const batch = await r.json();
    all.push(...batch);
    if (batch.length < 100) break;
  }
  const byEmail = new Map();
  for (const s of all) {
    if (s.form_name !== 'specials-signup') continue;
    const d = s.data || {};
    const email = String(d.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || d.age_21_plus !== 'yes') continue;
    const prev = byEmail.get(email);
    if (!prev || s.created_at < prev.date) byEmail.set(email, { email, name: String(d.first_name || '').slice(0, 60), date: s.created_at });
  }
  const unsub = unsubStore(), out = [];
  for (const sub of byEmail.values()) if (!(await unsub.get(sub.email))) out.push(sub);
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}
