# NMD Studio — site vitrine

Site vitrine d'un studio web basé à Casablanca : sites immersifs sur mesure, pour chaque métier.
Identité : noir, blanc et bleu (`--a: #3050F0`, bleu clair `--a-k: #6F86FF`).
Polices : Archivo (grands titres), Inter (texte courant), Fraunces (exemples Maison Rivage et Braise).

## Contenu de l'archive

```
NMD-STUDIO/
├── index.html            Toute la page : HTML, CSS (une balise <style>) et JavaScript (deux balises <script>)
├── vendor/               Librairies d'animation, hébergées avec le site
│   ├── gsap.min.js           GSAP 3.15.1
│   ├── ScrollTrigger.min.js  Module de GSAP pour les animations au défilement
│   ├── lenis.min.js          Lenis 1.3.30, défilement doux
│   └── lenis.css             Styles requis par Lenis
├── images/               9 photos (WebP, 2000 px de large) pour les 4 exemples et l'accueil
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

Envoyer `index.html` **avec** les dossiers `vendor/` et `images/`, en gardant la même arborescence. Les polices viennent de Google Fonts (connexion internet requise).

## Architecture de la page

Tout est dans `index.html`. Le CSS est organisé en couches successives : chaque bloc commenté (`/* ===== ... ===== */`) reprend ou affine les précédents. Le dernier bloc d'une même règle l'emporte.

### Sections, dans l'ordre de la page

| Élément | Identifiant | Rôle |
|---|---|---|
| Intro | `#intro` | Écran d'ouverture animé (canvas `#icv`) |
| En-tête | `#hd` | Navigation fixe : Exemples, Savoir-faire, Méthode, Parlons-en |
| Accueil | `#top` | Bande-annonce des exemples, logo, promesse, mot qui change, boutons |
| Pourquoi | `#pourquoi` | Pourquoi un site sur mesure |
| Exemples | `#simulations` | Quatre faux sites clients, joués au défilement |
| Séquence cinéma | `#seq` | « Alors nous dessinons des sites qui se traversent comme un film. » |
| Savoir-faire | `#savoir-faire` | Les sept savoir-faire |
| Méthode | `#methode` | Le parcours en quatre étapes |
| Contact | `#end` | « Parlons de votre site », bouton « Réserver un créneau » |
| Pied de page | `footer` | Réglage des animations (`#tog`) et « Revoir l'intro » |

### JavaScript

- **Premier `<script>`** (le principal) : intro, mot qui change, bande-annonce de l'accueil, fil bleu, logo réduit, parcours Méthode, séquence cinéma et scènes des exemples (`CASES.rivage`, `CASES.oued`, `CASES.braise`, `CASES.zephyr`).
- **Second `<script>`** (en fin de page) : branche Lenis sur `gsap.ticker`, crée les déclencheurs ScrollTrigger (parallaxe des titres, rideau de la section contact, épinglage des exemples) et transmet à chaque exemple son avancement de 0 à 1.

Fonctions utiles définies dans le script principal : `$` / `$$` (sélecteurs), `clamp`, `go(y)` (défilement, qui passe par Lenis quand il est actif).

### Animations complètes et animations douces

L'attribut `data-motion` sur `<html>` vaut `full` ou `soft`. Il se règle avec les boutons « Complètes » et « Douces » du pied de page, et se met de lui-même sur `soft` quand l'appareil demande moins de mouvement.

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
- **Mot qui change** : « Un seul interlocuteur pour votre… » suivi de sept savoir-faire, qui apparaissent tour à tour avec quatre effets (machine à écrire, fondu, lueur, étincelle).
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
- **Défilement doux** (Lenis) sur tout le site, y compris pour les liens du menu.

### Code présent mais désactivé
L'ancienne « éclosion » WebGL et la « fumée de lumière » de l'accueil sont encore dans le script principal, mais désactivées (`if(false){...}` et `FX=null`). Elles ont été remplacées par la bande-annonce et peuvent être supprimées pour alléger le fichier.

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
- Après une réservation, Calendly prévient la page et la fenêtre affiche « À très vite. ».
- Fermeture : bouton ×, touche Échap ou clic hors de la fenêtre. Le défilement doux (Lenis) est mis en pause tant qu’elle est ouverte.
