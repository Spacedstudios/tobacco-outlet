import { authorized, getSubscribers, json } from './_lib/common.mjs';
export default async (req, context) => {
  if (!(await authorized(req))) return json({ error: 'Please log in to the dashboard again.' }, 401);
  try { return json({ subscribers: await getSubscribers(context) }); }
  catch (e) { return json({ error: e.message }, 500); }
};
