# Radar d'acquisition

Interface qui affiche les contenus (vidéos TikTok, Reels, YouTube, tweets, posts Facebook, pubs Meta) qui parlent d'une app ou d'un SaaS, avec leurs vues, likes, commentaires, partages et les créateurs derrière.

- Site : https://arthursynkore.github.io/acquisition-radar/
- Données : lues sur `GET https://n8n.webstorm.fr/webhook/acq-data` (flow n8n « Acquisition Discovery — API interface »)
- Recherche : le bouton « Lancer une recherche » appelle `POST https://n8n.webstorm.fr/webhook/acq-discovery` (flow « Acquisition Discovery — Collecte (partie 1) »), protégé par une clé d'accès saisie dans l'interface et gardée dans le navigateur.
