# Lemonspy

Trouve les vidéos, créateurs et pubs qui ont fait décoller n'importe quelle app ou SaaS.

- Landing : https://arthursynkore.github.io/acquisition-radar/
- Tableau de bord : https://arthursynkore.github.io/acquisition-radar/app/
- Données : `GET https://n8n.webstorm.fr/webhook/acq-data` (flow n8n « Acquisition Discovery — API interface »)
- Recherche réelle : `POST https://n8n.webstorm.fr/webhook/acq-discovery` (flow « Acquisition Discovery — Collecte »), protégée par une clé d'accès saisie dans le tableau de bord.

Le parcours de la landing (inscription, choix de l'app, analyse) est une démo : le compte est gardé dans le navigateur et l'analyse affiche les données déjà collectées.
