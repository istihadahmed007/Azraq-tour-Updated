import type { RequestHandler } from 'express';
import { createHash } from 'node:crypto';

// https://support.travelpayouts.com/hc/en-us/articles/360019864079
const base = 'https://api.travelpayouts.com/statistics/v1/';
class ReportError extends Error {}

async function request(token: string, path: string, query?: object) {
  const response = await fetch(base + path, {
    method: query ? 'POST' : 'GET',
    headers: { 'X-Access-Token': token, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: query ? JSON.stringify(query) : undefined,
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    if ([401,403].includes(response.status)) throw new ReportError('Travelpayouts denied access. Check the server token and API permissions.');
    if (response.status === 429) throw new ReportError('Travelpayouts rate limit reached. Try again later.');
    throw new ReportError('Travelpayouts could not return this report. Try again later.');
  }
  return response.json();
}

const iso = (time: number) => new Date(time).toISOString().slice(0,10);
async function load(token: string, days: number, now: number) {
  const from = iso(now - (days-1)*86400000), to = iso(now);
  const schema = await request(token, 'get_fields_list?data_type=aggregated');
  const fields = new Set<string>(schema.fields.map((f: {name:string}) => f.name));
  // The provider documents both redirect_count and redirects_count.
  const choose = (...names: string[]) => names.find(name => fields.has(name));
  const currency = ['usd','eur'].find(c => fields.has('paid_profit_'+c+'_sum') && fields.has('processing_profit_'+c+'_sum'));
  if (!currency || !fields.has('campaign_id')) throw new ReportError('The account does not expose the required report fields.');
  const metrics = {
    views: choose('inits_count','impressions_count'),
    searches: choose('searches_count'),
    clicks: choose('redirects_count','redirect_count','clicks_count'),
    pending: choose('processing_actions_count'),
    cancelled: choose('cancelled_actions_count','canceled_actions_count'),
    confirmed: choose('paid_actions_count'),
    earnings: 'paid_profit_'+currency+'_sum',
    potential: 'processing_profit_'+currency+'_sum',
  };
  const name = choose('campaign_name','campaign_title');
  const group = name ? ['campaign_id',name] : ['campaign_id'];
  const limit = 10000;
  const data = await request(token,'execute_query',{
    fields: [...group,...Object.values(metrics).filter(Boolean)], group, offset:0, limit,
    filters: [{field:'date',op:'ge',value:from},{field:'date',op:'le',value:to}],
  });
  if (!Array.isArray(data.results) || data.results.length >= limit || data.error) throw new Error('Incomplete report');
  const rows = data.results.map((row: Record<string,unknown>) => {
    const id = String(row.campaign_id);
    if (!/^\d+$/.test(id)) throw new Error('Invalid program');
    const program = name && typeof row[name] === 'string' ? String(row[name]).slice(0,90) :
      id === '100' ? 'Aviasales' : 'Program '+id;
    const values = Object.fromEntries(Object.entries(metrics).map(([key,field]) => {
      const value = field && row[field];
      if (value == null || value === '') return [key,null];
      if (!['string','number'].includes(typeof value) || !Number.isFinite(Number(value))) throw new Error('Invalid figure');
      return [key,Number(value)];
    }));
    return { id, program, ...values };
  });
  return { from, to, currency:currency.toUpperCase(), rows, fetchedAt:new Date().toISOString() };
}

const cache = new Map<number,{key:string, expires:number, promise:ReturnType<typeof load>}>();
export const partnerReport: RequestHandler = async (req,res) => {
  res.set('Cache-Control','private, no-store');
  const token = process.env.TRAVELPAYOUTS_TOKEN?.trim();
  const days = Number(req.query.days ?? 30);
  if (![7,30,90].includes(days)) return res.status(400).json({error:'Choose 7, 30 or 90 days.'});
  if (!token) return res.status(503).json({error:'Set TRAVELPAYOUTS_TOKEN in the server environment and restart the app.'});
  const now = Date.now();
  const key = createHash('sha256').update(token).digest('hex') + iso(now);
  let entry = cache.get(days);
  if (!entry || entry.key !== key || entry.expires <= now) {
    entry = {key, expires:now+300000, promise:load(token,days,now)};
    cache.set(days,entry);
  }
  try {
    res.json(await entry.promise);
  } catch (error) {
    entry.expires = Math.min(entry.expires,Date.now()+30000);
    res.status(502).json({error:error instanceof ReportError ? error.message : 'Report unavailable. Check Travelpayouts and try again.'});
  }
};
