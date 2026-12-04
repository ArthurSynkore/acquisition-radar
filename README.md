# Lemonspy

Trouve les vidéos, créateurs et pubs qui ont fait décoller n'importe quelle app ou SaaS.

- Landing : https://lemonspy.com/
- Tableau de bord : https://lemonspy.com/app/
- Données : `GET https://n8n.webstorm.fr/webhook/acq-data` (flow n8n « Acquisition Discovery — API interface »)
- Recherche réelle : `POST https://n8n.webstorm.fr/webhook/acq-discovery` (flow « Acquisition Discovery — Collecte »), protégée par une clé d'accès saisie dans le tableau de bord.

Le parcours de la landing (inscription, choix de l'app, analyse) est une démo : le compte est gardé dans le navigateur et l'analyse affiche les données déjà collectées.

## Onboarding (landing)

La barre de recherche de la landing lance un vrai scan « light », sans compte :
1. `POST /webhook/acq-onboard {k:"public", url}` : `url` peut être un lien ou une description. Lit le site, comprend l'ICP / la valeur / l'offre, trouve 12-15 concurrents (Gemini Flash + Serper). Plafond public : 150/jour.
2. `POST /webhook/acq-spy-light {name, domain, hint}` sur les 3 concurrents les plus proches : 1 recherche Google Vidéos (Serper) + stats YouTube (1 unité de quota), 6 vidéos max avec signaux (lien, code, tuto, sponsor). Plafond : 400/jour.
3. Le résultat est gardé dans `localStorage.radar_onboard` ; « Unlock the full scan » → compte → `start/#results` pour lancer le scan complet.

Animation de la mascotte : `assets/mascot-1.mp4` et `assets/mascot-2.mp4` (jouées en boucle, pause de 2,6 s). Fond blanc supprimé à l'affichage (`mix-blend-mode: multiply`). Sans ces fichiers, le logo statique bouge en CSS.

## Mode test

`https://lemonspy.com/?test` : rejoue un scan complet enregistré (`assets/demo-scan.json`, Tally) avec les mêmes animations et délais. Aucun appel IA, Serper ou YouTube ; la popup de compte s'affiche mais rien n'est envoyé dans `lemonspy_leads`, et le compte test est oublié au scan suivant. Le mode reste actif dans l'onglet (petit point jaune en bas à gauche) ; fermer l'onglet le désactive. Pour changer le scan de démo : regénérer `assets/demo-scan.json`.

## Dashboard (prod)

`app/` n'affiche plus que le marché du client (scan stocké dans `localStorage.radar_onboard`) : concurrents à gauche, contenu au centre en 2 colonnes short form (TikTok + Instagram) + 1 colonne YouTube, lecteur intégré au clic.
- Short form : `POST /webhook/acq-spy-short {name, domain}` (Apify, 6 TikTok + 8 Instagram, 4 gardés de chaque, cache 7 jours, verrou anti-doublon, plafond 120/jour). Lancé pendant l'onboarding (attente max 45 s), sinon récupéré par le dashboard.
- Gratuit : 5 concurrents visibles, 2 meilleures vidéos YouTube + meilleure TikTok / Instagram de chaque concurrent floutées.
- Menu compte (avatar) : prénom/email, scan sauvegardé, déconnexion. Mode dev (`app/?dev`, ou email @signorel.com) : bascule Free / Pro, relancer TikTok/IG, effacer le scan.
