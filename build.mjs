// Génère les pages statiques du site L'Arbre à Pain.
// Usage : node build.mjs   (aucune dépendance)
import { writeFileSync, mkdirSync } from "node:fs";

/* ------------------------------------------------------------------ */
/* À COMPLÉTER avec le client                                          */
/* ------------------------------------------------------------------ */
const SITE = {
  nom: "L'Arbre à Pain",
  ville: "Mimet",
  villes: "Mimet et Aix-en-Provence",
  region: "Bouches-du-Rhône",
  instagram: "https://www.instagram.com/boulangerie_l_arbre_a_pain/",
  instagramChef: "", // lien Instagram de Béchir Hamed
  telephone: "", // ex. "04 42 00 00 00"
  email: "", // adresse qui reçoit les demandes de devis
  adresse: "", // rue + code postal
  horaires: "", // ex. "Du mardi au dimanche, 6h30 à 19h30"
  domaine: "", // ex. "https://www.arbreapain.fr"
};

/* ------------------------------------------------------------------ */
/* Headers de saison (accueil)                                         */
/* ------------------------------------------------------------------ */
// En dehors de ces périodes, l'accueil garde son header classique.
// Les dates sont calculées chaque année dans saisonsClient() (Pâques,
// fête des mères et fête des pères changent de date tous les ans).
// Aperçu : index.html?saison=noel (ou galette, valentin, paques, meres,
// peres, halloween, nouvel-an, classique).
// Visuels : assets/media/saisons/<nom>.webp, sujet à droite, gauche libre.
// Dans un titre, "\\n" marque le retour à la ligne.
// ton = "clair" (fond crème, texte foncé) ou "sombre" (fond chocolat, texte clair).
const SAISONS = [
  { id: "galette", // 1er au 31 janvier
    titre: "Le temps\ndes rois",
    chapo: "Galettes feuilletées et brioches des rois, façonnées chaque matin au fournil. Pensez à réserver la vôtre.",
    cta: ["Réserver ma galette", "contact.html"],
    images: [["galette-1", "clair", "Galette des rois à la frangipane, une part coupée, et sa couronne dorée"], ["galette-2", "sombre", "Brioche des rois aux fruits confits et petite galette feuilletée"]] },
  { id: "valentin", // 1er au 14 février
    titre: "Un dessert\npour deux",
    chapo: `Entremets à partager et douceurs à offrir pour le 14 février. Sur commande, à ${SITE.villes}.`,
    cta: ["Commander pour le 14", "contact.html"],
    images: [["saint-valentin-1", "clair", "Entremets en forme de cœur au glaçage rouge, framboises et pétales de rose"], ["saint-valentin-2", "sombre", "Deux pâtisseries individuelles, framboise et chocolat, près d'une rose rouge"]] },
  { id: "paques", // de 20 jours avant Pâques au lundi de Pâques
    titre: "Pâques\ntout chocolat",
    chapo: "Œufs, cloches et entremets de fête, moulés et garnis à la main dans notre atelier.",
    cta: ["Commander pour Pâques", "contact.html"],
    images: [["paques-1", "clair", "Œufs de Pâques en chocolat noir, lait et blanc"], ["paques-2", "sombre", "Entremets de Pâques en forme de nid garni de petits œufs"]] },
  { id: "meres", // les 2 semaines avant la fête des mères
    titre: "Pour elle,\nen douceur",
    chapo: "Entremets fleuris et coffrets de pâtisseries fines à offrir pour la fête des mères.",
    cta: ["Commander son dessert", "contact.html"],
    images: [["fete-des-meres-1", "clair", "Entremets rose décoré de fleurs et de framboises, près d'une pivoine"], ["fete-des-meres-2", "clair", "Coffret de petites pâtisseries fines avec un bouquet de fleurs blanches"]] },
  { id: "peres", // les 2 semaines avant la fête des pères
    titre: "Le dessert\nde papa",
    chapo: "Chocolat intense, noisette et praliné : des desserts de caractère pour la fête des pères.",
    cta: ["Commander son dessert", "contact.html"],
    images: [["fete-des-peres-1", "sombre", "Entremets chocolat noisette décoré de noisettes caramélisées"], ["fete-des-peres-2", "clair", "Tarte au chocolat noir, une part coupée, grains de café et fèves de cacao"]] },
  { id: "halloween", // 15 au 31 octobre
    titre: "Douceurs\nd'automne",
    chapo: "Potiron, épices et chocolat noir. L'automne s'invite en vitrine, avec quelques surprises pour Halloween.",
    cta: ["Voir les trompe-l'œil", "trompe-l-oeil.html"],
    images: [["halloween-1", "sombre", "Pâtisseries en forme de petites citrouilles, l'une coupée en deux"], ["halloween-2", "clair", "Tartelettes potiron et chocolat, l'une décorée d'une toile d'araignée"]] },
  { id: "noel", // 20 novembre au 25 décembre
    titre: "Les bûches\nde Noël",
    chapo: "Bûches de création, pains de fête et pièces à partager. Les commandes de Noël sont ouvertes.",
    cta: ["Commander ma bûche", "contact.html"],
    images: [["noel-1", "sombre", "Bûche de Noël au chocolat, branche de sapin et boules dorées"], ["noel-2", "clair", "Bûche de Noël vanille et marron, pain de fête aux fruits secs"]] },
  { id: "nouvel-an", // 26 au 31 décembre
    titre: "Finir l'année\nen beauté",
    chapo: "Entremets de réveillon et pièces cocktail, sucrées et salées, pour recevoir le 31.",
    cta: ["Commander pour le 31", "contact.html"],
    images: [["nouvel-an-1", "sombre", "Entremets de réveillon noir et or, deux coupes de champagne"], ["nouvel-an-2", "clair", "Plateau de pièces cocktail sucrées et salées"]] },
];

// Code exécuté dans le navigateur, juste après le header de l'accueil.
function saisonsClient(S) {
  var sec = document.querySelector(".affiche--accueil");
  if (!sec) return;
  var d = new Date(), y = d.getFullYear();
  var J = function (m, j) { return new Date(y, m - 1, j); };
  var plus = function (dt, n) { var x = new Date(dt); x.setDate(x.getDate() + n); return x; };
  var dimanche = function (m, rang) { // rang 1, 2, 3... ou -1 pour le dernier du mois
    if (rang < 0) { var f = new Date(y, m, 0); return plus(f, -f.getDay()); }
    var p = J(m, 1); return plus(p, ((7 - p.getDay()) % 7) + 7 * (rang - 1));
  };
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  var l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  var paques = J(Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
  var meres = dimanche(5, -1);
  if (+meres === +plus(paques, 49)) meres = dimanche(6, 1); // repoussée si Pentecôte
  var peres = dimanche(6, 3);
  var bornes = {
    "galette": [J(1, 1), J(1, 31)],
    "valentin": [J(2, 1), J(2, 14)],
    "paques": [plus(paques, -20), plus(paques, 1)],
    "meres": [plus(meres, -14), meres],
    "peres": [plus(peres, -13), peres],
    "halloween": [J(10, 15), J(10, 31)],
    "noel": [J(11, 20), J(12, 25)],
    "nouvel-an": [J(12, 26), J(12, 31)]
  };
  var auj = J(d.getMonth() + 1, d.getDate());
  var force = (location.search.match(/[?&]saison=([a-z-]+)/) || [])[1];
  var s = null;
  S.forEach(function (x) {
    var p = bornes[x.id];
    if (!s && (force ? x.id === force : p && auj >= p[0] && auj <= p[1])) s = x;
  });
  if (!s) return;

  var cadre = sec.querySelector(".affiche__cadre");
  cadre.textContent = "";
  var imgs = s.images.map(function (im, i) {
    var el = new Image();
    el.setAttribute("data-ton", im[1]);
    el.alt = im[2];
    if (!i) { el.className = "is-visible"; el.fetchPriority = "high"; }
    el.src = "assets/media/saisons/" + im[0] + ".webp";
    cadre.appendChild(el);
    return el;
  });
  sec.classList.add("affiche--saison");
  sec.setAttribute("data-saison", s.id);
  var ton = function (el) { sec.classList.toggle("is-clair", el.getAttribute("data-ton") === "clair"); };
  ton(imgs[0]);
  var h1 = sec.querySelector("h1");
  h1.textContent = "";
  h1.style.maxWidth = "none";
  s.titre.split("\n").forEach(function (ligne, i) {
    if (i) h1.appendChild(document.createElement("br"));
    h1.appendChild(document.createTextNode(ligne));
  });
  sec.querySelector(".chapo").textContent = s.chapo;
  var actions = sec.querySelector(".appel__actions");
  actions.textContent = "";
  [[s.cta[0], s.cta[1], "btn btn--clair"], ["Découvrir la boutique", "boutique.html", "btn btn--trait"]].forEach(function (t) {
    var lien = document.createElement("a");
    lien.className = t[2]; lien.href = t[1]; lien.textContent = t[0];
    actions.appendChild(lien);
  });

  if (imgs.length < 2 || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var n = 0;
  setInterval(function () {
    if (document.hidden) return;
    imgs[n].classList.remove("is-visible");
    n = (n + 1) % imgs.length;
    imgs[n].classList.add("is-visible");
    ton(imgs[n]);
  }, 7000);
}
const scriptSaisons = `<script>(${saisonsClient.toString()})(${JSON.stringify(SAISONS).replace(/</g, "\\u003c")})</script>`;

/* ------------------------------------------------------------------ */
/* Photos (Unsplash, licence libre). À remplacer par celles du client. */
/* ------------------------------------------------------------------ */
const U = (id, w = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
const P = {
  dressage: ["1705917893049-157904c1182d", "Gros plan sur des mains qui décorent un dessert"],
  pince: ["1775513153018-0c7ac7899751", "Dressage minutieux à la pince"],
  vitrine: ["1710077717714-976db5604dd7", "Table couverte de pâtisseries fines"],
  tartes: ["1583338917451-face2751d8d5", "Vitrine de tartes aux fruits et gâteaux au chocolat"],
  croissants: ["1623334044303-241021148842", "Croissants dorés sur une table"],
  viennoiseries: ["1597528662465-55ece5734101", "Croissants et pains au chocolat avec ustensiles"],
  entremets: ["1541781622821-8af65b6b449f", "Entremets rond et sa crème"],
  cerises: ["1541781471917-c9644881afdf", "Gâteau aux cerises"],
  chocolat: ["1541781304420-38fd3dd748ac", "Gâteau au chocolat"],
  tranche: ["1541780509360-54c0e068c099", "Gâteau glacé blanc, tranché"],
  cuillere: ["1541781550486-81b7a2328578", "Pâtisserie à la crème et sa cuillère"],
  tablette: ["1541779859250-7c67d623e4da", "Tablette de chocolat et bocaux"],
  citrons: ["1652282565239-449a2ee8c558", "Citrons frais"],
  beurre: ["1588467850695-a898367ce465", "Farine, œufs et beurre sur un torchon"],
  farine: ["1576186726580-a816e8b12896", "Farine et œufs"],
  fouet: ["1540660290370-8aa90e451e8a", "Saladier, œufs, farine et fouet"],
  pains: ["1509440159596-0249088772ff", "Pains de campagne et épis de blé"],
  miche: ["1567042661848-7161ce446f85", "Miche de pain tenue à la main"],
  levain: ["1767065888377-e5ffb4e39645", "Pain au levain sur une planche"],
  buffet: ["1719512037593-ff130a27903a", "Table de desserts fleurie"],
  reception: ["1780586383003-7a8bb9375ae9", "Table de desserts élégante avec pièce montée"],
  plateaux: ["1561940329-7382e6704231", "Pâtisseries assorties sur plateaux"],
  noisettes: ["1776267890138-bf9d8c9ac67f", "Coupes de fruits secs"],
  fraises: ["1588467850140-763664599b53", "Fraises fraîches dans un bol"],
};
const media = (f, alt, forme = "paysage", extra = "", r = "") => `<figure class="ph ph--${forme} ${extra}" data-legende="${alt}"><img src="${r}assets/media/${f}" alt="${alt}" loading="lazy" decoding="async"></figure>`;
const photo = (cle, forme = "paysage", extra = "", w = 1400) => {
  const [id, alt] = P[cle];
  return `<figure class="ph ph--${forme} ${extra}" data-legende="${alt}"><img src="${U(id, w)}" alt="${alt}" loading="lazy" decoding="async"></figure>`;
};

/* ------------------------------------------------------------------ */
/* Trompe-l'œil : photos détourées (assets/trompe/<nom>.webp)          */
/* Version coupée en deux : assets/trompe/coupe/<nom>.png (ou .webp).  */
/* Tant que le fichier coupé n'existe pas, le clic est désactivé.      */
/* ------------------------------------------------------------------ */
const NOMS = { "poire-jaune": "poire jaune", "poire-verte": "poire verte", noix: "noix", "fruit-rouge": "fruit rouge", peche: "pêche", cacahuete: "cacahuète", vanille: "vanille", abricot: "abricot", fraise: "fraise" };
function fruit(nom, { clic = false, cls = "", r = "", deco = false } = {}) {
  const alt = deco ? "" : `Trompe-l'œil ${NOMS[nom]}`;
  const coupe = deco ? "" : `<img class="fruit__coupe" src="${r}assets/trompe/coupe/${nom}.webp" alt="" aria-hidden="true">`;
  const attrs = clic ? ` role="button" tabindex="0" aria-pressed="false" aria-label="Couper le trompe-l'œil ${NOMS[nom]}" data-curseur="Couper"` : "";
  return `<div class="fruit ${clic ? "fruit--clic" : ""} ${cls}"${attrs}>${coupe}<img class="fruit__entier" src="${r}assets/trompe/${nom}.webp" alt="${alt}" width="840" height="840"${deco ? ' aria-hidden="true"' : ""}><i class="fruit__lame" aria-hidden="true"></i></div>`;
}

/* ------------------------------------------------------------------ */
/* Gabarit                                                             */
/* ------------------------------------------------------------------ */
const logo = (r) => `<span class="pastille"><img src="${r}assets/img/logo.png" alt="" width="414" height="414"></span>`;
const marque = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c7 0 12 5 12 11 0 2-.5 3.6-1.4 5 2.7 1.4 4.400 4 4.400 7 0 5-4.500 8-10 8h-2v3h-6v-3h-2C9.500 34 5 31 5 26c0-3 1.700-5.600 4.400-7C8.500 17.600 8 16 8 14 8 8 13 3 20 3Z" fill="#B4472A"/><path d="M20 12v20M20 18l-5-4M20 23l6-5M20 28l-5-4" fill="none" stroke="#EBD49A" stroke-width="2" stroke-linecap="round"/></svg>`;
const NAV = [
  ["trompe-l-oeil.html", "Trompe-l'œil"],
  ["evenements.html", "Événements"],
  ["boutique.html", "La boutique"],
  ["equipe.html", "L'équipe"],
  ["ingredients.html", "Ingrédients"],
  ["journal.html", "Recettes"],
];

function page({ fichier, titre, description, corps, racine = "", courant = "" }) {
  const r = racine;
  const liens = NAV.map(([h, t]) => `<a href="${r}${h}"${h === courant ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const tel = SITE.telephone ? `<li><a href="tel:${SITE.telephone.replace(/\s/g, "")}">${SITE.telephone}</a></li>` : "";
  const ld = {
    "@context": "https://schema.org", "@type": "Bakery", name: SITE.nom,
    description: "Pâtisserie fine, trompe-l'œil et boulangerie artisanale à Mimet.",
    address: { "@type": "PostalAddress", addressLocality: SITE.ville, addressRegion: SITE.region, addressCountry: "FR", ...(SITE.adresse ? { streetAddress: SITE.adresse } : {}) },
    ...(SITE.telephone ? { telephone: SITE.telephone } : {}), sameAs: [SITE.instagram],
  };
  const html = `<!doctype html>
<html lang="fr" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titre}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#B4472A">
<meta property="og:title" content="${titre}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<link rel="icon" href="${r}assets/img/logo.png" type="image/png">
<link rel="preload" href="${r}assets/fonts/instrument-serif-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="stylesheet" href="${r}assets/css/style.css?v=2">
<script>document.documentElement.className="js"</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="rideau" aria-hidden="true">${logo(r)}</div>
<i class="curseur" aria-hidden="true"></i>
<header class="tete">
  <a class="logo" href="${r}index.html" aria-label="${SITE.nom}, accueil">${logo(r)}<span>L'Arbre à Pain</span></a>
  <nav class="nav" aria-label="Navigation principale">${liens}</nav>
  <a class="btn" href="${r}contact.html">Demander un devis</a>
  <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span></button>
</header>
<nav class="volet" aria-label="Menu">${liens}<a href="${r}contact.html">Demander un devis</a></nav>
<main>
${corps}
</main>
<footer class="pied">
  <div class="wrap pied__grille">
    <div class="pile-texte">
      <span class="pastille pastille--xl"><img src="${r}assets/img/logo.png" alt="Logo L'Arbre à Pain, boulangerie et pâtisserie" width="414" height="414" loading="lazy"></span>
      <p class="titre titre--m">Le pain du matin, l'illusion du dessert.</p>
      <p class="note">Boulangerie, pâtisserie fine et trompe-l'œil à ${SITE.villes}.</p>
    </div>
    <div><h2>La maison</h2><ul>${NAV.map(([h, t]) => `<li><a href="${r}${h}">${t}</a></li>`).join("")}</ul></div>
    <div><h2>Nous trouver</h2><ul>
      <li>${SITE.adresse || SITE.villes}</li>
      ${SITE.horaires ? `<li>${SITE.horaires}</li>` : ""}${tel}
      <li><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a></li>
      <li><a href="${r}contact.html">Demander un devis</a></li>
    </ul></div>
  </div>
  <p class="pied__mot" aria-hidden="true">L'Arbre à Pain</p>
  <div class="wrap pied__bas"><span>© ${new Date().getFullYear()} ${SITE.nom}</span><a href="${r}mentions-legales.html">Mentions légales</a><span>Fait par <a href="https://acco-lab.fr" target="_blank" rel="noopener">Acco-lab</a></span></div>
</footer>
<script src="${r}assets/vendor/gsap.min.js" defer></script>
<script src="${r}assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="${r}assets/vendor/lenis.min.js" defer></script>
<script src="${r}assets/js/main.js" defer></script>
</body>
</html>`;
  writeFileSync(new URL(fichier, import.meta.url), html);
}

const appel = (titre, texte, r = "") => `<section class="appel plein">
  <div class="wrap">
    <h2 class="titre titre--l" data-monte>${titre}</h2>
    <p class="chapo" style="margin:28px auto 0">${texte}</p>
    <div class="appel__actions"><a class="btn btn--clair" href="${r}contact.html">Demander un devis</a><a class="btn btn--trait" href="${SITE.instagram}" target="_blank" rel="noopener">Voir les créations sur Instagram</a></div>
  </div>
</section>`;
const entree = ({ titre, chapo, fond = "fond-terre", f = "" }) => `<section class="entree plein ${fond}">
  <div class="wrap"><h1 class="titre titre--xl" data-monte>${titre}</h1><p class="chapo">${chapo}</p></div>
  ${f ? fruit(f, { cls: "entree__fruit", deco: true }) : ""}
</section>`;

/* ------------------------------------------------------------------ */
/* Mur de réalisations : trois bandes verticales en défilement infini  */
/* ------------------------------------------------------------------ */
function mur({ id, titre, chapo, dossier, items, bouton = "Voir plus de réalisations sur Instagram", fond = "" }) {
  const formes = ["4/5", "3/4", "9/14", "1/1", "4/5", "9/13"];
  const tuile = ([f, alt], i, clone) => {
    const extra = clone ? ' data-clone aria-hidden="true"' : "";
    const sig = `<figcaption><span class="pastille"><img src="assets/img/logo.png" alt="" width="414" height="414" loading="lazy"></span><span><strong>L'Arbre à Pain</strong><em>${alt}</em></span></figcaption>`;
    if (f.startsWith("v:")) { const [, v, p] = f.split(":"); return `<figure class="tuile tuile--video" style="aspect-ratio:9/14" data-i="${i}" data-titre="${alt}"${extra}><video src="${dossier}/${v}" poster="${dossier}/${p}" muted loop playsinline preload="none"${clone ? "" : ` aria-label="${alt}"`}></video><span class="tuile__badge">Vidéo</span>${sig}</figure>`; }
    return `<figure class="tuile" style="aspect-ratio:${formes[i % formes.length]}" data-i="${i}" data-titre="${alt}"${extra}><img src="${dossier}/${f}" alt="${clone ? "" : alt}" loading="lazy" decoding="async">${sig}</figure>`;
  };
  const cols = [[], [], []];
  items.forEach((r, i) => cols[i % 3].push([r, i]));
  const bandes = cols.map((c, k) => `<div class="mur__col${k === 1 ? " mur__col--bas" : ""}" style="--duree:${[62, 74, 68][k]}s"><div class="mur__piste">${c.map(([r, i]) => tuile(r, i, false)).join("")}${c.map(([r, i]) => tuile(r, i, true)).join("")}</div></div>`).join("");
  return `<section class="bloc realisations ${fond}" id="${id}" aria-labelledby="t-${id}">
  <div class="wrap">
    <div class="duo" style="align-items:end;margin-bottom:clamp(30px,5vw,70px)">
      <h2 class="titre titre--l" id="t-${id}" data-monte>${titre}</h2>
      <p class="chapo">${chapo}</p>
    </div>
    <div class="mur" data-mur>${bandes}</div>
    <div class="mur__actions"><a class="btn" href="${SITE.instagram}" target="_blank" rel="noopener">${bouton}</a></div>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ */
/* Contenus                                                            */
/* ------------------------------------------------------------------ */
// Les neuf créations de la maison. 5e champ : composition, à compléter avec le client (vide = phrase générique).
const CREATIONS = [
  ["poire-jaune", "#F3D36B", "La poire jaune", "Une robe jaune vif, une queue brune et quelques taches de soleil, comme sur l'arbre.", ""],
  ["poire-verte", "#C3D38B", "La poire verte", "Verte, lisse et brillante, avec ce galbe qu'on ne confond avec rien d'autre.", ""],
  ["noix", "#D8BC9E", "La noix", "Une coque brune et ridée, luisante comme si on venait de la cirer.", ""],
  ["fruit-rouge", "#E4A7B8", "Le fruit rouge", "Une sphère pourpre, perlée de gouttes, tendue comme une peau de cerise.", ""],
  ["peche", "#F8C6B4", "La pêche", "Un velours rose poudré que l'on a envie de toucher avant de goûter.", ""],
  ["cacahuete", "#EAD9A8", "La cacahuète", "Deux bosses, une coque gaufrée, la couleur exacte de l'apéritif.", ""],
  ["vanille", "#D2C6B6", "La vanille", "Une gousse noire et charnue, piquée de grains, plus vraie que l'épice.", ""],
  ["abricot", "#F8CB92", "L'abricot", "Un dégradé d'orange et de rouge, un sillon, un noyau qui pointe.", ""],
  ["fraise", "#F1A8A0", "La fraise", "Rouge laqué, akènes en relief et collerette verte : il ne manque que le parfum.", ""],
];
const GENERIQUE = "Sous le velours : une coque fine, une mousse légère et un cœur qui surprend à la découpe.";

const RECETTES = [
  {
    slug: "citron-trompe-l-oeil-maison", titre: "Un citron en trompe-l'œil à la maison", temps: "2 h de préparation, une nuit au froid", photo: "citrons",
    resume: "La version accessible de nos trompe-l'œil : un moule, une mousse, une coque fine.",
    intro: "Le trompe-l'œil demande de la patience plus que du matériel. Avec un moule demi-sphère et un thermomètre, on obtient déjà un résultat qui fait hésiter les invités.",
    ingredients: ["3 citrons jaunes non traités", "150 g de sucre", "3 œufs", "120 g de beurre", "4 g de gélatine", "250 g de crème entière bien froide", "200 g de chocolat blanc", "60 g de beurre de cacao", "Colorant jaune liposoluble", "6 disques de biscuit amande"],
    etapes: [
      "Préparez le crémeux. Chauffez le jus et les zestes de citron avec le sucre et les œufs en fouettant jusqu'à 82 °C. Hors du feu, ajoutez la gélatine réhydratée puis le beurre en morceaux. Mixez et laissez refroidir.",
      "Coulez un tiers du crémeux dans de petits moules pour former les cœurs. Placez-les au congélateur une heure.",
      "Montez la crème en chantilly souple et incorporez-la délicatement au reste du crémeux tiédi à 25 °C.",
      "Remplissez les moules demi-sphère aux deux tiers, enfoncez un cœur congelé, couvrez de mousse et fermez avec un disque de biscuit. Congelez une nuit.",
      "Assemblez les demi-sphères deux par deux en étirant légèrement une extrémité pour former la pointe du citron.",
      "Fondez le chocolat blanc et le beurre de cacao à 40 °C avec le colorant. Trempez chaque citron encore congelé, égouttez, puis tapotez la surface avec une brosse propre pour créer le grain de la peau.",
      "Laissez revenir quatre heures au réfrigérateur avant de servir.",
    ],
    astuce: "Le grain de la peau fait tout. Tapotez la coque quand elle vient de figer, ni avant, ni après.",
  },
  {
    slug: "pate-sablee-qui-ne-retracte-pas", titre: "La pâte sablée qui ne se rétracte pas", temps: "20 min de préparation, 2 h de repos", photo: "beurre",
    resume: "Trois gestes simples pour des fonds de tarte nets, droits et bien dorés.",
    intro: "Une pâte qui rétrécit à la cuisson est une pâte que l'on a trop travaillée ou pas assez reposée. La recette compte moins que le geste.",
    ingredients: ["250 g de farine T55", "150 g de beurre froid", "95 g de sucre glace", "30 g de poudre d'amande", "1 œuf", "2 g de sel fin"],
    etapes: [
      "Sablez la farine, le sucre glace, la poudre d'amande et le sel avec le beurre froid coupé en dés, du bout des doigts, jusqu'à obtenir une texture de sable.",
      "Ajoutez l'œuf et mélangez juste assez pour former une boule. Dès que la pâte se tient, arrêtez.",
      "Étalez entre deux feuilles de papier cuisson sur 3 mm d'épaisseur. Réservez une heure au froid, à plat.",
      "Foncez le cercle sans étirer la pâte : on la pose, on la pousse dans l'angle, on ne tire jamais dessus.",
      "Remettez au froid une heure, ou vingt minutes au congélateur. Enfournez bien froid à 160 °C pendant 20 à 25 minutes.",
    ],
    astuce: "Un cercle perforé posé sur un tapis micro-perforé évite les billes de cuisson et donne un fond parfaitement plat.",
  },
  {
    slug: "ganache-montee-vanille", titre: "La ganache montée vanille, base de tous nos décors", temps: "15 min de préparation, 12 h de repos", photo: "cuillere",
    resume: "Souple, lisse, qui tient à la poche : la crème que l'on prépare la veille.",
    intro: "La ganache montée est plus stable qu'une chantilly et plus légère qu'une crème au beurre. Son seul secret est le temps de repos.",
    ingredients: ["400 g de crème entière à 35 % de matière grasse", "110 g de chocolat blanc de couverture", "1 gousse de vanille", "2 g de gélatine"],
    etapes: [
      "Chauffez 130 g de crème avec la gousse de vanille fendue et grattée. Laissez infuser dix minutes à couvert.",
      "Réchauffez, ajoutez la gélatine réhydratée, puis versez en trois fois sur le chocolat blanc en mélangeant du centre vers l'extérieur.",
      "Ajoutez les 270 g de crème froide restants et mixez sans incorporer d'air.",
      "Filmez au contact et réservez douze heures au réfrigérateur.",
      "Fouettez à vitesse moyenne jusqu'à ce que la crème forme un bec souple. Arrêtez-vous tôt : elle continue de se raffermir dans la poche.",
    ],
    astuce: "Si la ganache graine, elle a été trop fouettée. Ajoutez une cuillère de crème liquide froide et lissez à la maryse.",
  },
];

// En-tête animé (la poire passe sous la lame), utilisé par la page trompe-l'œil.
const hero = () => `<section class="hero plein" aria-label="Présentation">
  <div class="hero__scene">
    <div class="hero__titres">
      <h1 class="titre titre--xl hero__t1"><span class="masque"><span class="ligne">Ceci n'est</span></span><span class="masque"><span class="ligne">pas <span class="barre">une poire.</span></span></span></h1>
      <p class="titre titre--xl hero__t2" aria-hidden="true">C'est une pâtisserie.</p>
    </div>
    <div class="hero__fruit">
      ${fruit("poire-jaune")}
      <div class="hero__etiquettes" aria-hidden="true">
        <span class="etiquette" style="--x:56;--y:27;--l:30"><i></i><b>le velours</b></span>
        <span class="etiquette" style="--x:70;--y:46;--l:16"><i></i><b>la mousse</b></span>
        <span class="etiquette" style="--x:52;--y:59;--l:34"><i></i><b>le cœur</b></span>
        <span class="etiquette etiquette--g" style="--x:17.500;--y:60;--l:12"><i></i><b>la coque</b></span>
      </div>
    </div>
    <div class="hero__bas">
      <p>Pâtisserie fine, trompe-l'œil et boulangerie artisanale à ${SITE.villes}. Vingt-huit ans de métier derrière chaque création.</p>
      <span class="hero__defile"><i></i>Faites défiler pour couper</span>
    </div>
  </div>
</section>`;

/* ------------------------------------------------------------------ */
/* Accueil                                                             */
/* ------------------------------------------------------------------ */
page({
  fichier: "index.html",
  titre: "L'Arbre à Pain, pâtisserie fine et trompe-l'œil à Mimet",
  description: "Pâtisserie premium à Mimet : trompe-l'œil plus vrais que nature, pièces fines pour vos événements, boulangerie et pâtisserie traditionnelle. 28 ans d'expérience.",
  corps: `
<section class="affiche affiche--accueil plein">
  <div class="affiche__cadre"><img data-zoom src="assets/media/hero-accueil.jpg" alt="La boutique L'Arbre à Pain : vitrine de viennoiseries, pâtisseries et trompe-l'œil"></div>
  <div class="affiche__texte wrap">
    <h1 class="titre titre--xl" data-monte style="max-width:12ch">Pâtisserie fine et trompe-l'œil</h1>
    <div class="affiche__bas">
      <p class="chapo">Boulangerie et pâtisserie artisanales à ${SITE.villes}. Vingt-huit ans de métier derrière chaque création.</p>
      <div class="appel__actions" style="margin:0"><a class="btn btn--clair" href="trompe-l-oeil.html">Voir les trompe-l'œil</a><a class="btn btn--trait" href="boutique.html">Découvrir la boutique</a></div>
    </div>
  </div>
</section>
${scriptSaisons}

<div class="bandeau plein" aria-hidden="true"><div class="bandeau__piste">${`<span>28 ans d'expérience</span><span>Pâtisserie premium</span><span>Trompe-l'œil</span><span>Fait maison à ${SITE.ville}</span><span>Créations originales</span>`.repeat(4)}</div></div>

<section class="bloc">
  <div class="wrap--etroit">
    <p class="manifeste">Depuis vingt-huit ans, nous travaillons le beurre, le sucre et le doute. Des fruits qui n'en sont pas, des pièces fines pour vos grands jours, et le pain chaud du matin. Tout est façonné ici, à la main, avec des matières premières que l'on choisit comme on choisit ses mots.</p>
  </div>
</section>

<section class="collection plein" aria-labelledby="t-collection">
  <div class="collection__tete">
    <h2 class="titre titre--l" id="t-collection" data-monte>La collection trompe-l'œil</h2>
    <p class="chapo" style="max-width:24em">Neuf créations, toutes façonnées à la main. Regardez-les de près : aucune n'est un fruit.<span class="si-coupe"> Cliquez sur l'une d'elles pour passer la lame.</span></p>
  </div>
  <div class="collection__defile"><div class="collection__piste">
    ${CREATIONS.map(([f, monde, nom, avant, apres]) => `<article class="creation" data-monde="${monde}">
      <div class="creation__scene">${fruit(f, { clic: true })}<span class="astuce">Cliquez pour couper</span></div>
      <h3 class="titre titre--m">${nom}</h3>
      <div class="creation__etat"><p class="avant">${avant}</p><p class="apres">${apres || GENERIQUE}</p></div>
    </article>`).join("")}
    <article class="creation creation--fin" data-monde="#B4472A" data-encre="#FBF0E4">
      <h3 class="titre titre--l">Et celles qui changent avec les saisons.</h3>
      <a class="btn btn--clair" href="trompe-l-oeil.html">Découvrir le trompe-l'œil</a>
    </article>
  </div></div>
</section>

<section class="bloc" aria-labelledby="t-savoir">
  <div class="wrap">
    <h2 class="titre titre--l" id="t-savoir" data-monte style="max-width:12ch;margin-bottom:clamp(34px,5vw,70px)">Trois façons de vous régaler</h2>
    <div class="pile">
      <article class="carte carte--terre" style="--i:0">
        <div class="carte__texte"><div><h3 class="titre titre--l">Trompe-l'œil</h3><ul><li>Neuf créations</li><li>Sur mesure</li><li>À l'unité ou en coffret</li></ul></div>
          <div class="pile-texte"><p class="chapo">Des pâtisseries qui imitent le réel au point de faire hésiter. Le visuel étonne, le goût confirme.</p><a class="btn btn--clair" href="trompe-l-oeil.html">Voir les créations</a></div></div>
        ${media("trompe-planche.jpg", "Assortiment de trompe-l'œil de la maison", "portrait")}
      </article>
      <article class="carte carte--pistache" style="--i:1">
        <div class="carte__texte"><div><h3 class="titre titre--l">Pièces d'événement</h3><ul><li>Mariages</li><li>Anniversaires</li><li>Entreprises</li></ul></div>
          <div class="pile-texte"><p class="chapo">Entremets, pièces montées et buffets sucrés dessinés pour votre réception, du premier échange à la livraison.</p><a class="btn" href="evenements.html">Préparer un événement</a></div></div>
        ${photo("buffet", "portrait")}
      </article>
      <article class="carte carte--mie" style="--i:2">
        <div class="carte__texte"><div><h3 class="titre titre--l">Tradition, sucré et salé</h3><ul><li>Pains</li><li>Viennoiseries</li><li>Tartes et classiques</li><li>Salé du midi</li></ul></div>
          <div class="pile-texte"><p class="chapo">La boulangerie de tous les jours, faite avec le même soin que les pièces d'exception.</p><a class="btn" href="boutique.html">Entrer dans la boutique</a></div></div>
        ${photo("croissants", "portrait")}
      </article>
    </div>
  </div>
</section>

<section class="bloc plein fond-cacao chef" aria-labelledby="t-chef">
  <div class="wrap chef__grille">
    <div class="formateur__portrait">
      <figure class="ph arche" data-legende="Portrait de Béchir Hamed"><img data-zoom src="assets/media/bechir-hamed.jpg" alt="Portrait de Béchir Hamed, pâtissier formateur, bras croisés" loading="lazy"></figure>
      <p class="formateur__badge"><span class="ans__chiffre" data-cible="28">28</span><span>ans de métier</span></p>
    </div>
    <div class="pile-texte">
      <h2 class="titre titre--l" id="t-chef" data-monte>Une équipe formée par Béchir Hamed</h2>
      <p class="chapo">Pâtissier et formateur reconnu à l'international, il a transmis ses gestes à celles et ceux qui font la maison chaque jour, au fournil, au laboratoire et en boutique.</p>
      <ul class="ans__liste chef__liste">
        <li><p><strong>Le visuel autant que le goût.</strong> Une création doit surprendre l'œil, puis tenir sa promesse en bouche.</p></li>
        <li><p><strong>Des créations originales.</strong> Chaque pièce est dessinée, testée et façonnée dans notre laboratoire.</p></li>
        <li><p><strong>Des matières premières choisies.</strong> Nous sélectionnons nos produits pour ce qu'ils apportent au goût.</p></li>
      </ul>
      <a class="btn btn--or" href="equipe.html">Rencontrer l'équipe</a>
    </div>
  </div>
</section>

<section class="bloc plein fond-mie" aria-labelledby="t-ingr">
  <div class="wrap">
    <div class="duo" style="align-items:end;margin-bottom:clamp(30px,5vw,60px)">
      <h2 class="titre titre--l" id="t-ingr" data-monte>Ce que l'on met dedans</h2>
      <p class="chapo">Pas de création réussie sans produit juste. Passez la souris sur un ingrédient.</p>
    </div>
    <ul class="ingredients">
      ${[
        ["Le beurre", "Il donne le feuilletage, le fondant et ce parfum que l'on reconnaît de la rue.", "beurre"],
        ["La farine", "La base de tout. Elle décide de la croûte, de la mie et de la tenue d'un biscuit.", "farine"],
        ["Les fruits", "De saison, mûrs, travaillés en confit, en compotée ou en mousse.", "fraises"],
        ["Le chocolat", "En coque fine pour l'illusion, en ganache pour la gourmandise.", "tablette"],
        ["Les fruits secs", "Noisette, amande, pistache : torréfiés et pressés pour nos pralinés.", "noisettes"],
      ].map(([n, t, p]) => `<li data-photo="${U(P[p][0], 700)}"><div class="ingredient"><h3 class="titre titre--l">${n}</h3><div><p class="chapo">${t}</p>${photo(p, "paysage", "", 800)}</div></div></li>`).join("")}
    </ul>
    <p class="espace-h"><a class="lien" href="ingredients.html">Tout savoir sur nos ingrédients</a></p>
  </div>
  <div class="flotte" aria-hidden="true"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></div>
</section>

<section class="bloc" aria-labelledby="t-journal">
  <div class="wrap">
    <div class="duo" style="align-items:end;margin-bottom:clamp(30px,5vw,60px)">
      <h2 class="titre titre--l" id="t-journal" data-monte>Les recettes de la maison</h2>
      <p><a class="lien" href="journal.html">Toutes les recettes</a></p>
    </div>
    <div class="grille-3">
      ${RECETTES.map((x) => `<a class="article-carte" href="journal/${x.slug}.html">${photo(x.photo, "haut", "", 800)}<span class="temps">${x.temps}</span><h3 class="titre titre--s">${x.titre}</h3><p>${x.resume}</p></a>`).join("")}
    </div>
  </div>
</section>

${appel("Une envie, une date, une idée folle ?", "Racontez-nous votre projet. Nous revenons vers vous avec une proposition et un devis.")}
`,
});

/* ------------------------------------------------------------------ */
/* Trompe-l'œil                                                        */
/* ------------------------------------------------------------------ */
page({
  fichier: "trompe-l-oeil.html", courant: "trompe-l-oeil.html",
  titre: "Pâtisserie trompe-l'œil à Mimet | L'Arbre à Pain",
  description: "Fruits et créations en trompe-l'œil façonnés à la main à Mimet. Poire, noix, pêche, abricot, fraise : des pâtisseries plus vraies que nature, à l'unité ou sur commande.",
  corps: `
${hero()}
<section class="bloc"><div class="wrap duo duo--inverse">
  <div class="duo__texte">
    <h2 class="titre titre--l" data-monte>Tromper l'œil, jamais le palais</h2>
    <div class="prose"><p class="chapo">Le trompe-l'œil est un exercice d'observation. Il faut regarder un fruit longtemps avant de savoir le refaire : son grain, ses défauts, la façon dont la lumière glisse dessus.</p>
    <p>Chaque création est ensuite construite de l'intérieur vers l'extérieur. Un cœur, une mousse, un biscuit, puis une coque fine travaillée à la main et teintée couche après couche. Le résultat doit tenir deux promesses : faire hésiter au premier regard, et faire revenir après la première cuillère.</p></div>
  </div>
  ${media("trompe-mains.jpg", "Un trompe-l'œil présenté dans les mains, au-dessus d'un assortiment de créations", "portrait", "incline")}
</div></section>
<section class="bloc plein fond-mie"><div class="wrap">
  <h2 class="titre titre--l" data-monte style="margin-bottom:clamp(30px,5vw,60px)">Les créations du moment</h2>
  <div class="rubriques">
    ${CREATIONS.map(([f, monde, nom, avant, apres]) => `<article class="rubrique creation" style="background:${monde}"><div class="creation__scene" style="background:rgba(255,255,255,.3)">${fruit(f, { clic: true })}<span class="astuce">Cliquez pour couper</span></div><h3 class="titre titre--m">${nom}</h3><div class="creation__etat"><p class="avant">${avant}</p><p class="apres">${apres || GENERIQUE}</p></div></article>`).join("")}
    <article class="rubrique rubrique--large fond-terre"><h3 class="titre titre--m">Votre idée</h3><p>Un objet, un fruit, un clin d'œil à quelqu'un : nous créons aussi des trompe-l'œil sur mesure.</p><a class="btn btn--clair" href="contact.html">Proposer une idée</a></article>
  </div>
  <p class="note espace-h">La collection évolue avec les saisons et les arrivages. Demandez-nous les créations disponibles cette semaine.</p>
</div></section>
${mur({ id: "vitrine", titre: "En vitrine", dossier: "assets/media/trompe", bouton: "Voir les créations du moment sur Instagram",
  chapo: "La sélection change avec les saisons et les envies du chef. Voici quelques créations passées en vitrine. Survolez pour mettre en pause, touchez une photo pour l'agrandir.",
  items: [
    ["trompe-assortiment.jpg", "Assortiment de trompe-l'œil"], ["trompe-mangue-coupee.jpg", "Trompe-l'œil mangue ouvert, cœur coulant"], ["trompe-fraise.jpg", "Trompe-l'œil fraise"],
    ["trompe-citron-mangue.jpg", "Trompe-l'œil citron et mangue"], ["vitrine-trompe.jpg", "Vitrine de trompe-l'œil colorés"], ["trompe-pomme.jpg", "Trompe-l'œil pomme"],
    ["trompe-cacahuete-framboise.jpg", "Trompe-l'œil cacahuète, fève de cacao et framboise"], ["trompe-kiwi.jpg", "Trompe-l'œil kiwi"], ["trompe-fruits-brillants.jpg", "Trompe-l'œil fruits au glaçage brillant"],
    ["trompe-peche-noisette.jpg", "Trompe-l'œil pêche et noisette"], ["trompe-orange-mangue.jpg", "Trompe-l'œil orange"],
    ["trompe-fraise-assiette.jpg", "Trompe-l'œil fraise sur assiette"], ["trompe-vitrine.jpg", "Trompe-l'œil en vitrine"], ["trompe-peches.jpg", "Trompe-l'œil pêches"],
  ] })}
<section class="bloc"><div class="wrap">
  <h2 class="titre titre--l" data-monte style="max-width:14ch;margin-bottom:clamp(30px,5vw,60px)">Comment naît une illusion</h2>
  <ol class="etapes">
    <li><h3 class="titre titre--s">Observer</h3><p>On part du vrai fruit : sa forme, sa peau, ses nuances.</p></li>
    <li><h3 class="titre titre--s">Composer</h3><p>Un cœur, une mousse et un biscuit pensés pour s'équilibrer.</p></li>
    <li><h3 class="titre titre--s">Mouler</h3><p>L'ensemble prend forme au froid, puis il est sculpté à la main.</p></li>
    <li><h3 class="titre titre--s">Peindre</h3><p>Une coque fine, des pigments, et les détails qui font douter.</p></li>
  </ol>
</div></section>
${appel("Envie d'un coffret ou d'une pièce unique ?", "Les trompe-l'œil se commandent à l'avance. Dites-nous la date et le nombre de convives.")}`,
});

/* ------------------------------------------------------------------ */
/* Événements                                                          */
/* ------------------------------------------------------------------ */
page({
  fichier: "evenements.html", courant: "evenements.html",
  titre: "Pâtisserie fine pour événements, mariages et réceptions | L'Arbre à Pain",
  description: "Entremets, pièces montées et buffets sucrés sur mesure pour mariages, anniversaires et événements d'entreprise autour de Mimet. Devis sur demande.",
  corps: `
${entree({ titre: "Pâtisserie fine pour vos événements", chapo: "Un mariage, un anniversaire, une soirée d'entreprise : nous dessinons le dessert qui restera dans les conversations.", fond: "fond-terre", f: "peche" })}
${mur({ id: "realisations", titre: "Nos réalisations", dossier: "assets/media/realisations",
  chapo: "Entremets, pièces de fête et mignardises sortis de notre laboratoire, en photos et en vidéo. Survolez pour mettre en pause, touchez une image pour l'agrandir.",
  items: [
          ["entremets-rouge.jpg", "Entremets rouge miroir aux fruits rouges"], ["saint-honore.jpg", "Saint-honoré"], ["v:chef.mp4:chef-video.jpg", "Le chef au travail"], ["gateau-personnalise.jpg", "Gâteau personnalisé avec prénom"],
          ["mignardises.jpg", "Plateau de mignardises colorées"], ["entremets-coeurs.jpg", "Entremets rose décoré de cœurs"], ["nid-chocolat.jpg", "Pièce en chocolat en forme de nid"], ["tarte-fruits-rouges.jpg", "Grande tarte aux fruits rouges"],
          ["entremets-jaune.jpg", "Entremets exotique"], ["petits-gateaux.jpg", "Petits gâteaux individuels"], ["gateau-fruits-rouges.jpg", "Gâteau aux fruits rouges et feuille d'or"], ["entremets-citron.jpg", "Entremets citron"],
          ["entremets-vanille.jpg", "Entremets vanille"], ["entremets-rouge-design.jpg", "Entremets rouge au décor graphique"], ["verrines.jpg", "Verrines de réception"], ["gateau-chocolat.jpg", "Gâteau au chocolat"],
          ["mignardises-chocolat.jpg", "Mignardises au chocolat"],
        ] })}
<section class="bloc plein fond-mie"><div class="wrap">
  <h2 class="titre titre--l" data-monte style="margin-bottom:clamp(30px,5vw,60px)">Ce que nous préparons</h2>
  <div class="rubriques">
    <article class="rubrique" style="background:var(--farine)"><h3 class="titre titre--m">Pièces de réception</h3><p>Entremets grand format, pièces montées et gâteaux signature, dessinés selon votre thème et le nombre d'invités.</p></article>
    <article class="rubrique" style="background:var(--pistache)"><h3 class="titre titre--m">Buffets sucrés</h3><p>Mignardises, verrines, tartelettes et trompe-l'œil miniatures pour un buffet qui se regarde avant de se dévorer.</p></article>
    <article class="rubrique" style="background:var(--peche)"><h3 class="titre titre--m">Cadeaux et entreprises</h3><p>Coffrets, créations aux couleurs d'une marque et commandes en volume pour vos équipes ou vos clients.</p></article>
  </div>
</div></section>
<section class="bloc"><div class="wrap">
  <h2 class="titre titre--l" data-monte style="max-width:14ch;margin-bottom:clamp(30px,5vw,60px)">De l'idée à la table</h2>
  <ol class="etapes">
    <li><h3 class="titre titre--s">Vous nous racontez</h3><p>La date, le lieu, le nombre de convives, vos envies et vos contraintes.</p></li>
    <li><h3 class="titre titre--s">Nous proposons</h3><p>Une sélection de pièces, des parfums et un devis détaillé.</p></li>
    <li><h3 class="titre titre--s">Nous créons</h3><p>Tout est fabriqué dans notre laboratoire, au plus près du jour J.</p></li>
    <li><h3 class="titre titre--s">Vous recevez</h3><p>Retrait en boutique ou livraison selon le projet.</p></li>
  </ol>
</div></section>
${appel("Parlons de votre réception", "Plus vous nous contactez tôt, plus nous pouvons aller loin dans la création.")}`,
});

/* ------------------------------------------------------------------ */
/* Boutique                                                            */
/* ------------------------------------------------------------------ */
page({
  fichier: "boutique.html", courant: "boutique.html",
  titre: "Boulangerie pâtisserie artisanale à Mimet, sucré et salé | L'Arbre à Pain",
  description: "Pains, viennoiseries, pâtisseries traditionnelles et salé du midi : la boulangerie artisanale L'Arbre à Pain à Mimet, tout est fait maison.",
  corps: `
${entree({ titre: "La boutique de tous les jours", chapo: "Le pain du matin, la viennoiserie encore tiède, la tarte du dimanche et le déjeuner sur le pouce.", fond: "fond-mie", f: "poire-verte" })}
<section class="bloc"><div class="wrap duo">
  ${photo("pains", "portrait")}
  <div class="duo__texte"><h2 class="titre titre--l" data-monte>Le pain</h2><p class="chapo">Pétri, façonné et cuit sur place. Une croûte qui chante, une mie qui tient jusqu'au lendemain.</p>
  <ul class="carte-liste" style="width:100%;grid-template-columns:1fr"><li><strong>Baguette de tradition</strong></li><li><strong>Pain de campagne</strong></li><li><strong>Pains spéciaux et aux graines</strong></li><li><strong>Fournée du week-end</strong></li></ul></div>
</div></section>
<section class="bloc plein fond-terre"><div class="wrap duo duo--inverse">
  <div class="duo__texte"><h2 class="titre titre--l" data-monte>Viennoiseries et pâtisseries</h2><p class="chapo">Les classiques que l'on aime retrouver, travaillés avec la précision d'une pâtisserie fine.</p>
  <ul class="carte-liste" style="width:100%;grid-template-columns:1fr;--trait:var(--farine)"><li><strong>Croissants et pains au chocolat</strong></li><li><strong>Éclairs, religieuses, mille-feuilles</strong></li><li><strong>Tartes de saison</strong></li><li><strong>Entremets à partager</strong></li></ul></div>
  ${photo("tartes", "portrait")}
</div></section>
<section class="bloc"><div class="wrap duo">
  ${photo("viennoiseries", "paysage")}
  <div class="duo__texte"><h2 class="titre titre--l" data-monte>Le salé</h2><p class="chapo">Sandwichs, quiches et feuilletés préparés chaque matin pour le déjeuner.</p><p class="note">La carte change au fil des saisons. Passez nous voir ou suivez-nous sur Instagram pour les nouveautés.</p><a class="btn" href="${SITE.instagram}" target="_blank" rel="noopener">Voir les nouveautés</a></div>
</div></section>
${appel("Une commande pour le week-end ?", "Gâteau d'anniversaire, plateau de mignardises ou pains spéciaux : réservez à l'avance.")}`,
});

/* ------------------------------------------------------------------ */
/* L'équipe (textes repris de la page équipe validée par le client)    */
/* ------------------------------------------------------------------ */
page({
  fichier: "equipe.html", courant: "equipe.html",
  titre: "L'équipe de L'Arbre à Pain et son formateur Béchir Hamed | L'Arbre à Pain",
  description: "Au fournil, au laboratoire et en boutique : découvrez l'équipe de L'Arbre à Pain, à Mimet et Aix-en-Provence, et Béchir Hamed, le pâtissier qui l'a formée.",
  corps: `
<section class="affiche plein">
  <div class="affiche__cadre"><img data-zoom src="assets/media/hero-equipe.jpg" alt="Saint-honoré présenté au laboratoire par un pâtissier"></div>
  <div class="affiche__texte wrap">
    <h1 class="titre titre--xl" data-monte>L'équipe de L'Arbre à Pain</h1>
    <div class="affiche__bas">
      <p class="chapo">Au fournil, au laboratoire et en boutique : celles et ceux qui font la maison chaque jour, et le pâtissier qui les a formés.</p>
      <div class="appel__actions" style="margin:0"><a class="btn btn--clair" href="#equipe">Rencontrer l'équipe</a><a class="btn btn--trait" href="#formateur">Découvrir notre formateur</a></div>
    </div>
  </div>
</section>

<section class="bloc" id="equipe">
  <div class="wrap metiers">
    <div class="metiers__texte">
      <h2 class="titre titre--l" data-monte>Une équipe, trois métiers</h2>
      <p class="chapo">Derrière chaque vitrine, il y a des mains. Celles qui pétrissent et façonnent le pain au fournil, celles qui montent, pochent et glacent les pâtisseries au laboratoire, et celles qui vous accueillent en boutique, à Mimet comme à Aix-en-Provence.</p>
      <p>Tout ce que vous voyez en vitrine est fait par cette équipe, sur place, chaque jour.</p>
    </div>
    <ul class="metiers__liste">
      <li class="metier metier--photo" style="--teinte:122,42,20" data-derive="-8"><img src="assets/media/metier-fournil.jpg" alt="Baguettes dorées à la sortie du four" loading="lazy"><h3 class="titre titre--l">Le fournil</h3><p>Pétrir, façonner, cuire. Le pain commence ici, bien avant l'ouverture.</p></li>
      <li class="metier metier--photo" style="--teinte:43,20,12" data-derive="10"><img src="assets/media/metier-laboratoire.jpg" alt="Un pâtissier glace un entremets au chocolat" loading="lazy" style="object-position:50% 78%"><h3 class="titre titre--l">Le laboratoire</h3><p>Monter, pocher, glacer. Les pâtisseries et les trompe-l'œil y prennent forme.</p></li>
      <li class="metier metier--photo" style="--teinte:122,42,20" data-derive="-6"><img src="assets/media/metier-boutique.jpg" alt="Une vendeuse tend un sac L'Arbre à Pain par-dessus le comptoir" loading="lazy" style="object-position:50% 28%"><h3 class="titre titre--l">La boutique</h3><p>Accueillir, conseiller, emballer. Le dernier geste avant votre table.</p></li>
    </ul>
  </div>
</section>

<section class="formateur plein fond-cacao" id="formateur">
  <p class="formateur__nom" aria-hidden="true" data-glisse="18">Béchir Hamed Béchir Hamed Béchir Hamed</p>
  <div class="wrap formateur__grille">
    <div class="formateur__portrait">
      <figure class="ph arche" data-legende="Portrait de Béchir Hamed"><img data-zoom src="assets/media/bechir-hamed.jpg" alt="Portrait de Béchir Hamed, pâtissier formateur, bras croisés" loading="lazy"></figure>
      <p class="formateur__badge"><span class="ans__chiffre" data-cible="28">28</span><span>ans de métier</span></p>
    </div>
    <div class="pile-texte">
      <h2 class="titre titre--l" data-monte>Béchir Hamed, notre formateur</h2>
      <p class="chapo">Reconnu à l'international pour son travail, avec 28 ans de métier, Béchir Hamed partage aujourd'hui son savoir-faire avec des professionnels et des passionnés. Trompe-l'œil, entremets, travail du chocolat, pochage : il enseigne les gestes, mais surtout la méthode et la rigueur qui vont avec.</p>
      <p>C'est lui qui a formé l'équipe de L'Arbre à Pain. Les trompe-l'œil et les entremets de la maison sont réalisés chaque jour par nos pâtissiers, avec la méthode qu'il leur a transmise.</p>
      ${SITE.instagramChef ? `<a class="btn btn--or" href="${SITE.instagramChef}" target="_blank" rel="noopener">Suivre Béchir Hamed sur Instagram</a>` : ""}
    </div>
  </div>
</section>

<section class="bloc transmis">
  <div class="wrap transmis__grille">
    <div class="transmis__video">
      <div class="grandit"><video src="assets/media/artisan.mp4" poster="assets/media/artisan-video.jpg" autoplay muted loop playsinline preload="metadata" aria-label="Un pâtissier de la maison au travail dans le laboratoire"></video></div>
    </div>
    <div class="pile-texte transmis__texte">
      <h2 class="titre titre--l" data-monte>Ce qu'il a transmis à l'équipe</h2>
      <p class="chapo">Au laboratoire de L'Arbre à Pain, ce sont nos pâtissiers qui pétrissent, tempèrent, pochent et glacent chaque jour. Ces gestes, ils les ont appris auprès de Béchir Hamed, avec une idée fixe : une pâtisserie doit donner envie avant même d'être goûtée, et tenir sa promesse à la première bouchée.</p>
      <p>C'est cette exigence qui guide aujourd'hui les trompe-l'œil de la maison, réalisés par notre équipe : des fruits plus vrais que nature, travaillés comme des sculptures, mais pensés d'abord pour le goût.</p>
      ${fruit("poire-verte", { cls: "transmis__fruit", deco: true })}
    </div>
  </div>
</section>

<section class="bloc plein fond-terre">
  <div class="wrap--etroit">
    <blockquote class="manifeste">« Le visuel attire. Le goût fait revenir. Il faut les deux, sinon ce n'est pas de la pâtisserie. »</blockquote>
  </div>
</section>

<section class="bloc">
  <div class="wrap">
    <h2 class="titre titre--l" data-monte style="margin-bottom:clamp(30px,5vw,70px)">Ce qu'il nous a transmis</h2>
    <ul class="valeurs">
      <li class="valeur"><h3 class="titre titre--m">Le beau et le bon, ensemble</h3><p>Une création n'entre en vitrine que si elle réussit les deux.</p></li>
      <li class="valeur"><h3 class="titre titre--m">Le fait maison, sans raccourci</h3><p>Crèmes, pâtes, inserts, glaçages : tout est fabriqué sur place.</p></li>
      <li class="valeur"><h3 class="titre titre--m">La création originale</h3><p>Pas de copie. Chaque pièce part d'une idée, d'un fruit, d'une saison.</p></li>
    </ul>
  </div>
</section>
${appel("Une question, une création ?", "Écrivez-nous en quelques lignes, nous vous répondrons rapidement.")}`,
});

/* ------------------------------------------------------------------ */
/* Ingrédients                                                         */
/* ------------------------------------------------------------------ */
const INGR = [
  ["Le beurre", "Il fait le feuilletage des croissants, le fondant des sablés et le parfum des brioches. Nous le choisissons pour sa tenue au tourage et son goût franc.", "beurre"],
  ["La farine", "Chaque pâte a sa farine. Force, finesse et taux d'hydratation décident de la mie d'un pain comme de la légèreté d'un biscuit.", "farine"],
  ["Les œufs et la crème", "Ils donnent aux crèmes leur onctuosité et aux mousses leur légèreté. La fraîcheur n'est pas négociable.", "fouet"],
  ["Les fruits", "Nous suivons les saisons. Un fruit mûr au bon moment demande moins de sucre et donne plus de goût.", "fraises"],
  ["Le chocolat", "En coque d'un millimètre pour les trompe-l'œil, en ganache ou en croustillant pour le reste.", "tablette"],
  ["Les fruits secs", "Noisettes, amandes et pistaches sont torréfiées puis broyées ici pour nos pralinés.", "noisettes"],
];
page({
  fichier: "ingredients.html", courant: "ingredients.html",
  titre: "Nos ingrédients et matières premières | L'Arbre à Pain",
  description: "Beurre, farine, fruits de saison, chocolat et fruits secs : les matières premières que nous sélectionnons pour nos pâtisseries et nos pains à Mimet.",
  corps: `
${entree({ titre: "Les ingrédients", chapo: "Une création ne vaut que ce que l'on met dedans. Voici ce qui entre dans notre laboratoire.", fond: "fond-mie", f: "abricot" })}
${INGR.map(([n, t, p], i) => `<section class="bloc"${i % 2 ? ' style="padding-top:0"' : ' style="padding-top:clamp(40px,6vw,90px)"'}><div class="wrap duo ${i % 2 ? "duo--inverse" : ""}">
  ${i % 2 ? `<div class="duo__texte"><h2 class="titre titre--l" data-monte>${n}</h2><p class="chapo">${t}</p></div>${photo(p, "paysage")}` : `${photo(p, "paysage")}<div class="duo__texte"><h2 class="titre titre--l" data-monte>${n}</h2><p class="chapo">${t}</p></div>`}
</div></section>`).join("")}
<section class="bloc plein fond-cacao"><div class="wrap--etroit"><p class="manifeste">Peu d'ingrédients, bien choisis, bien traités. Le reste est une affaire de temps et de main.</p></div></section>
${appel("Une question sur une composition ?", "Allergènes, parfums, adaptations : nous vous répondons avant toute commande.")}`,
});

/* ------------------------------------------------------------------ */
/* Journal                                                             */
/* ------------------------------------------------------------------ */
page({
  fichier: "journal.html", courant: "journal.html",
  titre: "Recettes et conseils de pâtissier | L'Arbre à Pain",
  description: "Recettes de pâtisserie, gestes de professionnel et astuces de laboratoire par l'équipe de L'Arbre à Pain à Mimet.",
  corps: `
${entree({ titre: "Recettes et tours de main", chapo: "Ce que l'on apprend en vingt-huit ans de laboratoire, expliqué simplement pour votre cuisine.", fond: "fond-terre" })}
<section class="bloc"><div class="wrap"><div class="grille-3">
  ${RECETTES.map((x) => `<a class="article-carte" href="journal/${x.slug}.html">${photo(x.photo, "haut", "", 800)}<span class="temps">${x.temps}</span><h2 class="titre titre--s">${x.titre}</h2><p>${x.resume}</p></a>`).join("")}
</div></div></section>
${appel("Vous préférez goûter l'original ?", "Les créations de la maison vous attendent en boutique et sur commande.")}`,
});
mkdirSync(new URL("journal/", import.meta.url), { recursive: true });
for (const x of RECETTES) {
  page({
    fichier: `journal/${x.slug}.html`, racine: "../", courant: "journal.html",
    titre: `${x.titre} | L'Arbre à Pain`, description: x.resume,
    corps: `
<section class="entree plein fond-mie"><div class="wrap"><p class="note" style="margin-bottom:18px"><a class="lien" href="../journal.html">Toutes les recettes</a></p><h1 class="titre titre--l" data-monte style="max-width:16ch">${x.titre}</h1><p class="chapo">${x.intro}</p><p class="note" style="margin-top:18px">${x.temps}</p></div></section>
<section class="bloc" style="padding-top:clamp(40px,6vw,80px)"><div class="wrap">
  ${photo(x.photo, "paysage", "", 1600)}
  <div class="recette espace-h">
    <aside><h2 class="titre titre--m" style="margin-bottom:14px">Ingrédients</h2><ul>${x.ingredients.map((i) => `<li>${i}</li>`).join("")}</ul></aside>
    <div><h2 class="titre titre--m" style="margin-bottom:26px">Préparation</h2><ol>${x.etapes.map((e) => `<li><p>${e}</p></li>`).join("")}</ol>
      <div class="rubrique fond-citron espace-h" style="min-height:0"><h3 class="titre titre--s">Le conseil du laboratoire</h3><p>${x.astuce}</p></div></div>
  </div>
</div></section>
${appel("Pas le temps de pâtisser ?", "Commandez la version de la maison.", "../")}`,
  });
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */
page({
  fichier: "contact.html",
  titre: "Contact et devis | L'Arbre à Pain, Mimet",
  description: "Demandez un devis pour vos trompe-l'œil, pièces d'événement ou commandes spéciales. L'Arbre à Pain, boulangerie pâtisserie à Mimet.",
  corps: `
${entree({ titre: "Demander un devis", chapo: "Dites-nous ce que vous imaginez. Nous vous répondons avec une proposition claire.", fond: "fond-terre", f: "poire-jaune" })}
<section class="bloc"><div class="wrap duo" style="align-items:start">
  <div class="pile-texte">
    <h2 class="titre titre--m">Nous trouver</h2>
    <p class="chapo">${SITE.adresse || `${SITE.ville}, ${SITE.region}`}</p>
    ${SITE.horaires ? `<p>${SITE.horaires}</p>` : ""}
    ${SITE.telephone ? `<a class="btn" href="tel:${SITE.telephone.replace(/\s/g, "")}">Appeler le ${SITE.telephone}</a>` : ""}
    <a class="btn btn--trait" href="${SITE.instagram}" target="_blank" rel="noopener">Nous écrire sur Instagram</a>
    <p class="note">Pour les événements, comptez idéalement trois semaines de délai.</p>
  </div>
  <form class="formulaire" data-email="${SITE.email}" novalidate>
    <div class="champ"><label for="nom">Votre nom</label><input id="nom" name="Nom" autocomplete="name" required></div>
    <div class="champ"><label for="tel">Téléphone</label><input id="tel" name="Téléphone" type="tel" autocomplete="tel" required></div>
    <div class="champ"><label for="mail">E-mail</label><input id="mail" name="E-mail" type="email" autocomplete="email"></div>
    <div class="champ"><label for="projet">Votre projet</label><select id="projet" name="Projet"><option>Trompe-l'œil</option><option>Événement ou réception</option><option>Gâteau sur commande</option><option>Formation</option><option>Autre demande</option></select></div>
    <div class="champ"><label for="date">Date souhaitée</label><input id="date" name="Date" type="date"></div>
    <div class="champ"><label for="nb">Nombre de personnes</label><input id="nb" name="Personnes" type="number" min="1" inputmode="numeric"></div>
    <div class="champ champ--large"><label for="msg">Dites-nous en plus</label><textarea id="msg" name="Message" rows="5"></textarea></div>
    <div class="champ--large"><button class="btn" type="submit">Envoyer ma demande</button></div>
    <p class="formulaire__retour" role="status"></p>
  </form>
</div></section>`,
});

page({
  fichier: "mentions-legales.html",
  titre: "Mentions légales | L'Arbre à Pain",
  description: "Mentions légales du site L'Arbre à Pain.",
  corps: `
<section class="entree plein fond-mie"><div class="wrap"><h1 class="titre titre--l">Mentions légales</h1></div></section>
<section class="bloc" style="padding-top:clamp(40px,6vw,80px)"><div class="wrap--etroit prose">
  <p><strong>Éditeur du site.</strong> ${SITE.nom}, ${SITE.adresse || SITE.ville + ", " + SITE.region}. Raison sociale, SIRET et directeur de la publication : à compléter.</p>
  <p><strong>Conception et réalisation.</strong> Acco-lab, acco-lab.fr.</p>
  <p><strong>Hébergement.</strong> À compléter.</p>
  <p><strong>Crédits photographiques.</strong> Photographies d'illustration issues d'Unsplash, à remplacer par les photographies de la maison.</p>
  <p><strong>Données personnelles.</strong> Les informations transmises via le formulaire servent uniquement à répondre à votre demande. Vous pouvez demander leur suppression à tout moment.</p>
</div></section>`,
});

mkdirSync(new URL("assets/img/", import.meta.url), { recursive: true });
console.log("Site généré.");
