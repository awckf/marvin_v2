# Historique du projet Marvin Coaching (marvin_v2)

Résumé reconstitué à partir des sessions Claude Code antérieures (session principale
"MARVIN", 22/07 → 11/08/2026, ~5000 échanges ; deux sessions "chapitres" secondaires
déjà fusionnées puis supprimées ; une session de gestion d'agents qui documente cette
fusion mais n'apporte pas de décisions produit supplémentaires).

## 1. Contexte du projet

Site vitrine one-page pour **Marvin Coaching**, coach sportif junior basé à
**Fondettes (37230)**, agglomération de Tours. Titulaire d'un **CQP Instructeur
Fitness**, pratique les arts martiaux depuis 20 ans, enseigne le Jeet Kune
Do/Self-Défense depuis 7 ans. Le site remplace/rebrand l'ancien
`marvincoaching.com` (couleurs, polices, photos et liens sociaux réels repris).

Positionnement en 3 axes : Fitness/Remise en forme, Musculation, Self-Défense.

Objectif business : générer des prises de contact, avec la **séance découverte**
comme porte d'entrée (CTA le plus visible), rassurer sur la légitimité d'un coach
junior (CQP + arts martiaux mis en avant plutôt que l'ancienneté), capter le SEO
local Tours/Fondettes.

Stack : HTML/CSS/JS pur, sans framework ni build step. Formulaire de contact
**Web3Forms** (sans backend, hCaptcha + honeypot anti-spam), bouton WhatsApp,
lien mail.

## 2. Décisions prises

- **One-page + ancres** : plus simple à maintenir, adapté à une offre jeune avec
  peu de contenu.
- **Palette reprise de l'ancien site** : fond `#0D0F0A`, accent vert fluo
  `#C0FF72`, texte `#F4F7F2`, polices Raleway (corps) + Dancing Script
  (logo/accents).
- **Voix à la première personne** ("je") partout, cohérente avec un ton
  "proximité, énergie plutôt qu'ancienneté".
- **Grille tarifaire**, après plusieurs itérations (tableaux → cartes
  repliables refusées par l'utilisateur — "tout doit être visible" → 3 cartes
  côte à côte) :
  - **À la séance** : 35€, sans engagement
  - **Pack Séance** (ex-Pack Standard) : 15-20 séances, ~30€/séance, validité
    3 mois
  - **Pack Premium** : accompagnement sur mesure 6 mois, 200€/mois (nutrition
    + mindset + e-book + créneaux réservés)
  Le prix mensuel a été mis en avant plutôt que le prix/séance pour éviter que
  Premium paraisse moins cher que Standard à l'unité.
- **Partenariat Hexacoop** (avance immédiate de crédit d'impôt Urssaf/DGFiP) :
  taux confirmé à **50%** après vérification officielle (le flyer initial de
  Marvin annonçait à tort ~13%).
- **Mentions légales allégées** : seulement les 4 sections obligatoires LCEN
  (Éditeur, Hébergeur, Directeur de publication, Données personnelles) + une
  section Cookies volontaire (le site n'en utilise aucun). Sections non
  obligatoires (propriété intellectuelle, avertissement, droit applicable)
  retirées à la demande de l'utilisateur.
- **Témoignages** : remplacement progressif des témoignages fictifs
  (Julie, Thomas) par de vrais avis (Florian, Agathe Richard, puis Hau S. à la
  place de Thomas) au fur et à mesure que Marvin en obtenait. Jamais plus de
  3-4 avis affichés pour ne pas diluer l'impact.
- **Hébergement final : OVH mutualisé** (plutôt que GitHub Pages), décision
  prise en cours de projet (03/08).
- **Sécurité** : consigne explicite de l'utilisateur (11/08) de ne conserver
  aucune information sensible (mots de passe, URL d'infra, TODO internes) sur
  GitHub/OVH → réécriture d'historique Git (force-push) pour purger un ancien
  README qui contenait le hostname FTP.
- **Workflow de déploiement** : depuis le 09/08 (~20h28), consigne de **ne
  plus toucher OVH directement** — travailler uniquement via push GitHub, sauf
  demande explicite contraire.

## 3. Travail réalisé

- Site construit le 23/07, rebrandé avec assets réels (photos, logos, liens
  Instagram/Facebook/WhatsApp `+33 6 85 27 66 03`).
- Sections : Header/logo, Hero (effet delay en cascade repris de l'ancien
  site), À propos (bio 1ère personne, badges CQP / 20 ans pratique / 7 ans
  enseignement / "Bienveillant & motivant"), Spécialités (3 cartes), Tarifs
  (Hexacoop + 3 formules + section "Séance en groupe" séparée pour devis
  collectifs — entreprises, PME, EVJF/EVG), Témoignages (3 avis réels),
  Contact (formulaire AJAX en français, WhatsApp, mail), Footer, page
  `mentions-legales.html`.
- Formulaire de contact : clé Web3Forms réelle configurée le 06/08, hCaptcha
  en français, soumission AJAX avec message de confirmation français,
  astérisques sur champs obligatoires.
- **Déploiement OVH** : upload FTP initial le 03/08 vers
  `ftp.cluster129.hosting.ovh.net`, `.htaccess` HTTP→HTTPS, puis bascule DNS
  complète (03-06/08) : suppression des A records GitHub Pages, ajout d'un A
  record OVH (`51.91.236.255`), CNAME www vers
  `marvink.cluster129.hosting.ovh.net`, certificat Let's Encrypt, préservation
  du TXT `google-site-verification`.
- **SEO** (11/08) : JSON-LD LocalBusiness, meta description raccourcie,
  `og:site_name`, dimensions d'images, preload de l'image hero, dates dans le
  sitemap, optimisation des images Spécialités (3,4 Mo → 256 Ko, -92%, sans
  perte visible).
- **Sécurité repo** (11/08) : réécriture d'historique Git pour purger le
  README (hostname FTP), repo passé en privé sur GitHub, GitHub Pages
  désactivées.
- Lien "Voir/Laisser un avis Google" intégré (bug de copier-coller corrigé —
  un "I" majuscule confondu avec un pipe "|").
- **Audit couleurs de boutons** (09/08, dans une session "chapitre" fusionnée
  ensuite) : tous les boutons repassés au vert d'origine sauf le "Je réserve"
  de la Séance découverte, resté blanc temporairement en attendant le retour
  de Marvin — repassé en vert et poussé sur GitHub + OVH le 10/08 (~11h41).

## 4. Points en suspens à la fin du transcript exploité (11/08 ~20h36)

- Aucun point technique bloquant identifié en toute fin de session : dernière
  action = confirmation que le repo est privé et l'historique Git propre.
- Rien n'indique dans les transcripts consultés que la migration du dossier
  de travail vers `claude-lab/perso/projects/marvin_v2` ait été anticipée ou
  discutée — elle a dû avoir lieu après le 11/08 20h36, probablement par un
  déplacement/reclonage manuel pour ranger ce projet perso dans
  l'arborescence `perso/projects/` (cf. `CLAUDE.md` du périmètre "perso").
  Aucune trace textuelle ne documente le motif ou la méthode exacts.

## 5. Prochaines étapes logiques

- Continuer les retouches de contenu/design à la demande de Marvin (méthode
  de travail établie : itérations via captures Telegram).
- Respecter la consigne du 09/08 : pas de manipulation OVH directe, push
  GitHub uniquement sauf demande contraire.
- Le dernier commit local (`86bafc3 Remove stale TODO comment about
  fictional testimonials`) correspond bien à la suite du même historique Git
  que le transcript — confirme la continuité du repo `awckf/marvin_v2` après
  migration.

## Note méthodologique

Ce projet a été suivi via une session nommée "MARVIN" dans un autre contexte
(Remote Control), distincte des sessions "perso" habituelles. Deux sessions
"chapitres" issues d'une compaction (audit couleurs de boutons, déploiement
FTP initial) ont été relues et fusionnées dans le contexte de la session
active avant d'être supprimées — leur contenu utile est donc déjà intégré
ci-dessus.
