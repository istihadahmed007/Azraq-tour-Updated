import React, {useState} from 'react';
import {browserPopupRedirectResolver, signInWithPopup, inMemoryPersistence, initializeAuth, signOut} from 'firebase/auth';
import {initializeApp} from 'firebase/app';
import {auth,googleProvider} from '../lib/firebase';
import {useAuth} from '../context/AuthContext';

export function BrowserGoogle() {
  const [code,setCode] = useState('');
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  async function start() {
    setBusy(true);
    setMessage('');
    try {
      const isolated = initializeAuth(initializeApp(auth.app.options,'android-login'),{persistence:inMemoryPersistence});
      const {user} = await signInWithPopup(isolated,googleProvider,browserPopupRedirectResolver);
      try {
        const response = await fetch('/api/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({idToken:await user.getIdToken(),androidHandoff:true})});
        const data = await response.json();
        if (!response.ok || !data.code) throw new Error();
        setCode(data.code);
        setTimeout(()=>{setCode('');setMessage('Code expired. Sign in again.');},120000);
      } finally { await signOut(isolated); }
    } catch { setMessage('Could not complete Google sign-in. Allow pop-ups and try again, or use email in the app.'); }
    finally {setBusy(false);}
  }
  return <main className="min-h-screen bg-sky-50 grid place-items-center p-5">
    <section className="max-w-md w-full rounded-3xl shadow-lg bg-white p-7 space-y-5 text-slate-900">
      <img alt="Azraq Trips" src="/icons/icon-192.png" width="60" height="60" />
      <h1 className="text-2xl font-bold">Sign in to Azraq Trips for Android</h1>
      {code ? <>
        <p>Copy this code, switch back to the app and paste it within 2 minutes. Never share it with anyone.</p>
        <input aria-label="One-time code" className="w-full p-2 border rounded-lg font-mono text-sm" readOnly value={code} onFocus={e=>e.target.select()}/>
        <button className="bg-sky-800 text-white px-5 py-3 rounded-xl" onClick={async()=>{
          try {await navigator.clipboard.writeText(code);setMessage('Copied. Return to the Azraq Trips app.');}
          catch {setMessage('Select the code above and copy it manually.');}
        }}>Copy sign-in code</button>
      </> : <button disabled={busy} onClick={start} className="bg-sky-800 text-white px-5 py-3 rounded-xl">{busy?'Signing in…':'Continue with Google'}</button>}
      <p role="status">{message}</p>
    </section>
  </main>;
}

export function AndroidGoogle() {
  const {loginWithGoogleCredential}=useAuth();
  const [code,setCode]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  return <div className="space-y-2 text-sm">
    <a className="block text-center font-semibold border rounded-xl p-3" href="/android-login">Continue with Google ↗</a>
    <p>Use your browser to sign in. Return here and paste your own one-time code, or use email below.</p>
    <form className="flex gap-2" onSubmit={async e=>{
      e.preventDefault();
      if(busy)return;
      setBusy(true);
      const result=await loginWithGoogleCredential('android:'+code.trim());
      setCode('');setBusy(false);
      if(!result.success)setError(result.error||'Request a new code and try again.');
    }}>
      <input aria-label="Google sign-in code" placeholder="Paste Google sign-in code" value={code} onChange={e=>setCode(e.target.value)} type="password" autoComplete="off" className="min-w-0 flex-1 border rounded-lg p-2"/>
      <button disabled={busy||!code.trim()} className="rounded-lg p-3 bg-sky-800 text-white">Sign in</button>
    </form>
    {error && <p role="alert">{error}</p>}
  </div>;
}
