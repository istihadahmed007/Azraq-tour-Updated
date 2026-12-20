import {randomBytes} from 'node:crypto';

// Short-lived, single-use browser-to-app handoff. Never put codes in URLs.
const pending = new Map<string,{email:string,expires:number}>();
export function issueAndroidCode(email:string) {
  const now = Date.now();
  for (const [code,item] of pending) if (item.expires <= now) pending.delete(code);
  if (pending.size >= 2000) throw new Error('Too many pending sign-ins');
  const code = randomBytes(16).toString('hex');
  pending.set(code,{email,expires:now+120000});
  return code;
}
export function takeAndroidCode(code:unknown) {
  if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code)) return;
  const item = pending.get(code);
  pending.delete(code);
  if (item && item.expires > Date.now()) return item.email;
}
