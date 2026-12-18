import React, { useEffect, useState } from 'react';

const columns = {
  views:'Impressions', searches:'Searches', clicks:'Click-outs', pending:'Pending',
  cancelled:'Cancelled', confirmed:'Confirmed', earnings:'Earnings', potential:'Potential',
};
type Metric = keyof typeof columns;
const metrics = Object.keys(columns) as Metric[];
type Row = {id:string; program:string} & Record<Metric,number|null>;
type Report = {from:string;to:string;currency:string;fetchedAt:string;rows:Row[]};

export function TravelpayoutsReport() {
  const [days,setDays] = useState(30);
  const [attempt,retry] = useState(0);
  const [report,setReport] = useState<Report>();
  const [error,setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setReport(undefined);
    setError('');
    async function load() {
      const token = localStorage.getItem('azraq_tours_session_token') || localStorage.getItem('azraq_auth_token');
      if (!token) return setError('Sign in with your administrator account.');
      const res = await fetch('/api/admin/travelpayouts?days='+days,{
        headers:{ Authorization:'Bearer '+token }, signal:controller.signal, cache:'no-store',
      });
      const body = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok) return setError(body.error || 'Could not retrieve the report.');
      if (!Array.isArray(body.rows)) throw new Error();
      setReport(body);
    }
    load().catch(() => {
      if (!controller.signal.aborted) setError('Could not load Travelpayouts. Please retry.');
    });
    return () => controller.abort();
  },[days,attempt]);

  const rows = report?.rows ?? [];
  const amount = new Intl.NumberFormat('en-US',{style:'currency',currency:report?.currency ?? 'USD'});
  const format = (key:Metric,n:number|null) => n === null ? '—' :
    key === 'earnings' || key === 'potential' ? amount.format(n) : n.toLocaleString('en-US');
  function total(key:Metric) {
    if (rows.some(row => row[key] === null)) return '—';
    return format(key,rows.reduce((sum,row) => sum+(row[key] ?? 0),0));
  }

  return <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 text-[#071a33] space-y-5">
    <div className="flex flex-wrap justify-between items-center gap-3">
      <div><h2 className="text-xl font-bold">Travelpayouts performance</h2>
        <p className="text-sm text-slate-600">All projects · Grouped by program</p></div>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Report period" className="bg-slate-50 rounded-xl px-3 min-h-11" value={days} onChange={e=>setDays(Number(e.target.value))}>
          {[7,30,90].map(n=><option key={n} value={n}>Last {n} days</option>)}
        </select>
        <button className="rounded-xl px-4 min-h-11 bg-[#006e71] text-white" onClick={()=>retry(v=>v+1)}>Refresh</button>
      </div>
    </div>
    {error ? <p role="alert" className="rounded-xl p-4 bg-amber-50 text-amber-950">{error}</p> :
      !report ? <p role="status">Loading partner statistics…</p> :
      <>
        <p className="text-sm text-slate-600">{report.from} – {report.to} · {report.currency} · Retrieved {new Date(report.fetchedAt).toLocaleString()} · Cached for 5 minutes</p>
        {!rows.length ? <p>No reported activity for this period.</p> : <>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {(['clicks','confirmed','earnings','potential'] as Metric[]).map(k=>
              <div key={k} className="bg-sky-50 rounded-2xl p-4"><dt className="text-sm text-slate-600">{columns[k]}</dt>
                <dd className="font-bold text-xl tabular-nums break-words">{total(k)}</dd></div>)}
          </dl>
          <div className="overflow-x-auto"><table className="text-sm w-full whitespace-nowrap text-right tabular-nums">
            <thead><tr><th className="text-left p-3">Program</th>{metrics.map(k=><th className="p-3" key={k}>{columns[k]}</th>)}</tr></thead>
            <tbody>{rows.map(row=><tr className="border-t border-slate-200" key={row.id}>
              <th scope="row" className="text-left p-3">{row.program}</th>
              {metrics.map(k=><td className="p-3" key={k}>{format(k,row[k])}</td>)}
            </tr>)}</tbody>
          </table></div>
          <p className="text-sm text-slate-600">Counts include partner actions such as bookings and paid clicks. A dash means the metric is unavailable. Potential earnings await confirmation.</p>
        </>}
      </>}
  </section>;
}
