/**
 * **How we reach the database** — story 4.2.
 */
import { describe, expect, it } from 'vitest';

import { KEY_VARIABLE, URL_VARIABLE, connectionIn } from './connection';

const WHOLE = {
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54421',
  SUPABASE_SERVICE_ROLE_KEY: 'a-key',
};

describe('the address and the key of the database', () => {
  it('are read from the environment it is handed', () => {
    expect(connectionIn(WHOLE)).toEqual({ url: 'http://127.0.0.1:54421', key: 'a-key' });
  });

  it('says which one is missing, by its name', () => {
    expect(() => connectionIn({ ...WHOLE, SUPABASE_SERVICE_ROLE_KEY: undefined })).toThrow(
      'the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again',
    );
    expect(() => connectionIn({ ...WHOLE, NEXT_PUBLIC_SUPABASE_URL: undefined })).toThrow(
      'the database needs NEXT_PUBLIC_SUPABASE_URL: set it and try again',
    );
  });

  it('names both when both are missing, rather than one at a time', () => {
    expect(() => connectionIn({})).toThrow(
      'the database needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY: set them and try again',
    );
  });

  it('treats an empty value as missing, which is what an unset line in a file gives', () => {
    expect(() => connectionIn({ ...WHOLE, SUPABASE_SERVICE_ROLE_KEY: '' })).toThrow('needs SUPABASE_SERVICE_ROLE_KEY');
  });

  it('never names the key with the prefix Next.js ships to the browser', () => {
    // ⚠️ **The rule that counts here.** Next.js embeds in what it sends to the
    // browser EVERY variable whose name begins with `NEXT_PUBLIC_`. A service
    // key carrying that prefix would be published, and it gets past RLS.
    expect(KEY_VARIABLE.startsWith('NEXT_PUBLIC_')).toBe(false);
    expect(KEY_VARIABLE).toBe('SUPABASE_SERVICE_ROLE_KEY');
    // The address, for its part, is public, and it is the one the application
    // already uses: two names for the same thing would contradict each other
    // one day.
    expect(URL_VARIABLE).toBe('NEXT_PUBLIC_SUPABASE_URL');
  });
});
