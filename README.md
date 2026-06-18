# OUTLAWS — True Crime TCG 🃏☠️

Application mobile (PWA) de collection de cartes type *Pokémon TCG*, sur les
cartels et gangs célèbres qui ont marqué le monde réel. **Sans combat** pour
l'instant : l'accent est mis sur la collection, l'illustration photo et le
système de rareté.

## Concept
- **Angle true crime** : les faits de chaque fiche (faction, époque, pays,
  statut judiciaire, biographie) sont historiques. Les **statistiques** et la
  **capacité signature** sont fictives, inspirées du parcours du personnage,
  en prévision d'un futur système de combat.
- Photos issues de **Wikimedia Commons** (avec fallback SVG si une image ne
  charge pas).

## Système de rareté (5 axes demandés)
Chaque carte est notée sur 5 axes (0–100) :
| Axe | Signification |
|-----|---------------|
| 💀 Dangerosité | violence / menace |
| ⭐ Gloire | notoriété, statut de légende |
| 💰 Argent | fortune, puissance financière |
| 🔫 Criminalité | ampleur de l'empire criminel |
| 📰 Reconnaissance | empreinte culturelle / médiatique |

Un **score global pondéré** détermine le palier :
`Commune` → `Rare` → `Épique` → `Légendaire` → `Mythique`.
(Voir `cardScore()` / `cardRarity()` dans `data.js`.)

## Fonctionnalités
- 👤 **Compte joueur** — deux modes selon la configuration :
  - **Cloud (Supabase)** si configuré : inscription / connexion **e-mail +
    mot de passe**, progression **sauvegardée dans une vraie base PostgreSQL**
    et synchronisée sur tous les appareils, déconnexion. Voir « Configuration
    cloud » ci-dessous.
  - **Local** (par défaut, tant que les clés Supabase sont vides) : profil
    stocké sur l'appareil + **code de sauvegarde** exportable/importable.
  - Dans les deux cas : pseudo + emblème, **rang évolutif** (Petite frappe →
    Capo di tutti capi), fiche profil (cartes, % collection, familles
    complètes, argent) accessible via le header.

## Configuration cloud (Supabase) — optionnelle
L'app fonctionne en local sans rien faire. Pour activer les vrais comptes en ligne :
1. Crée un projet gratuit sur **https://supabase.com**.
2. **Settings → API** : copie *Project URL* et la clé *anon public* dans
   `supabase-config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).
3. **SQL Editor → New query** : colle et exécute le contenu de
   `supabase-schema.sql` (crée la table `saves` + la sécurité RLS).
4. *(Confort)* **Authentication → Providers → Email** : désactive
   « Confirm email » pour permettre la connexion immédiate après inscription.
5. Recharge l'app : l'écran connexion/inscription remplace la création locale.

Architecture : le SDK `@supabase/supabase-js` (chargé via CDN) gère l'auth
(mots de passe hashés côté Supabase) ; la progression est un blob JSON dans la
table `saves` (une ligne par joueur, RLS = chacun n'accède qu'à la sienne) ;
sauvegarde automatique anti-rebond à chaque changement (`cloud.js`).

**Mot de passe oublié** : lien « Mot de passe oublié ? » sur l'écran de
connexion → envoi d'un e-mail de réinitialisation (`resetPasswordForEmail`) →
au retour sur l'app via le lien (`#type=recovery`), un écran « nouveau mot de
passe » apparaît (`updateUser`). **Important** : ajoute l'URL de l'app dans
Supabase → **Authentication → URL Configuration → Redirect URLs**
(ex. `http://localhost:4173/**` en local, et l'URL de prod si tu déploies),
sinon le lien du mail sera refusé au clic.
- 🗂️ **Dossiers** : grille de collection (116 cartes), filtres par rareté,
  cartes verrouillées tant que non obtenues, fiche détaillée (bottom-sheet).
  Grille responsive (2 colonnes mobile, 3 sur écran large).
- 👑 **Familles** (25) : les cartes regroupées par organisation — Cosa Nostra,
  Cosa Nostra Siciliana, Camorra, 'Ndrangheta, Cartel de Medellín, Cali,
  Sinaloa, Guadalajara, Juárez, Los Zetas, CJNG, Bratva (mafia russe),
  Triades, Irish Mob, South Central (Crips), Black Mafia Family, Hells
  Angels, Le Milieu (France), Chicago Outfit, Public Enemies, The Firm,
  Yakuza, Harlem Connection — avec emblème, jauge de complétion et membres.
- 📦 **Ouvrir** (façon Pokémon TCG) : pack scellé → on glisse/touche pour le
  **déchirer** (éclats + vibration) → révélation **carte par carte** (flip 3D,
  halo coloré selon la rareté, rayons pour les légendaires/mythiques) → écran
  **BUTIN** récapitulatif avec la meilleure pioche mise en avant et badges NEW.
  Tirage pondéré (les rares sont gardées pour la fin, montée en tension).
  **Économie de boosters** : on ne peut plus ouvrir à l'infini — réserve
  limitée (max 5), qui se **régénère dans le temps** (+1 booster toutes les
  4 h). Compteur, compte à rebours et écran « STOCK ÉPUISÉ » quand le stock
  est vide ; le pack se réarme automatiquement à la régénération.
  (Réglages dans `app.js` : `MAX_PACKS`, `REGEN_MS`, `START_PACKS`.)
- 💵 **Monnaie (argent sale)** : on gagne du cash à chaque ouverture — bonus
  de découverte par nouvelle carte + **revente automatique des doublons**
  (valeur selon la rareté). Le solde s'affiche dans le header. On peut
  **acheter un booster** instantané (750 💵) depuis la barre de boosters ou
  l'écran « stock épuisé », sans attendre la régénération.
  (Réglages : `START_CASH`, `BUY_COST`, `PAYOUT`.)
- ✨ **Cosmétiques** (boutique « Personnalisation » via la fiche profil) :
  achetables avec l'argent sale, équipables, **sauvegardés dans le profil**
  (donc synchronisés cloud). Trois familles :
  - 🎨 **Thèmes** : couleur d'accent de toute l'app (Or, Sang, Néon, Glace,
    Royal, Brasier, Toxique).
  - 🎭 **Avatars premium** : 12 emblèmes supplémentaires en plus des gratuits.
  - 🏷️ **Titres** : affichés sous le pseudo (Self-Made, Le Fantôme, Sang Froid,
    Intouchable, Made Man, Le Parrain).
  (Réglages : `THEMES`, `PREMIUM_AVATARS`, `TITLES`.)
- 🛒 **Marché noir** (onglet dédié) : **offres du jour** — une sélection
  **aléatoire de 4 cartes manquantes**, renouvelée chaque jour (compte à
  rebours jusqu'à minuit). Bouton **🔄 rafraîchir (500 💵)** pour re-tirer la
  sélection immédiatement ; les cartes achetées restent affichées
  « RECRUTÉ ✓ ». Plus le **booster premium « Dossier Confidentiel »** à
  Légendaire garantie. La sélection est stockée dans la progression (synchro
  cloud). (Réglages : `MARKET_SIZE`, `REROLL_COST`, `CARD_PRICE`,
  `PREMIUM_COST`.)

### Économie v2 (resserrée)

| Rareté | Revente / doublon | Achat ciblé |
|--------|-------------------|-------------|
| Commune | 15 | 300 |
| Rare | 40 | 750 |
| Épique | 90 | 1 500 |
| Légendaire | 200 | 3 000 |
| Mythique | 400 | 6 000 |

- **Gain moyen d'un pack de doublons ≈ 209 cash** (mesuré sur 30 000 tirages,
  contre ~519 avant) : un cosmétique à 1 500 ≈ 7 packs de revente, un booster
  acheté (750) en coûte ~3,4 → l'argent est rare, les **succès** deviennent une
  source de revenu importante.
- Nouvelle carte : bonus de découverte = 50 % du payout.
- **Booster payant : 750** · **Premium : 2 000** (Légendaire garantie) ·
  **Cash de départ : 300**.

## Combat ⚔️ (stratégique, façon Pokémon)
PvE au meilleur des 5 manches, structuré en **échelle de 8 arènes** de plus
en plus dures (🏚️ La Rue → 🍺 Le Speakeasy → 🌃 Le Quartier → 🏙️ La Ville →
🗺️ Le Territoire → ✈️ L'International → 🏛️ La Commission → 👑 Le Trône) :
- on **monte** en gagnant N victoires dans son arène actuelle (2 → 5 selon
  le niveau) ; chaque **promotion** verse une récompense unique (cash, et
  des boosters aux paliers 3, 5 et 7) ;
- la difficulté grimpe sur 3 axes : **pool d'adversaires** (de plus en plus
  légendaire), **bonus de stats** (×0.92 → ×1.07) et **précision de l'IA**
  (45 % → 14 % de coups non optimaux) ;
- **équilibrage recalibré pour 116 cartes** (juin) par simulation + jeu réel :
  courbe de victoire top-deck ~100 % (A1) → ~45-52 % (A8), deck moyen ~100 →
  24 %, deck faible ~90 → 3 %. Un garde-fou garantit ≥ 8 adversaires distincts
  par arène (l'Arène 8 n'est plus un miroir figé) ;
- les arènes conquises restent jouables en **entraînement** (gains réduits,
  pas de progression) ; récompense/victoire : 40 → 320 💵, coût 1 ⚡ puis
  2 ⚡ à partir de l'arène 6 (**5 ⚡/jour**) ;
- atteindre Le Trône débloque le succès « Le Trône » (1 500 💵 + titre
  exclusif **ROI DE L'ARÈNE**).
L'**IA adverse** joue sa meilleure carte pour l'axe, la **file des 5 axes**
est tirée d'avance et l'axe suivant est annoncé (planification), et les
**séries de victoires** rapportent un bonus (+10 💵/victoire consécutive,
max +50, remise à zéro en cas de défaite). Bias calibrés par simulation.

- **Deck limité à 5 cartes** (persistant, éditable dans le lobby) ; chaque
  carte ne joue qu'**une seule manche** → il faut choisir laquelle sacrifier
  et laquelle garder.
- **6 types en cycle** (table de forces/faiblesses, ×1.2 / ×0.85) :
  👑 Boss → 💪 Muscle → 🧠 Cerveau → 🕶️ Fantôme → 🔫 Hors-la-loi →
  🤝 Trafiquant → 👑. Chaque personnage a un type cohérent avec sa bio
  (`COMBAT_META` dans data.js).
- **L'adversaire joue en premier** (carte, type et compétence révélés) : tu
  réponds en contre-pickant — la main affiche la stat de l'axe, le type et
  un indicateur ▲/▼ de match-up.
- **9 compétences actives** dérivées des capacités signatures : Force brute
  (+20 %), Sabotage (-20 % adverse), Imprévisible (ignore les types), Butin
  (+40 💵 si victoire), Esquive (défaite annulée), Coup double (2 points),
  Dés pipés (rejoue l'aléa), Meneur (+8 % cumulatif alliés), Terreur (-8 %
  cumulatif adverses). Les effets de chaque manche sont expliqués dans un
  journal de résolution.
- Résultat : les grosses cartes aident, mais un deck mono-type se fait
  contrer, et esquives/coups doubles bien placés renversent un match.
Succès liés : « Premier sang », « Seigneur de guerre » (25 victoires →
titre exclusif). *(Raretés & crédits déplacés dans la fiche profil.)*

## Bonus quotidien 🎁
À la première visite du jour, un modal propose le bonus : série (streak) sur
un cycle de 7 jours (100 → 600 💵, le J7 ajoute **+1 booster**). Rater un jour
remet la série à 1. La série alimente le succès « Fidèle au poste ».

## Succès / Progression 🏆
Onglet dédié : 17 objectifs en deux paliers. Le palier difficile débloque du
**contenu exclusif introuvable en boutique** (marqué « 🏆 SUCCÈS ») :
- « Cartel global » (50 cartes) → booster ⚫ **Dossier Noir** (2 500 💵,
  Légendaire garantie, raretés boostées)
- « La Commission » (10 familles complètes) → **thème Onyx** exclusif
- « Panthéon complet » (toutes les Légendaires/Mythiques) → avatar 👁️
- « Empire financier » (20 000 💵 gagnés) → titre **BARON**
- « Capo di tutti capi » (collection complète) → 5 000 💵 + avatar 🏆

Chaque succès a une barre de progression,
récompenses à **réclamer** (cash, boosters gratuits) et pastille de
notification sur l'onglet. Deux succès débloquent de **nouveaux types de
boosters**, sélectionnables au-dessus du pack :
- 📦 **Dossier Scellé** — gratuit (stock régénéré), par défaut.
- 🌍 **Dossier International** (600 💵) — cartes hors USA uniquement, raretés
  boostées. Débloqué par « Réseau mondial » (25 cartes).
- ⭐ **Dossier Élite** (1 200 💵) — Épique garantie. Débloqué par « Les cinq
  familles » (5 familles complètes).
Les boosters payants consomment du cash (pas le stock). Compteurs
(`packsOpened`, `totalEarned`) et succès réclamés synchronisés cloud.
- 📊 **Raretés** : explication du barème et des axes.
- 💾 Collection sauvegardée en `localStorage`.
- 📱 **PWA** installable (manifest + service worker, fonctionne hors-ligne).

## Finition (préparation à la mise en ligne)
- **Icônes PNG** 192/512 (manifest + apple-touch-icon) → installable iOS/Android.
- **Photos en cache hors-ligne** : le service worker met les portraits
  Wikimedia en cache (cache-first) — une carte vue reste visible sans réseau.
- **Crédits photos** : page générée automatiquement (profil → Raretés &
  crédits) avec lien vers la fiche Wikimedia de chaque portrait (auteur,
  licence), conformément aux licences Creative Commons.

## Lancer en local
```bash
node server.js      # sert sur http://localhost:4173
```
(Un serveur statique sans dépendance — voir `server.js`.)

## Structure
```
index.html      # shell de l'app + navigation
styles.css      # design "dossier confidentiel" + cartes holographiques
data.js         # données des cartes + moteur de rareté
app.js          # rendu, filtres, packs, modal, persistance
server.js       # serveur statique local (zéro dépendance)
manifest.json   # PWA
sw.js           # service worker (network-first)
assets/icons/   # icône de l'app
```

## Étapes suivantes possibles
- Système de **combat** (les capacités signature sont déjà définies).
- Plus de cartes / factions, decks, échanges.
- Mode "deck builder" et collection partageable.

---
⚠️ *Application à but de divertissement et de culture true crime. Aucune
apologie du crime : ces organisations ont causé des souffrances réelles.*
