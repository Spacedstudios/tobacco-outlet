import { sign, unsubStore } from './_lib/common.mjs';
const page = (title, msg) => new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<body style="font:18px/1.5 Arial,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;padding:20px;text-align:center"><div><h1 style="font-size:26px">${title}</h1><p>${msg}</p></div></body>`,
  { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
export default async (req) => {
  const u = new URL(req.url);
  let email = '';
  try { email = Buffer.from(u.searchParams.get('e') || '', 'base64url').toString('utf8').toLowerCase(); } catch (e) {}
  if (!email || u.searchParams.get('s') !== sign(email)) return page('Link not valid', 'This unsubscribe link is not valid. Reply to the email and we will remove you by hand.');
  await unsubStore().set(email, new Date().toISOString());
  return page("You're unsubscribed", 'You will not get any more specials emails from us. Sorry to see you go!');
};
