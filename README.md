# NMD Studio — site vitrine

Site vitrine de NMD Studio, studio de création basé à Casablanca, organisé en trois pôles : design, 3D et web.
Identité : noir, blanc et bleu (`--a: #3050F0`, bleu clair `--a-k: #6F86FF`).
Polices : Archivo (grands titres), Inter (texte courant), Fraunces (exemples Maison Rivage et Braise).

## Version de travail nmd-studio-final-master

Les règles permanentes se trouvent dans [AGENTS.md](AGENTS.md). Pour guider une prochaine itération, préciser le geste recherché et joindre des captures dans [le carnet du studio](.agents/skills/nmd-design/references/direction.md). La compétence du projet est [nmd-design](.agents/skills/nmd-design/SKILL.md).

Le site est statique. Depuis la racine du dépôt, lancer `python3 -m http.server 5173 --bind 127.0.0.1` pour une revue locale. Aucune compilation nécessaire. La mise en production reste soumise à validation.

- `index.html` contient les sections et les animations originales. `filaments.js` dessine la colonne lumineuse. `studio.css` harmonise les chapitres.
- `navigation.js` et `navigation.css` pilotent le menu, les transitions, le retour et la progression des quatre expériences. Les adresses directes sont `#projet-oued`, `#projet-rivage`, `#projet-braise` et `#projet-zephyr`.
- Les photos originales, les nouvelles illustrations et les polices locales sont documentées dans [AUDIT.md](AUDIT.md). Conserver `fonts/`, `vendor/` et `images/` à côté de la page.
- Le brief se copie localement ou se partage sur les navigateurs compatibles. Pour activer la réservation, renseigner un lien Calendly validé dans `data-url` de `dialog#book`. La page contact.html externe renvoyait une erreur 404.
- La version indépendante `preview-adn.html` reste inchangée.

<details>
<summary>Documentation historique de la version précédente, conservée pour référence</summary>

## Contenu de l'archive

```
NMD-STUDIO/
├── index.html            Toute la page : HTML, CSS (une balise <style>) et JavaScript (plusieurs balises <script>)
├── vendor/               Librairies d'animation, hébergées avec le site
│   ├── gsap.min.js           GSAP 3.15.1
│   ├── ScrollTrigger.min.js  Module de GSAP pour les animations au défilement
│   ├── lenis.min.js          Lenis 1.3.30, défilement doux
│   └── lenis.css             Styles requis par Lenis
├── images/               9 photos WebP en deux tailles (2000 px, et 1200 px pour les téléphones : *-1200.webp)
│   └── og.jpg                Image d'aperçu quand le lien est partagé (1200 × 630)
├── favicon.svg, favicon-32.png, apple-touch-icon.png   Icônes d'onglet et d'écran d'accueil
├── 404.html              Page « Cette page s'est perdue » (servie par GitHub Pages)
├── robots.txt, sitemap.xml   Pour les moteurs de recherche
├── .claude/launch.json   Configuration du serveur de prévisualisation local
└── README.md             Ce fichier
```

Le site n'a pas d'étape de compilation, pas de `package.json` et aucune dépendance à installer.

## Lancer le site en local

Le site doit être servi par un serveur web. Ouvert par un double-clic (`file://`), le navigateur ne charge pas `vendor/` ni `images/`, et le site s'affiche sans défilement doux, sans effets GSAP et sans photos.

```bash
cd NMD-STUDIO
python3 -m http.server 5173 --bind 127.0.0.1
```

Puis ouvrir http://localhost:5173.

## Mise en ligne

Le site est publié par GitHub Pages depuis la branche `main` : https://romrrom21.github.io/nmd-studio/. Chaque envoi sur `main` le met à jour en une à deux minutes.

Pour un autre hébergeur, envoyer tous les fichiers en gardant la même arborescence. Les polices viennent de Google Fonts (connexion internet requise).

**Changement d'adresse (nom de domaine) :** l'adresse `https://romrrom21.github.io/nmd-studio/` est écrite dans la balise `canonical`, les balises `og:` et le bloc `application/ld+json` d'`index.html`, ainsi que dans `robots.txt`, `sitemap.xml` et les liens de `404.html` (`/nmd-studio/`). Les remplacer toutes par la nouvelle adresse.

## Architecture de la page

Tout est dans `index.html`. Le CSS est organisé en couches successives : chaque bloc commenté (`/* ===== ... ===== */`) reprend ou affine les précédents. Le dernier bloc d'une même règle l'emporte.

### Sections, dans l'ordre de la page

| Élément | Identifiant | Rôle |
|---|---|---|
| Intro | `#intro` | Écran d'ouverture animé (canvas `#icv`) |
| En-tête | `#hd` | Navigation fixe : Exemples, Pôles, Opérations, Méthode, Parlons-en |
| Accueil | `#top` | Bande-annonce des exemples, logo, promesse, mot qui change, boutons |
| Pourquoi | `#pourquoi` | Pourquoi un site sur mesure |
| Exemples | `#simulations` | Quatre faux sites clients, joués au défilement |
| Séquence cinéma | `#seq` | « Alors nous dessinons des sites qui se traversent comme un film. » |
| Trois pôles | `#poles` | Design (affiche qui se recompose), 3D (objet WebGL à faire tourner), Web (site et téléphone qui défilent) |
| Opérations | `#operations` | Pages d'opération et jeux : roue à lancer qui présente six mécaniques |
| Méthode | `#methode` | Le parcours en quatre étapes, puis « Et après ? » (suivi) |
| Contact | `#end` | « Parlons de votre site », brief à cocher (`#brief`), bouton « Réserver un créneau » |
| Pied de page | `footer` | Réglage des animations (`#tog`) et « Revoir l'intro » |

### JavaScript

- **Premier `<script>`** (le principal) : intro, mot qui change, bande-annonce de l'accueil, fil bleu, logo réduit, parcours Méthode, séquence cinéma et scènes des exemples (`CASES.rivage`, `CASES.oued`, `CASES.braise`, `CASES.zephyr`).
- **Second `<script>`** (en fin de page) : branche Lenis sur `gsap.ticker`, crée les déclencheurs ScrollTrigger (parallaxe des titres, rideau de la section contact, épinglage des exemples) et transmet à chaque exemple son avancement de 0 à 1.

Fonctions utiles définies dans le script principal : `$` / `$$` (sélecteurs), `clamp`, `go(y)` (défilement, qui passe par Lenis quand il est actif).

### Animations complètes et animations douces

L'attribut `data-motion` sur `<html>` vaut `full` ou `soft`. Il se règle avec les boutons « Complètes » et « Douces » du pied de page. Au premier affichage, le mode respecte la préférence système `prefers-reduced-motion`. Le visiteur peut ensuite choisir son mode. En mode doux, un lien « Animations douces activées. Tout réactiver » apparaît sous la promesse de l'accueil.

En mode doux :
- Lenis et les effets GSAP sont coupés ;
- les exemples ne sont plus épinglés : chacun affiche son état le plus parlant (fonction `still()`) ;
- le parcours Méthode revient à une grille de quatre cartes ;
- le grain, les zooms et les clignotements sont retirés.

## Animations existantes

### Intro
La bille bleue se divise, forme une grille, la grille écrit « NMD STUDIO », puis un compteur s'affiche et un rideau ouvre le site. Si l'animation est interrompue (onglet en arrière-plan, appareil lent), le site s'ouvre seul au bout d'environ 8 secondes.

### Accueil (`#top`)
- **Bande-annonce** : les photos des quatre exemples se succèdent toutes les 6 secondes, en fondu, avec un lent zoom, un voile sombre et un grain de pellicule.
- **Chapitres** : 4 boutons en bas d'écran, avec une barre qui se remplit pendant chaque plan. Un clic affiche l'exemple correspondant.
- **Mot qui change** : « Un seul interlocuteur pour votre… » suivi de huit savoir-faire (de la stratégie à l'opération en ligne), qui apparaissent tour à tour avec quatre effets (machine à écrire, fondu, lueur, étincelle).
- **Logo** : le trait bleu se déroule et le point bleu apparaît. En descendant, le logo se réduit et se fixe en haut à gauche ; il s'efface avec l'en-tête quand on descend et revient quand on remonte.

### Fil bleu
Une ligne verticale à gauche, avec une bille qui avance le long de la page au fil du défilement. Une barre de progression fine en haut de l'écran.

### Exemples (`#simulations`)
Chaque exemple est un faux site dans un cadre de navigateur. Il est épinglé à l'écran et reçoit son avancement (`--p`, de 0 à 1) du défilement.

1. **Maison Rivage** (agence immobilière) : une visite en cinq temps, de 15 h au crépuscule.
   - Arrivée, puis tour des lieux avec quatre points interactifs.
   - Fiche « Villa Les Dunes ».
   - Heure dorée, puis crépuscule : étoiles, lampes de jardin.
   - Effets continus : eau de la piscine qui ondule (filtre SVG `#rwater`), horloge qui défile, profondeur à la souris, lente avancée de la caméra.
   - Bouton « Ambiance » : son de vagues généré par le navigateur (Web Audio), coupé par défaut.
2. **OUED architectes** : le bâtiment s'assemble étage par étage en dessin (SVG `#axo`), puis laisse place à la photo de la façade, avec un détail « Matière ».
3. **Braise** (restaurant) : flammes du grill, puis la carte défile à l'horizontale, jusqu'à « Une table pour ce soir ? ». Braises animées au premier plan (canvas `#embers`).
4. **Dar Zéphyr** (riad) : la caméra avance dans une arche sculptée et ressort dans le patio.

### Séquence cinéma (`#seq`)
Section épinglée sur environ 4 écrans :
- des bandes noires de cinéma se referment, avec un compteur de temps et un voyant « Prise 1 » ;
- un montage des quatre exemples défile en fond, avec du grain ;
- trois intertitres apparaissent l'un après l'autre depuis le flou ;
- « COMME UN FILM. » s'affiche en très grand, les lettres remplies par une photo en mouvement ;
- les bandes se rouvrent.

### Autres
- **Titres** : parallaxe légère au défilement.
- **Méthode** : parcours en quatre étapes piloté par le défilement. La bille glisse d'étape en étape, un grand chiffre défile ; on peut cliquer sur une étape pour y aller.
- **Contact** : le bloc bleu arrive avec des coins arrondis puis s'élargit jusqu'à remplir l'écran.
- **Référencement et partage** : description, balises Open Graph (image `images/og.jpg`), données structurées `ProfessionalService`, icônes, `robots.txt` et `sitemap.xml`.
- **Défilement doux** (Lenis) sur tout le site, y compris pour les liens du menu.

### Trois pôles, opérations et brief (script « v4 »)
- **Design** : une affiche faite de six formes (ronds, aplats, « Aa », « NMD ») passe d'une composition à l'autre toutes les 4 secondes, ou au clic sur l'affiche ou sur « Recomposer ». Les compositions sont dans le tableau `L`.
- **3D** : un petit atelier de modélisation en WebGL (lancer de rayons dans un seul shader). Quatre formes (`FORMS` : Bille, Flacon, Galet, Bague) à choisir avec les boutons ; sans action du visiteur, l'objet passe seul à la suivante toutes les 5 secondes. À chaque changement, le rendu bleu se retire, l'objet se transforme en argile, puis une ligne de rendu le balaie de bas en haut avec un compteur « Rendu N % ». On le fait tourner en glissant, ou avec les flèches une fois sélectionné (touche Tab). Le rendu ne tourne que lorsque l'objet est à l'écran.
- **Web** : un faux site (Maison Rivage) et un téléphone (Braise) dont les pages défilent avec la page.
- **Roue des opérations** : six mécaniques (`OPS`) ; la roue s'arrête sur l'une d'elles et le texte à côté la décrit (annoncé aux lecteurs d'écran). Le bouton garde le focus pendant que la roue tourne.
- **Brief** : trois groupes (« Votre projet », « Votre objectif », « Votre calendrier ») ; les cases cochées écrivent une phrase (« Je souhaite… »). Le grand titre du contact et celui de la fenêtre de rendez-vous suivent le projet coché : « Parlons de votre boutique. », « … de votre marque. », « … de votre projet. » si plusieurs cases sont cochées (table `WORD`). Le titre rétrécit si le mot ne tient pas dans l'écran. Elle peut être copiée, et elle est transmise à Calendly (voir plus bas).
- En mode « Animations douces », l'affiche ne change qu'au clic, l'objet 3D ne tourne qu'à la main et change de forme sans transition, et la roue tourne en moins d'une seconde.

## Licences et crédits

- **GSAP et ScrollTrigger** : licence standard gratuite de GSAP, usage commercial autorisé.
- **Lenis** : licence MIT.
- **Photos** : Unsplash, licence Unsplash (gratuite, usage commercial autorisé, crédit non obligatoire). Identifiants des photos :

| Fichier | Photo Unsplash |
|---|---|
| rivage-jour.webp | 1790276319417-e60d4a865351 |
| rivage-soir.webp | 1593940372351-f80a6684d8c4 |
| oued-facade.webp | 1777157788602-f3d89f251be5 |
| oued-brique.webp | 1762967028955-d7f562233d2d |
| braise-feu.webp | 1681087553658-8d8e4b7e4981 |
| braise-poulpe.webp | 1561864030-767a4b8cd01f |
| braise-agneau.webp | 1558030089-02acba3c214e |
| zephyr-arche.webp | 1758621664490-d144666a1488 |
| zephyr-patio.webp | 1565020244281-fe53df7df170 |

Les marques des exemples (Maison Rivage, OUED architectes, Braise, Dar Zéphyr) sont fictives.

## Prise de rendez-vous (Calendly)

Les 4 boutons de contact (« Parlons-en », « Démarrer un projet », « Parlons du vôtre », « Réserver un créneau ») portent l’attribut `data-book`. Ils ouvrent une fenêtre aux couleurs du site (`<dialog id="book">`) qui affiche l’agenda Calendly.

- **Activer :** mettre le lien Calendly dans `data-url` de `<dialog id="book">`, par exemple `data-url="https://calendly.com/votre-nom/30min"`.
- **Sans lien :** les boutons gardent leur adresse d’origine (`nmdstudio.fr/contact.html`).
- L’agenda n’est chargé qu’à la première ouverture : aucun script ni cookie Calendly sur la page avant le clic.
- Si le visiteur a composé un brief, il est transmis comme réponse à la **première question** du rendez-vous Calendly (paramètre `a1`). Pour le recevoir, ajouter dans Calendly une question du type « Votre projet en quelques mots ».
- Après une réservation, Calendly prévient la page et la fenêtre affiche « À très vite. ».
- Fermeture : bouton ×, touche Échap ou clic hors de la fenêtre. Le défilement doux (Lenis) est mis en pause tant qu’elle est ouverte.

## Intro : une fois par visite

- L'intro (billes, logo, compteur) dure environ 3,6 s au premier passage (vitesse x1,6, compteur de 0,9 s). Un tap la raccourcit.
- Elle ne joue qu'une fois par onglet (`sessionStorage`, clé `nmd-intro-vu`). Un rechargement ou un retour sur l'accueil ouvre le site directement. Le bouton « rejouer » force l'intro complète.
- Une fois l'intro levée, une pastille « Bonjour / Bon après-midi / Bonsoir. Il est 8 h 32 à Casablanca. » apparaît quelques secondes (fonction `welcome`, heure du fuseau Africa/Casablanca).
- Idées de réglages du skill preloaders-site-premium appliquées : une fois par visite, durée courte, jamais bloquant.

</details>
