# 🐓 Chicken Reflex — Le Coq Francis

Mini-jeu de **réflexes de 30 secondes** aux couleurs de **Le Coq Francis**, jouable dans le navigateur et lançable comme **Mini App Telegram**.

- 🌐 **En ligne :** https://franclecoq.github.io/ChickenReflex
- 🏆 **Classements généraux** hébergés sur Supabase, un par niveau

---

## 🎮 Le jeu en bref

Une cible apparaît dans l'aire de jeu. **Tape le plus vite possible** — sauf si c'est un renard.

La partie se passe à la **fête du village** : la cible est une cocarde de stand forain, celle du béret de Francis, suspendue à deux cordes. Son pourtour se vide à mesure que le temps passe.

| Cible | Points |
|-------|:------:|
| 🥚 🌽 🐛 🪙 œuf, maïs, ver, pièce de 1 F | **+1** |
| 🐓 **Francis** | **+2** |
| 🃏 **Valet** | **+3** |
| 👑 **Reine** | **+4** |
| 👑 **Roi** | **+5** |
| 🦊 **Renard** — *ne pas taper !* | **−2** |
| 🥚💣 **Œuf piégé** — *ne pas taper !* | **−2** |

Deux règles de plus, sans lesquelles il suffirait de marteler l'écran :

- **Taper dans le vide → −1.** Une seule pénalité par cible, pas de spam rentable.
- **Taper en moins de 90 ms → −1.** En dessous du plancher du réflexe humain, c'est de l'anticipation : le point ne compte pas.

Laisser passer un renard ne rapporte rien mais ne coûte rien : c'est le bon réflexe. Laisser passer une bonne cible compte comme un raté.

Le **temps de réaction est mesuré en millisecondes**, à partir de la frame réellement peinte (`requestAnimationFrame`), pas de l'appel JavaScript — le chiffre affiché est honnête.

### Les 3 niveaux

| Niveau | Décor | Affichage | Temps mort | Cible | Renards | Accès |
|--------|-------|:---------:|:----------:|-------|:-------:|-------|
| ⭐ **Facile** | matin | 1,10 s | 430 ms | centrée, en grand (270 px maximum) | rares | **Tous** |
| ⭐⭐ **Moyen** | coucher de soleil | 0,82 s | 310 ms | **position aléatoire** | fréquents | **Tous** |
| ⭐⭐⭐ **Difficile** | nuit aux lampions | 0,62 s | 215 ms | **position + taille aléatoires** | fréquents + œufs piégés | **Hodlers $FRANC** |

En Moyen la cible surgit n'importe où dans l'aire de jeu : il faut la **trouver** avant de réagir. En Difficile sa taille varie aussi — 200 px est le **maximum** dès que la cible bouge, jamais dépassé, et une petite cible est plus dure à identifier vite. Le « TAPE ! » reste ancré en bas pour ne pas sauter d'un affichage à l'autre.

Dans chaque partie, le rythme **s'accélère progressivement** (jusqu'à −22 % sur les 30 s) et les **6 dernières secondes** doublent la fréquence des renards. Chaque niveau a son propre classement général.

> Pas de PvP : le duel entre deux joueurs se joue en différé, via les classements.

### Déblocage $FRANC

**Facile** et **Moyen** sont ouverts à tout le monde. Seul **Difficile** est réservé : il s'ouvre en connectant un wallet détenant des **$FRANC** (Solana ◎ / TON 💎), ou via un déblocage **Telegram Stars ⭐**. Comme dans **Mastermind**, la vérification passe par la fonction Edge `check-franc` avec l'`initData` Telegram — le déverrouillage n'est donc pas falsifiable côté client.

---

## 🏆 Classements généraux

**Trois classements généraux**, un par niveau, sans remise à zéro. Chacun retient le **meilleur score par joueur**, départagé au **meilleur temps de réaction** — à score égal, le plus rapide passe devant.

Sous chaque niveau s'affiche **le champion** — son nom, son meilleur score et son meilleur temps :

```
🥇 FrancisLeCoq
Meilleur score : 20 points
Meilleur temps de réaction : 220 ms
```

En fin de partie, la modale montre **la partie qui vient de finir** (points, touches, meilleur temps), **rappelle la meilleure performance** pour comparer, et renvoie vers le classement mondial par un bouton placé entre *Rejouer* et *Retour au menu*.

Si le joueur est **hors du TOP 10**, sa ligne apparaît quand même, séparée par des points de suspension :

```
#10  Joueur10   30
      ⋯
#23  Toi        14
```

### Une seule ligne par joueur, écrite seulement sur record

La base ne garde **que le meilleur score de chaque joueur par niveau** — contrainte d'unicité sur `(player_id, mode)`.

Supabase n'est sollicité qu'à **deux moments**, jamais au démarrage :

| Événement | Appel |
|---|---|
| Lancement de l'application | **aucun** — les lignes sous les niveaux viennent du cache local |
| Partie sans record | **aucun** |
| Partie avec record | 1 écriture (`submit_reflex_score`) |
| Ouverture du classement général | 1 lecture (`reflex_board`) |

Le client connaît son record via `localStorage` et ne parle à Supabase que s'il le dépasse. Après un record, le cache est mis à jour avec ce que la réponse contient déjà — pas de second appel.

Le serveur revérifie de son côté avec un **upsert conditionnel** : un `localStorage` vidé ou un autre appareil ne peut pas écraser un meilleur score par erreur. Même règle que le classement — on écrase si le score est supérieur, ou égal avec un meilleur temps de réaction.

Deux fonctions Postgres, appelées directement en RPC (aucun SDK à embarquer) :

- `submit_reflex_score(...)` — upsert conditionnel, renvoie `{improved, rank, best, best_ms, players}`
- `reflex_board(mode, limit, player_id)` — TOP N **+ la ligne du joueur**, en un seul appel

La table `reflex_scores` est **fermée par RLS** et `REVOKE` : le rôle `anon` ne peut pas la lire ni y écrire en direct. Tout passe par ces deux fonctions `SECURITY DEFINER`, qui valident les entrées :

- score plafonné à `hits × 5` (la cible la plus riche vaut 5)
- compteurs bornés, temps de réaction contraints entre 90 et 5000 ms
- upsert conditionnel : un score inférieur au record ne peut rien écraser

> ⚠️ Le score reste calculé par le client : ces garde-fous rendent la triche pénible et bornée, ils ne la rendent pas impossible. Pour un verrouillage complet il faudrait rejouer la partie côté serveur.

Migration SQL : [`supabase/migrations/`](supabase/migrations/) (également versionnée dans le dépôt `supabase`).

---

## 🐓 Les animations

Les personnages ne sont pas des images fixes. Chaque dessin est posé sur un **maillage** que des « os » déforment (tête, queue, pattes, aile, robe), et des **ressorts** font traîner la tête et la queue derrière le corps. Le rendu est en WebGL ; sans WebGL, les images entières bougent en 2D.

| Personnage | En attendant | Touché | Raté |
|---|---|---|---|
| **Francis** | coups de tête, claquettes, ailes | yeux en cœur, bond, vrille, plumes | fond en larmes et tombe du perchoir |
| **Valet** | se dandine et salue | fait la roue | tourne le dos |
| **Reine** | entre en pirouette, robe qui balance | double pirouette | tourne le dos |
| **Roi** | tombe de tout son poids, bombe le torse | s'accroupit et décolle | tourne le dos |
| **Renard** | ondule, la queue fouette | te saute dessus | file, tu as bien fait |

Francis est aussi **en médaillon au milieu du tableau d'affichage** et réagit à chaque coup : ravi, déçu, choqué, malin quand tu esquives un renard, sous pression dans les 6 dernières secondes.

Les animations ne changent rien au jeu : la cible est visible dès la première image, le chrono part de cette image-là, et une sortie est toujours finie avant la cible suivante.

---

## 🗂️ Structure

```
index.html                  l'interface, le moteur, le classement
js/decor.js                 la fête du village : matin, soir, nuit
js/acteurs.js               maillage, os, ressorts et chorégraphies
js/effets.js                cocarde, perchoir, plumes, éclats, points
assets/                     les planches (corps, aile, paupières) prêtes à animer
art/                        les sources SVG du renard et des objets
supabase/                   Edge Function, table et RPC du classement
```

Francis vient des dessins de **Chicken Blast**, le Valet, la Reine et le Roi de **Chicken Fight**, avec des détourages refaits. Les cadenas SVG et le système d'écrans restent ceux de **Mastermind**.

Après une modification dans `js/`, augmenter le numéro `?v=` en bas de `index.html`, sinon les navigateurs gardent l'ancienne version quelques minutes.

## 🚀 Lancer en local

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Un simple serveur statique suffit : pas de build, pas de dépendance.
