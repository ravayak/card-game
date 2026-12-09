# EPIC-07 — Les comptes

> **Ouverte le 2026-12-07.** Rien n'est codé et aucune story n'a de fichier : les titres sont des **pistes à étudier**.
>
> ⚠️ **Son numéro n'est pas son ordre** : elles sont nécessaires à la première version : les stories 7.1 à 7.3 viennent **avant les cartes dans le navigateur** (story 5.4) et la 7.4 avec la salle de partie (story 5.22) de l'[Epic 5](./EPIC-05-ecran-de-jeu.md).

## Les décisions de l'utilisateur — 2026-12-07

| Décision | Ses mots |
|---|---|
| Chaque joueur a un compte | *« oui aucune session anonyme autorisée »* |
| Les comptes ont leur propre epic, inspirée d'Ecalis | *« ca demande une autre epic créé la , oui sur ecalis tout fonctionne tres bien on peut s'en inspirer »* |

**La référence est `/home/ravayak/projects/Ecalis/app`** : ses pages `app/auth/` et sa couche `lib/supabase/`. On les lit avant d'écrire, selon [`.claude/rules/supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md).

## Ce qui existe déjà

Livré avec le modèle de départ, **pas essayé** : les pages d'inscription, de connexion, de mot de passe oublié et de nouveau mot de passe (`apps/web/app/auth/`) ; la connexion activée dans la base locale, sans e-mail de confirmation ; la redirection vers la connexion pour toute page hors de la liste ouverte.

## Les stories à étudier

### Pour la première version

- **7.1 — Étude d'Ecalis** : inscription, connexion, confirmation, étape d'accueil, session ; ce qu'on reprend et ce qui est propre aux entreprises.
- **7.2 — La table des joueurs** : un pseudo unique, créée à l'inscription, et ses droits (personne ne modifie le profil d'un autre).
- **7.3 — Les pages de compte** à notre image, en français et en anglais.
- **7.4 — Le serveur de jeu vérifie le compte** à l'entrée d'une partie (`onAuth` de Colyseus).

### Avec la messagerie (Epic 6)

- **7.5 — Le rôle d'administrateur**, pour envoyer les annonces.

La liste d'amis est dans l'Epic 6, story 6.6.

### Avant la mise en ligne

- **7.6 — Les e-mails** : service d'envoi et confirmation de l'adresse.
- **7.7 — La protection contre les inscriptions automatiques.**
- **7.8 — La suppression du compte et de ses données** (exigée en Europe).

## Tranché ensuite — 2026-12-07

**E-mail et mot de passe seulement**, pour l'instant. Pas de connexion par Google ni Discord. Les mots de l'utilisateur : *« emial mdp pour l'instant, on ne se complique pas la vie »*.
