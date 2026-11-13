'use client';

/**
 * **Le sélecteur de langue, et là où le choix est gardé** — story 4.1.6.1.
 *
 * ⚠️ **Il se construit sur `LANGUAGES`**, jamais sur une liste écrite ici :
 * inscrire `de.ts` dans la liste du jeu fait apparaître le bouton, sans
 * toucher une ligne de ce fichier. C'est ça, « modulable » *(l'utilisateur, le
 * 2026-11-12)*.
 *
 * ⚠️ **Et ce qui l'exige est un test SUR CE COMPOSANT** — `__tests__/language.test.tsx`,
 * qui dessine le sélecteur et confronte les boutons à `LANGUAGES`. Un test sur
 * `lib/` ne pouvait structurellement rien en dire : il ne regarde jamais
 * l'écran, donc une liste recopiée **ici** y passait sans un rouge *(relecture
 * du 2026-11-12, constat 1)*.
 *
 * ⚠️ **Chaque bouton porte son code dans le DOM** (`data-language`), et c'est
 * ce qui rend ce test possible : le lire sur l'écran est la seule façon de ne
 * pas redemander la liste à la fonction qu'on juge — *« ne jamais tester le
 * code contre lui-même »*.
 *
 * ⚠️ **Le choix vit dans le navigateur, et c'est définitif pour ces écrans.**
 * `/cards` et `/simulation` n'ont pas d'utilisateur — `needsNoAccount` les
 * laisse passer le proxy exprès. Le jeu, lui, lira la langue **du compte**
 * quand les comptes existeront, en appelant le même lecteur.
 */
import { type Dictionary } from '@card/card-text';
import { useEffect, useState } from 'react';

import { keepLanguage, languageFromBrowser, languageKept, languagesOffered } from '@/lib/language';
import { Button } from '@/components/ui/button';

/**
 * La langue des deux écrans, et de quoi en changer.
 *
 * ⚠️ **Ce hook ne décide rien** : lire le navigateur, l'écrire, et dire quelle
 * langue un code nomme sont trois décisions, et elles vivent toutes les trois
 * dans `lib/language.ts`, **qui est mesuré** *(relecture du 2026-11-12,
 * constat 7)*. Il ne reste ici que l'état de React.
 *
 * ⚠️ **Le navigateur n'est lu qu'une fois la page montée.** Le serveur
 * pré-fabrique `/cards` et n'a pas de `localStorage` : lire au premier rendu
 * donnerait deux pages différentes et React s'en plaindrait. On part donc de
 * la langue de départ, et on reprend le choix gardé juste après.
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
