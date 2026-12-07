# Lemonspy

Trouve les vidéos, créateurs et pubs qui ont fait décoller n'importe quelle app ou SaaS.

- Landing : https://lemonspy.com/
- Tableau de bord : https://lemonspy.com/app/
- Données : `GET https://n8n.webstorm.fr/webhook/acq-data` (flow n8n « Acquisition Discovery — API interface »)
- Recherche réelle : `POST https://n8n.webstorm.fr/webhook/acq-discovery` (flow « Acquisition Discovery — Collecte »), protégée par une clé d'accès saisie dans le tableau de bord.

Le parcours de la landing (inscription, choix de l'app, analyse) est une démo : le compte est gardé dans le navigateur et l'analyse affiche les données déjà collectées.

## Onboarding (landing)

La barre de recherche de la landing lance un vrai scan « light », sans compte :
1. `POST /webhook/acq-onboard {k:"public", url, ts}` (`ts` = jeton Cloudflare Turnstile, captcha invisible, obligatoire ; 6 analyses/IP/jour) : `url` peut être un lien ou une description. Lit le site, comprend l'ICP / la valeur / l'offre, trouve 12-15 concurrents (Gemini Flash + Serper). Plafond public : 150/jour.
2. `POST /webhook/acq-spy-light {name, domain, hint}` sur les 3 concurrents les plus proches : 1 recherche Google Vidéos (Serper) + stats YouTube (1 unité de quota), 6 vidéos max avec signaux (lien, code, tuto, sponsor). Plafond : 400/jour.
3. Le résultat est gardé dans `localStorage.radar_onboard` ; « Unlock the full scan » → compte → `start/#results` pour lancer le scan complet.

Animation de la mascotte : `assets/mascot-1.mp4` et `assets/mascot-2.mp4` (jouées en boucle, pause de 2,6 s). Fond blanc supprimé à l'affichage (`mix-blend-mode: multiply`). Sans ces fichiers, le logo statique bouge en CSS.

## Mode test

`https://lemonspy.com/?test` : simulation de A à Z sur 0tobillions.com (`assets/demo-scan.json` pour le scan light, `assets/replays/0tobillions.json` pour le deep scan). Dans le dashboard, menu du compte → Test mode : bascule Free / Pro / Agency, et le bouton Unlock simule l'achat. Le passage en Pro/Agency rejoue le deep scan avec sa progression. `app/?replay=0tobillions` ouvre directement le dashboard enregistré.

## Coach IA (déc. 2026)

`app/` s'ouvre sur **Coach** (barre latérale, badge AI) : un chat qui répond à partir du scan affiché. Le flux reste dans **Feed**, avec une barre « Ask your coach » au-dessus, et le lecteur a un bouton « Remake with my coach ».
- Réponses : plan du jour (réseaux, rythme 1/3/5/10 posts par jour, 5 cartes : vignette, hook, à tourner, preuve abonnés → vues, pourquoi), script complet, 3 autres hooks, posts sans visage, autres idées, pourquoi ces réseaux, hooks qui ont marché, « comment X a des utilisateurs », refaire une vidéo du flux. Questions libres : routées par mots-clés (anglais et français) ; sinon le coach dit ce qu'il sait faire.
- **Aucun crédit API.** En replay, les réponses sont préenregistrées dans le fichier du replay (clé `coach` : `lead`, `nets`, `tip`, `plan[]` avec les URL de preuve, `more[]`, `simple`, `hooks[]`). Sur un vrai scan, elles sont calculées dans le navigateur à partir des posts (format = réseau + type + angle ; 3 comptes ou plus = « Proven »). `COACH_LIVE` (faux) réserve la place d'un futur `POST /acq-coach`.
- Gratuit : les 3 premières cartes du plan, le reste flouté (Unlock with Pro).
- Historique du chat par projet dans `localStorage.radar_coach:<domaine>`.

Replays : `app/?replay=lemonspy` (marché de lemonspy.com : Lovable, Captions, Cal AI, Rizz, Sensor Tower, construit depuis les scans en cache des 5-6 déc., aucun nouveau scraping) et `app/?replay=0tobillions`. Chaque replay ouvert reste dans « Projects » pour passer de l'un à l'autre.

## Deep scan et scan « Same audience » (Pro / Agency)

- Deep scan par concurrent (`POST /webhook/acq-spy-deep`) : YouTube, TikTok (vidéos + slideshows), Instagram (reels + carrousels), X (tweets texte / photos / vidéo), pubs Meta (bibliothèque publicitaire : créa, texte, bouton, lien, durée de diffusion). Tri IA (Gemini), pépites, 340 posts + 60 pubs max.
- Scan « Same audience » (`POST /webhook/acq-spy-market {product, competitors, t}`, workflow yCbjlVbCuE7BHt1T) : l'IA écrit les requêtes de la niche, recherche sur les 5 réseaux, puis garde les posts et pubs d'autres apps / jeux (hors concurrents connus) qui visent la même audience, avec le nom de l'app trouvée. Résultat : `acq-deep-result?k=__market|<domaine>`.
- Dashboard : filtre de format (Vidéos / Slideshows / Posts & images), ligne « Same audience » dans la barre latérale.

## Dashboard (interface)

Barre latérale jaune : compte en haut à gauche (menu : plan, bascule de test), navigation Overview / Explore / Best posts / Saved, recherches enregistrées (le scan actif déplie ses concurrents et « Same audience »), section Create (Video creator, Slideshow maker, Hook writer : coming soon).
- Overview : chiffres clés, meilleurs posts, concurrents par portée, apps « Same audience », formats qui marchent.
- Explore : flux complet, réseaux, formats, angles, bouton entonnoir (tri : signaux, vues, likes, commentaires, outliers, pépites, récents, anciens ; filtres : vues min, date, pépites, lien/code/sponsor, outliers).
- Best posts : top 100 (pépites, plus vus, outliers, pubs les plus longues).
- Saved : posts enregistrés (signet sur les cartes et dans le lecteur), stockés sur l'appareil (`radar_saved` + copie légère `radar_saved_posts`).
- Lecteur : précédent / suivant (flèches à l'écran et flèches du clavier) dans la liste affichée.
- Mode test : aucune nouvelle recherche (bouton + bloqué), tout vient de `assets/replays/0tobillions.json`.

## Dashboard (prod)

`app/` n'affiche plus que le marché du client (scan stocké dans `localStorage.radar_onboard`) : concurrents à gauche, contenu au centre en 2 colonnes short form (TikTok + Instagram) + 1 colonne YouTube, lecteur intégré au clic.
- Short form : `POST /webhook/acq-spy-short {name, domain}` (Apify, 6 TikTok + 8 Instagram, 4 gardés de chaque, cache 7 jours, verrou anti-doublon, plafond 120/jour). Lancé pendant l'onboarding (attente max 45 s), sinon récupéré par le dashboard.
- Gratuit : 5 concurrents visibles, 2 meilleures vidéos YouTube + meilleure TikTok / Instagram de chaque concurrent floutées.
- Menu compte (avatar) : prénom/email, scan sauvegardé, déconnexion. Mode dev (`app/?dev`, ou email @signorel.com) : bascule Free / Pro, relancer TikTok/IG, effacer le scan.

## Sécurité du scan gratuit (déc. 2026)

- Les concurrents (étape 1, ~2 centimes) restent sans compte, protégés par Turnstile.
- Les vidéos (YouTube + TikTok/Instagram) demandent un **ticket** : `POST /webhook/acq-free-scan {at: jeton Supabase, competitors}` (workflow « Lemonspy — Ticket de scan »). n8n vérifie le compte, l'email confirmé, le plan, puis enregistre dans la table n8n `lemonspy_free_scans`.
- Règles : 1 scan gratuit à vie par personne (email normalisé : points et `+` Gmail ignorés, emails jetables refusés), 2 scans gratuits max par IP et par jour, 3 concurrents. Pro / Agency / dev : 30 scans par jour, 15 concurrents. Ticket valable 7 jours (gratuit) ou 1 jour (Pro).
- `acq-spy-light` et `acq-spy-short` refusent tout appel sans ticket valide (`{t}`), et seulement pour les domaines du ticket en gratuit.
- Vérification de l'email : code à 6 chiffres dans la popup (modèle Supabase « Confirm signup » avec `{{ .Token }}`), ou lien de confirmation.
