'use client';

/**
 * **The language picker, and where the choice is kept** — story 4.1.6.1.
 *
 * ⚠️ **It is built on `LANGUAGES`**, never on a list written here: adding
 * `de.ts` to the game's list makes the button appear, without touching a line
 * of this file. That is what « modulable » means *(the user, on 2026-11-12)*.
 *
 * ⚠️ **And what requires it is a test ON THIS COMPONENT** —
 * `__tests__/language.test.tsx`, which renders the picker and confronts the
 * buttons with `LANGUAGES`. A test on `lib/` could structurally say nothing
 * about it: it never looks at the screen, so a list copied **here** went
 * through without a red *(review of 2026-11-12, finding 1)*.
 *
 * ⚠️ **Each button carries its code in the DOM** (`data-language`), and that
 * is what makes this test possible: reading it on the screen is the only way
 * not to ask the list again from the very function being judged — *« never
 * test code against itself »*.
 *
 * ⚠️ **The choice lives in the browser, and that is final for these screens.**
 * `/cards` and `/simulation` have no user — `needsNoAccount` lets them through
 * the proxy on purpose. The game itself will read the language **of the
 * account** once accounts exist, by calling the same reader.
 */
import { type Dictionary } from '@card/card-text';
import { useEffect, useState } from 'react';

import { keepLanguage, languageFromBrowser, languageKept, languagesOffered } from '@/lib/language';
import { Button } from '@/components/ui/button';

/**
 * The language of both screens, and the means to change it.
 *
 * ⚠️ **This hook decides nothing**: reading the browser, writing to it, and
 * saying which language a code names are three decisions, and all three live
 * in `lib/language.ts`, **which is measured** *(review of 2026-11-12, finding
 * 7)*. All that is left here is React state.
 *
 * ⚠️ **The browser is only read once the page is mounted.** The server
 * pre-renders `/cards` and has no `localStorage`: reading on the first render
 * would give two different pages and React would complain. So we start from
 * the first language, and pick the kept choice up right afterwards.
 */
export function useLanguage(): [Dictionary, (code: string) => void] {
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => setCode(languageFromBrowser()), []);

  const choose = (chosen: string): void => {
    setCode(chosen);
    keepLanguage(chosen);
  };

  return [languageKept(code), choose];
}

export function LanguagePicker({
  language,
  choose,
}: {
  readonly language: Dictionary;
  readonly choose: (code: string) => void;
}) {
  return (
    <span className="flex flex-wrap items-center gap-1" aria-label="the language cards are read in">
      {languagesOffered().map((offered) => (
        <Button
          key={offered.code}
          data-language={offered.code}
          size="sm"
          variant={offered.code === language.code ? 'default' : 'outline'}
          aria-pressed={offered.code === language.code}
          onClick={() => choose(offered.code)}
        >
          {offered.says}
        </Button>
      ))}
    </span>
  );
}
