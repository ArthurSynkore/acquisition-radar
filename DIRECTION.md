# Lemonspy — direction produit (validée le 7 déc. 2026)

Doc complet (plan, coûts, revenus) : https://claude.ai/artifact/N5bvrduNyif5pKR7bMDZdt
Maquette validée : https://claude.ai/artifact/Ffu6e5Y9dmptZ7J1WtGdDT

## Le produit
Coach IA : l'utilisateur colle le lien de son SaaS. L'IA répond :
1. une phrase (« Poste sur TikTok et X. Voici tes N prochains posts : copie l'idée, pas la vidéo. ») ;
2. les réseaux en pastilles, une ligne chacun ;
3. une carte par post : vignette d'inspiration, format, à tourner, hook, preuve (abonnés → vues), pourquoi, autres comptes, variantes, difficulté, fiabilité ;
4. boutons : post en entier / plus simple / autres idées / pourquoi ces réseaux ;
5. l'utilisateur choisit son volume (posts par jour et par réseau).

## Règles de l'IA
- Phrases courtes, pas de jargon. Toujours une image, jamais un lien seul.
- Petits comptes qui sur-performent ; jamais gros comptes ni comptes officiels.
- Format chez ≥ 3 comptes = confirmé ; sinon piste.
- Chaque chiffre vient de la donnée ; dire ce qu'on ne sait pas (vues payées, trop peu de posts).
- Prompt = consignes uniquement, jamais d'exemples. Vidéos notées = test de la consigne, validation sur vidéos jamais vues.
- Règles chiffrées (abonnés, officiel, langue, date, YouTube long) dans le code.
- Analyser la vignette (le format réel se voit sur l'image), stocker les vignettes (liens TikTok expirent ~1 jour).

## MVP (ordre)
1. Bibliothèque par marché dans Supabase (+ migration des 4 614 posts).
2. Scraping ciblé marché Lemonspy (2-3 k posts, ~10 $ Apify, après accord).
3. Filtres code + notation/vignette Claude Haiku ; Arthur note 80 vidéos.
4. Regroupement en formats + signal « vues achetées ».
5. Générateur de cartes avec volume choisi.
6. Chat dans /app/.
7. Mise à jour hebdo par n8n.
8. Test sur Lemonspy, puis ouverture.

Coming soon : publication multi-réseaux (dépôt d'une vidéo → TikTok, Reels, Shorts, X avec légendes adaptées), planning, suivi des résultats.
