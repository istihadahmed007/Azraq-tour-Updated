import {it,expect,vi} from 'vitest';
import {issueAndroidCode,takeAndroidCode} from '../../server/androidCodes';
it('redeems a high entropy code only once for the original account',()=>{
  const code=issueAndroidCode('test@example.com');
  expect(code).toMatch(/^[0-9a-f]{32}$/);
  expect(takeAndroidCode(null)).toBeUndefined();
  expect(takeAndroidCode(code)).toBe('test@example.com');
  expect(takeAndroidCode(code)).toBeUndefined();
});
it('rejects expired sign-ins',()=>{
  vi.useFakeTimers();
  try {
    const code=issueAndroidCode('test@example.com');
    vi.advanceTimersByTime(120000);
    expect(takeAndroidCode(code)).toBeUndefined();
  } finally {vi.useRealTimers();}
});
