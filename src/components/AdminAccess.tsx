import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function AdminAccess({ children }: { children: React.ReactNode }) {
  const { user, openAuthModal } = useAuth();
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{profile: typeof user, status: number}>();
  useEffect(() => {
    if (!user) {
      setResult(undefined);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let current = true;
    const verify = async () => {
      try {
        const token = localStorage.getItem('azraq_tours_session_token');
        if (!token) return setResult({ profile: user, status: 401 });
        const response = await fetch('/api/admin/access', {
          headers: { Authorization: 'Bearer ' + token },
          signal: controller.signal, cache: 'no-store',
        });
        if (current) setResult({ profile: user, status: response.status });
      } catch {
        if (current) setResult({ profile: user, status: 503 });
      } finally {
        clearTimeout(timer);
      }
    };
    void verify();
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [user, attempt]);
  const status = !user ? 401 : result?.profile === user ? result.status : 0;
  if (status === 204) return <>{children}</>;
  return <section className="mx-auto my-16 max-w-md rounded-3xl bg-white p-7 text-slate-900 shadow-lg">
    <h1 className="text-2xl font-bold">Admin dashboard</h1>
    <p role="status" className="my-4">{!status ? 'Checking access…' : status === 401 ?
      'Sign in with an administrator account to view requests and Travelpayouts reports.' :
      status === 403 ? 'Your account does not have admin access.' : 'We could not verify access. Please try again.'}</p>
    {status === 401 && <button className="min-h-11 rounded-xl bg-sky-800 px-5 text-white" onClick={() => openAuthModal('login', 'admin')}>Sign in</button>}
    {status !== 401 && status !== 403 && status !== 0 && <button className="min-h-11 px-4" onClick={() => { setResult(undefined); retry(n => n + 1); }}>Retry</button>}
    <a className="inline-flex min-h-11 items-center px-4 underline" href="/">Back to home</a>
  </section>;
}
