// Génère les pages statiques du site L'Arbre à Pain.
// Usage : node build.mjs   (aucune dépendance)
import { writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync, unlinkSync } from "node:fs";

/* ------------------------------------------------------------------ */
/* À COMPLÉTER avec le client                                          */
/* ------------------------------------------------------------------ */
const SITE = {
  nom: "L'Arbre à Pain",
  ville: "Aix-en-Provence",
  villes: "Aix-en-Provence et Mimet",
  region: "Bouches-du-Rhône",
  instagram: "https://www.instagram.com/boulangerie_l_arbre_a_pain/",
  instagramChef: "", // lien Instagram de Béchir Hamed
  telephone: "", // ex. "04 42 00 00 00"
  email: "", // adresse qui reçoit les demandes de devis
  adresse: "29 rue Espariat, 13100 Aix-en-Provence", // boutique principale du site
  rue: "29 rue Espariat", codePostal: "13100",
  horaires: "", // ex. "Du mardi au dimanche, 6h30 à 19h30"
  domaine: "https://appatisserie.fr",
};

// Les deux boutiques (page Contact, pied de page). La première est la boutique principale du site.
const carteUrl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const ADRESSES = [
  { ville: "Aix-en-Provence", rue: "29 rue Espariat", cp: "13100 Aix-en-Provence", adresse: "29 rue Espariat, 13100 Aix-en-Provence", recherche: "29 rue Espariat, 13100 Aix-en-Provence",
    texte: "Notre adresse au cœur d'Aix, à deux pas du centre historique.",
    image: "boutique-aix.jpg", alt: "Intérieur de la boutique L'Arbre à Pain à Aix-en-Provence" },
  { ville: "Mimet", rue: "Parking Intermarché", cp: "13105 Mimet", adresse: "Parking Intermarché, 13105 Mimet", recherche: "L'Arbre à Pain Parking Intermarché Mimet",
    texte: "Notre boutique à Mimet, avec toute notre gamme de pâtisseries.",
    image: "boutique-mimet.jpg", alt: "Vitrine de pâtisseries de la boutique L'Arbre à Pain à Mimet" },
].map((a) => ({ ...a, carte: carteUrl(a.recherche), itineraire: "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(a.recherche), integre: "https://www.google.com/maps?q=" + encodeURIComponent(a.recherche) + "&z=16&output=embed" }));

/* ------------------------------------------------------------------ */
/* Headers de saison (accueil)                                         */
/* ------------------------------------------------------------------ */
// En dehors de ces périodes, l'accueil garde son header classique.
// Pendant une période, le header devient un carrousel : affiche de saison, puis affiche classique.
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
    images: [["galette-1", "clair", "Galette des rois à la frangipane, une part coupée, et sa couronne dorée"]] },
  { id: "valentin", // 1er au 14 février
    titre: "Un dessert\npour deux",
    chapo: `Entremets à partager et douceurs à offrir pour le 14 février. Sur commande, à ${SITE.villes}.`,
    cta: ["Commander pour le 14", "contact.html"],
    images: [["saint-valentin-1", "clair", "Entremets en forme de cœur au glaçage rouge, framboises et pétales de rose"]] },
  { id: "paques", // de 20 jours avant Pâques au lundi de Pâques
    titre: "Pâques\ntout chocolat",
    chapo: "Œufs, cloches et entremets de fête, moulés et garnis à la main dans notre atelier.",
    cta: ["Commander pour Pâques", "contact.html"],
    images: [["paques-1", "clair", "Œufs de Pâques en chocolat noir, lait et blanc"]] },
  { id: "meres", // les 2 semaines avant la fête des mères
    titre: "Pour elle,\nen douceur",
    chapo: "Entremets fleuris et coffrets de pâtisseries fines à offrir pour la fête des mères.",
    cta: ["Commander son dessert", "contact.html"],
    images: [["fete-des-meres-1", "clair", "Entremets rose décoré de fleurs et de framboises, près d'une pivoine"]] },
  { id: "peres", // les 2 semaines avant la fête des pères
    titre: "Le dessert\nde papa",
    chapo: "Chocolat intense, noisette et praliné : des desserts de caractère pour la fête des pères.",
    cta: ["Commander son dessert", "contact.html"],
    images: [["fete-des-peres-2", "clair", "Tarte au chocolat noir, une part coupée, grains de café et fèves de cacao"]] },
  { id: "halloween", // 15 au 31 octobre
    titre: "Douceurs\nd'automne",
    chapo: "Potiron, épices et chocolat noir. L'automne s'invite en vitrine, avec quelques surprises pour Halloween.",
    cta: ["Voir les trompe-l'œil", "trompe-l-oeil.html"],
    images: [["halloween-2", "clair", "Tartelettes potiron et chocolat, l'une décorée d'une toile d'araignée"]] },
  { id: "noel", // 20 novembre au 25 décembre
    titre: "Les bûches\nde Noël",
    chapo: "Bûches de création, pains de fête et pièces à partager. Les commandes de Noël sont ouvertes.",
    cta: ["Commander ma bûche", "contact.html?demande=buche#commande"],
    images: [["noel-2", "clair", "Deux bûches de Noël en trompe-l'œil, façon rondins, devant des sapins enneigés", "#e1d8db"]] },
  { id: "nouvel-an", // 26 au 31 décembre
    titre: "Finir l'année\nen beauté",
    chapo: "Entremets de réveillon et pièces cocktail, sucrées et salées, pour recevoir le 31.",
    cta: ["Commander pour le 31", "contact.html"],
    images: [["nouvel-an-2", "clair", "Plateau de pièces cocktail sucrées et salées"]] },
];

// Renvoie l'identifiant de la période de fête en cours (ou null). Exécuté dans le navigateur.
// Sert au header de l'accueil et à l'article épinglé du blog. Test : ?saison=noel
function bornesSaisons(y) {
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
  return bornes;
}

function saisonDuJour() {
  var d = new Date(), bornes = bornesSaisons(d.getFullYear());
  var auj = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var force = (location.search.match(/[?&]saison=([a-z-]+)/) || [])[1];
  if (force) return bornes[force] ? force : null;
  for (var id in bornes) if (auj >= bornes[id][0] && auj <= bornes[id][1]) return id;
  return null;
}

// Code exécuté dans le navigateur, juste après le header de l'accueil.
function saisonsClient(S) {
  var sec = document.querySelector(".affiche--accueil");
  if (!sec) return;
  var actif = saisonDuJour(), s = null;
  S.forEach(function (x) { if (!s && x.id === actif) s = x; });
  if (!s) return;

  // Carrousel : l'affiche de saison d'abord, puis l'affiche classique de la maison.
  var cadre = sec.querySelector(".affiche__cadre");
  var base = cadre.querySelector("img");
  var imgs = s.images.map(function (im, i) {
    var el = new Image();
    el.setAttribute("data-ton", im[1]);
    if (im[3]) el.setAttribute("data-sol", im[3]);
    el.alt = im[2];
    if (!i) el.fetchPriority = "high";
    el.src = "assets/media/saisons/" + im[0] + ".webp";
    cadre.appendChild(el);
    return el;
  });
  sec.classList.add("affiche--carrousel");
  sec.setAttribute("data-saison", s.id);
  var texte = sec.querySelector(".affiche__texte");
  var h1 = sec.querySelector("h1");
  var chapo = sec.querySelector(".chapo");
  var actions = sec.querySelector(".appel__actions");
  var lien = function (t) {
    var a = document.createElement("a");
    a.className = t[2]; a.href = t[1]; a.textContent = t[0];
    return a;
  };
  var vues = [
    { titre: s.titre, chapo: s.chapo, liens: [[s.cta[0], s.cta[1], "btn btn--clair"], [(s.second || ["Lire l'article", s.article])[0], (s.second || ["Lire l'article", s.article])[1], "btn btn--trait"]].map(lien) },
    { titre: h1.textContent.replace(" et ", "\net "), chapo: chapo.textContent, liens: [].slice.call(actions.children) }
  ];
  // Flèches sur les côtés pour passer d'une affiche à l'autre.
  [["prec", "Affiche précédente", "M15 5l-7 7 7 7"], ["suiv", "Affiche suivante", "M9 5l7 7-7 7"]].forEach(function (f) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "affiche__fleche affiche__fleche--" + f[0];
    b.setAttribute("aria-label", f[1]);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + f[2] + '"/></svg>';
    b.addEventListener("click", function () { arret(); montre(1 - vue); });
    sec.appendChild(b);
  });

  var n = 0, vue = 0;
  // Sur mobile, la photo de saison s'arrête là où le texte commence : sa hauteur suit celle du bloc de texte.
  var mesure = function () { sec.style.setProperty("--htexte", texte.offsetHeight + "px"); };
  addEventListener("resize", mesure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesure);
  // Sur mobile, le fond sous la photo prend la couleur du sol de l'image (4e valeur de l'image, facultative).
  var ton = function (el) { sec.classList.toggle("is-clair", el.getAttribute("data-ton") === "clair"); sec.style.setProperty("--sol", el.getAttribute("data-sol") || ""); };
  var pose = function (k) {
    var saison = k === 0, v = vues[k];
    sec.classList.toggle("affiche--saison", saison);
    if (saison) ton(imgs[n]); else { sec.classList.remove("is-clair"); sec.style.removeProperty("--sol"); }
    imgs.forEach(function (el, i) { el.classList.toggle("is-visible", saison && i === n); });
    base.classList.toggle("is-visible", !saison);
    var cible = h1.querySelector(".m") || h1;
    cible.textContent = "";
    h1.style.maxWidth = "none";
    v.titre.split("\n").forEach(function (ligne, i) {
      if (i) cible.appendChild(document.createElement("br"));
      cible.appendChild(document.createTextNode(ligne));
    });
    chapo.textContent = v.chapo;
    actions.textContent = "";
    v.liens.forEach(function (a) { actions.appendChild(a); });
    mesure();
  };
  var montre = function (k) {
    if (k === vue) return;
    vue = k;
    texte.classList.add("is-change");
    setTimeout(function () { pose(k); texte.classList.remove("is-change"); }, 350);
  };
  pose(0);

  // Défilement automatique, arrêté dès que le visiteur choisit lui-même.
  var calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var auto = calme ? 0 : setInterval(function () { if (!document.hidden) montre(1 - vue); }, 10000);
  var arret = function () { clearInterval(auto); };
  var x0 = null;
  sec.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  sec.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 60) { arret(); montre(1 - vue); }
  }, { passive: true });

  if (imgs.length < 2 || calme) return;
  setInterval(function () {
    if (document.hidden || vue !== 0) return;
    imgs[n].classList.remove("is-visible");
    n = (n + 1) % imgs.length;
    imgs[n].classList.add("is-visible");
    ton(imgs[n]);
  }, 7000);
}
/* ------------------------------------------------------------------ */
/* Journal des fêtes : un article par header de saison                 */
/* ------------------------------------------------------------------ */
// saison = id du header de l'accueil qui renvoie vers l'article.
// image = visuel du header (assets/media/saisons/<image>.webp).
const FETES = [
  {
    saison: "galette", slug: "galette-des-rois-feve-et-conseils", image: "galette-1",
    alt: "Galette des rois à la frangipane, une part coupée, et sa couronne dorée",
    titre: "Galette des rois : d'où vient la fève et comment bien la servir", repere: "Épiphanie, tout le mois de janvier",
    resume: "Origine de la fève, frangipane ou brioche provençale, réchauffage et conservation : tout pour réussir l'Épiphanie.",
    intro: "Chaque mois de janvier, la même question revient autour de la table : qui aura la fève ? Derrière ce jeu se cache l'une des plus vieilles traditions gourmandes de France.",
    parties: [
      { h: "Une tradition bien plus ancienne que la galette", p: [
        "L'usage de cacher une fève dans un gâteau remonte aux Saturnales romaines. Pendant ces fêtes d'hiver, on tirait au sort un roi d'un jour, et les rôles s'inversaient entre maîtres et serviteurs le temps d'un banquet.",
        "La tradition chrétienne l'a ensuite associée à l'Épiphanie, qui célèbre la visite des Rois mages. En France, on la fête le premier dimanche de janvier, mais la galette se partage volontiers tout le mois. La fève, d'abord un vrai légume sec, est devenue figurine de porcelaine à la fin du XIXe siècle.",
      ] },
      { h: "Frangipane au nord, brioche au sud", p: [
        "Dans la moitié nord, la galette est feuilletée et garnie de frangipane, un mélange de crème d'amande et de crème pâtissière. Une bonne galette se reconnaît à son feuilletage régulier, bien doré, et à une garniture généreuse qui sent l'amande plutôt que l'arôme.",
        "En Provence, on lui préfère souvent le gâteau des rois : une couronne briochée parfumée à la fleur d'oranger, couverte de sucre en grains et de fruits confits. À Aix-en-Provence comme à Mimet, les deux écoles ont leurs fidèles. Rien n'interdit d'ailleurs de servir l'une et l'autre.",
      ] },
      { h: "La servir et la conserver", p: [
        "Une galette feuilletée se déguste tiède. Passez-la dix minutes au four à 150 °C juste avant de servir : le feuilletage retrouve son croustillant et la frangipane son moelleux. Évitez le micro-ondes, qui ramollit la pâte.",
        "Elle se garde un à deux jours à température ambiante, dans son sachet. La brioche des rois, elle, se mange à température ambiante et se conserve bien emballée pour ne pas sécher. Pour le partage, la coutume veut que le plus jeune se glisse sous la table et désigne à qui revient chaque part.",
      ] },
    ],
    conseil: "Coupez toujours une part de plus que le nombre de convives. C'est la part du pauvre, que l'on gardait autrefois pour le premier visiteur imprévu.",
    appel: ["Votre galette pour l'Épiphanie", "Réservez-la quelques jours avant, pour le nombre de parts qu'il vous faut."],
  },
  {
    saison: "valentin", slug: "saint-valentin-quel-dessert-choisir", image: "saint-valentin-1",
    alt: "Entremets en forme de cœur au glaçage rouge, framboises et pétales de rose",
    titre: "Saint-Valentin : quel dessert choisir pour un dîner à deux", repere: "Saint-Valentin, 14 février",
    resume: "Chocolat ou fruits rouges, entremets à partager ou pièces individuelles : nos repères pour le dessert du 14 février.",
    intro: "Le dessert est la dernière image que l'on garde d'un dîner. Pour un tête-à-tête, mieux vaut une pièce juste, bien choisie, qu'une démonstration.",
    parties: [
      { h: "Chocolat ou fruits rouges", p: [
        "Le chocolat reste le grand classique du 14 février, et pour cause : il est rond, enveloppant, et il s'accorde avec presque tout. Après un repas copieux, préférez une mousse légère ou un crémeux à un gâteau dense.",
        "Les fruits rouges apportent l'inverse : de l'acidité, de la fraîcheur, et une couleur qui fait une partie du travail. La framboise, en particulier, réveille un dessert et allège la fin du repas. Le duo chocolat et framboise réunit les deux mondes sans que l'un écrase l'autre.",
      ] },
      { h: "Un entremets à partager ou deux pièces individuelles", p: [
        "Un petit entremets à partager a quelque chose de complice : on le pose au centre de la table et chacun y revient. C'est le bon choix si vous avez les mêmes goûts.",
        "Deux pièces individuelles permettent au contraire de ne pas choisir. Chacun prend son parfum, et l'on goûte dans l'assiette de l'autre. C'est aussi plus simple à servir quand on ne veut pas quitter la table.",
      ] },
      { h: "Bien le servir", p: [
        "Gardez le dessert au réfrigérateur jusqu'au repas, puis sortez-le quinze à vingt minutes avant de le servir. Trop froid, un entremets perd une partie de ses parfums et sa texture se fige.",
        "Pour le reste, peu de chose suffit : une assiette blanche, deux cuillères, éventuellement quelques framboises fraîches. Côté verre, un champagne rosé ou un vin doux naturel accompagnent bien le chocolat comme les fruits rouges.",
      ] },
    ],
    conseil: "Le 14 février est l'un des jours les plus chargés de l'année en pâtisserie. Commandez votre dessert quelques jours avant pour être sûr d'avoir le parfum que vous voulez.",
    appel: ["Un dessert pour le 14 février", "Dites-nous vos parfums préférés, nous préparons le reste."],
  },
  {
    saison: "paques", slug: "chocolats-de-paques-choisir-et-conserver", image: "paques-1",
    alt: "Œufs de Pâques en chocolat noir, lait et blanc, l'un garni de petits œufs",
    titre: "Chocolats de Pâques : cloches, œufs et bonnes façons de les conserver", repere: "Pâques, mars ou avril selon les années",
    resume: "Pourquoi des cloches et des œufs, comment reconnaître un bon chocolat et le garder intact jusqu'au dimanche de Pâques.",
    intro: "À Pâques, le chocolat sort du quotidien : il se moule, se cache dans le jardin et se casse à la main. Encore faut-il bien le choisir et bien le garder.",
    parties: [
      { h: "Pourquoi des cloches et des œufs", p: [
        "La tradition veut que les cloches des églises se taisent du Jeudi saint au dimanche de Pâques. Aux enfants, on raconte qu'elles sont parties à Rome et qu'elles sèment des friandises dans les jardins à leur retour.",
        "L'œuf, lui, est un symbole de renouveau bien plus ancien. Pendant le carême, on ne mangeait pas d'œufs : on les conservait, puis on les décorait pour les offrir à Pâques. Le chocolat a pris le relais au XIXe siècle, quand les progrès du moulage ont permis de fabriquer des sujets creux.",
      ] },
      { h: "Reconnaître un bon chocolat", p: [
        "Un chocolat bien travaillé est brillant, sans traces blanches, et il casse net avec un bruit sec. C'est le signe d'un tempérage réussi, l'étape qui donne au chocolat sa tenue et son éclat.",
        "Noir, lait ou blanc, c'est une affaire de goût. Le noir est plus intense et moins sucré, le lait plus rond, le blanc plus doux et lacté. Pour les enfants, le lait fait souvent l'unanimité. Pour les amateurs, un sujet garni de petits œufs pralinés ajoute la surprise à l'ouverture.",
      ] },
      { h: "Les conserver jusqu'au jour J", p: [
        "Le chocolat se garde dans un endroit frais et sec, autour de 16 à 18 °C, à l'abri de la lumière. Le réfrigérateur est un faux ami : l'humidité fait blanchir la surface et le chocolat y prend les odeurs voisines.",
        "Laissez les sujets dans leur emballage et tenez-les loin d'une fenêtre ou d'un radiateur. Pour la chasse aux œufs, cachez-les au dernier moment et à l'ombre : un quart d'heure au soleil d'avril suffit à les ramollir.",
      ] },
    ],
    conseil: "Un chocolat qui a blanchi n'est pas abîmé, seulement moins beau. Fondu dans un gâteau ou une tasse de lait chaud, il retrouve tout son intérêt.",
    appel: ["Vos chocolats de Pâques", "Sujets moulés et entremets de fête, sur commande."],
  },
  {
    saison: "meres", slug: "fete-des-meres-offrir-un-dessert", image: "fete-des-meres-1",
    alt: "Entremets rose décoré de fleurs et de framboises, près d'une pivoine",
    titre: "Fête des mères : offrir un dessert plutôt qu'un bouquet", repere: "Fête des mères, fin mai ou début juin",
    resume: "Choisir le parfum, prévoir le bon nombre de parts et transporter un entremets sans l'abîmer : le guide de la fête des mères.",
    intro: "Un bouquet se regarde, un dessert se partage. Pour la fête des mères, un bel entremets posé au milieu de la table fait souvent plus plaisir qu'un cadeau de plus.",
    parties: [
      { h: "Une date à ne pas manquer", p: [
        "En France, la fête des mères a lieu le dernier dimanche de mai. Elle est repoussée au premier dimanche de juin quand cette date tombe le jour de la Pentecôte. Elle est inscrite dans la loi depuis 1950.",
        "C'est aussi l'un des dimanches où l'on reçoit le plus en famille. Le dessert a donc deux rôles : faire plaisir à celle que l'on fête et régaler toute la tablée.",
      ] },
      { h: "Choisir en pensant à elle", p: [
        "Partez de ses goûts plutôt que de la mode. Si elle aime les fruits, un entremets à la framboise, à la fraise ou aux agrumes sera toujours juste, d'autant que la fin mai marque la pleine saison des fruits rouges. Si elle est plutôt gourmande, pensez vanille, praliné ou chocolat.",
        "Le décor compte autant que le parfum ce jour-là. Des fleurs, des teintes douces, une finition soignée : le dessert doit ressembler à un cadeau avant même d'être goûté. Un coffret de petites pâtisseries est une belle option quand les goûts de la famille divergent.",
      ] },
      { h: "Les parts et le transport", p: [
        "Comptez une part par convive, plus une ou deux pour ceux qui se resserviront. En cas de doute, donnez simplement le nombre d'invités à la commande.",
        "Un entremets voyage à plat, au frais et le moins longtemps possible. Posez la boîte sur le plancher de la voiture plutôt que sur un siège incliné, et mettez-le au réfrigérateur dès l'arrivée. Sortez-le un quart d'heure avant de le servir.",
      ] },
    ],
    conseil: "Fin mai, il peut déjà faire chaud. Si le trajet dépasse une demi-heure, prévoyez un sac isotherme : une mousse ou un glaçage supportent mal un coffre au soleil.",
    appel: ["Un dessert pour la fête des mères", "Donnez-nous ses goûts et le nombre de convives, nous vous conseillons."],
  },
  {
    saison: "peres", slug: "fete-des-peres-dessert-au-chocolat", image: "fete-des-peres-2",
    alt: "Tarte au chocolat noir, une part coupée, grains de café et fèves de cacao",
    titre: "Fête des pères : le chocolat dans tous ses états", repere: "Fête des pères, troisième dimanche de juin",
    resume: "Pourcentage de cacao, praliné, accord avec le café : ce qu'il faut savoir pour choisir un dessert au chocolat à la fête des pères.",
    intro: "Pour la fête des pères, le chocolat fait rarement fausse route. Encore faut-il savoir lequel : intense, praliné, croquant ou fondant, tout change selon la façon dont on le travaille.",
    parties: [
      { h: "Le pourcentage ne dit pas tout", p: [
        "Un chocolat à 70 % de cacao n'est pas meilleur qu'un 60 %, il est seulement plus corsé et moins sucré. L'origine des fèves et le travail du chocolatier comptent autant que le chiffre sur l'étiquette.",
        "Dans un dessert, tout est question d'équilibre. Un chocolat très puissant a besoin d'une crème, d'un biscuit ou d'une pointe de sel pour s'arrondir. C'est pour cela qu'une bonne tarte au chocolat repose sur une ganache souple et une pâte bien cuite, presque biscuitée.",
      ] },
      { h: "Noisette, praliné, café : les bons compagnons", p: [
        "Le praliné est une pâte de fruits secs caramélisés puis broyés, le plus souvent noisette ou amande. Il apporte du croquant et une note grillée qui prolonge le chocolat sans le couvrir.",
        "Le café joue un autre rôle : en petite quantité, il ne se remarque pas mais il renforce le goût du cacao. Servi à côté, un expresso sans sucre reste le meilleur accord avec une tarte au chocolat noir.",
      ] },
      { h: "Le servir en juin", p: [
        "Une tarte au chocolat se déguste à température ambiante, quand la ganache est fondante. Sortez-la du réfrigérateur une demi-heure avant. Un entremets à base de mousse demande moins de temps : quinze minutes suffisent.",
        "Fin juin, la chaleur est le principal ennemi du chocolat. Gardez le dessert au frais jusqu'au dernier moment, et évitez de le laisser sur une table au soleil pendant le déjeuner.",
      ] },
    ],
    conseil: "Coupez une tarte au chocolat avec un couteau passé sous l'eau chaude puis essuyé. La lame traverse la ganache sans la déchirer et les parts restent nettes.",
    appel: ["Un dessert pour la fête des pères", "Chocolat, noisette ou praliné : commandez-le à l'avance."],
  },
  {
    saison: "halloween", slug: "desserts-d-automne-potiron-epices-chocolat", image: "halloween-2",
    alt: "Tartelettes potiron et chocolat, l'une décorée d'une toile d'araignée",
    titre: "Potiron, épices et chocolat : les desserts de l'automne", repere: "Halloween, 31 octobre",
    resume: "Quelle courge utiliser en pâtisserie, quelles épices lui associer et comment dessiner une toile d'araignée en chocolat pour Halloween.",
    intro: "En octobre, la courge quitte la soupe pour le dessert. Bien choisie et bien épicée, elle donne des tartes d'une grande douceur, que le chocolat noir vient relever.",
    parties: [
      { h: "Quelle courge pour un dessert", p: [
        "Toutes les courges ne se valent pas en pâtisserie. Le potimarron, avec son goût de châtaigne, et la butternut, douce et peu fibreuse, donnent les meilleures purées. La grosse citrouille d'Halloween, plus aqueuse, est surtout faite pour être sculptée.",
        "Le secret est de rôtir la chair au four plutôt que de la cuire à l'eau. Elle perd son humidité, ses sucres se concentrent, et la purée obtenue tient bien dans une crème ou un appareil à tarte.",
      ] },
      { h: "Les épices et le chocolat", p: [
        "La courge aime les épices chaudes : cannelle, gingembre, muscade, un clou de girofle. C'est le mélange de la tarte au potiron américaine, à doser avec légèreté pour ne pas masquer le légume.",
        "Le chocolat noir apporte l'amertume qui manque à cet ensemble très doux. Une fine couche de ganache au fond d'une tartelette, ou quelques copeaux sur le dessus, suffisent à donner du relief.",
      ] },
      { h: "Halloween, sans en faire trop", p: [
        "La fête vient des traditions celtiques de la fin des récoltes, avant de traverser l'Atlantique et de revenir en Europe par les États-Unis. En pâtisserie, on peut jouer le jeu sans tomber dans le déguisement : des couleurs d'automne, une forme de citrouille, un décor discret.",
        "La toile d'araignée est le plus simple des décors à réaliser. Tracez une spirale de chocolat blanc fondu sur une ganache encore souple, puis tirez la pointe d'un cure-dent du centre vers le bord, à intervalles réguliers.",
      ] },
    ],
    conseil: "Gardez les graines de la courge. Rincées, séchées puis grillées dix minutes au four avec une pincée de sel, elles font un excellent croquant à parsemer sur le dessert.",
    appel: ["Les créations de saison", "Découvrez en boutique les desserts d'automne de la maison."],
  },
  {
    saison: "noel", slug: "buche-de-noel-histoire-et-choix", image: "noel-1",
    alt: "Bûche de Noël au chocolat, branche de sapin et boules dorées",
    titre: "Bûche de Noël : son histoire et comment bien la choisir", repere: "Noël, 24 et 25 décembre",
    resume: "De la bûche de bois à l'entremets de fête : origine du dessert de Noël, choix du parfum, nombre de parts et bon moment pour commander.",
    intro: "Il n'y a pas de réveillon sans bûche. Avant d'être un dessert, c'était pourtant un vrai morceau de bois, et son histoire explique encore la forme que l'on pose sur la table.",
    parties: [
      { h: "Du feu de cheminée au dessert", p: [
        "Pendant des siècles, on a brûlé dans l'âtre, le soir de Noël, une grosse bûche choisie pour durer toute la veillée. En Provence, la coutume porte un nom, le cacho-fio : la bûche, taillée dans un arbre fruitier, était portée ensemble par le plus âgé et le plus jeune de la maison avant d'être allumée.",
        "Quand les grandes cheminées ont disparu des logements, la bûche est passée dans l'assiette. Le gâteau apparaît chez les pâtissiers au XIXe siècle : une génoise roulée, garnie de crème au beurre et striée à la fourchette pour imiter l'écorce.",
      ] },
      { h: "Roulée, entremets ou glacée", p: [
        "La bûche roulée traditionnelle a toujours ses amateurs. La bûche entremets, aujourd'hui la plus répandue, superpose une mousse, un cœur crémeux ou fruité et une base croustillante : plus légère, elle laisse davantage de place aux parfums.",
        "Pour choisir, pensez au repas qui précède. Après un menu riche, une bûche aux agrumes, aux fruits exotiques ou à la vanille passe mieux qu'un tout chocolat. Si le dessert est le moment attendu de la soirée, le chocolat, le praliné et le marron restent des valeurs sûres. Avec une grande tablée, deux bûches aux parfums opposés mettent tout le monde d'accord.",
      ] },
      { h: "Les parts, la commande, le service", p: [
        "Comptez une part par personne, et un peu plus si la bûche est le seul dessert. Les commandes de Noël se prennent tôt : s'y prendre début décembre laisse le choix du parfum et de la taille.",
        "Gardez la bûche au réfrigérateur jusqu'au repas et sortez-la quinze à vingt minutes avant de servir. Une bûche glacée demande une dizaine de minutes à température ambiante pour se couper proprement.",
      ] },
    ],
    conseil: "Pour des tranches nettes, trempez la lame du couteau dans l'eau chaude et essuyez-la entre chaque part. Le glaçage ne se fissure pas et les couches restent bien visibles.",
    appel: ["Votre bûche de Noël", "Les commandes sont ouvertes. Réservez la vôtre pour le 24 ou le 25."],
  },
  {
    saison: "nouvel-an", slug: "reveillon-buffet-pieces-cocktail", image: "nouvel-an-2",
    alt: "Plateau de pièces cocktail sucrées et salées pour le réveillon",
    titre: "Réveillon du 31 : composer un buffet de pièces cocktail", repere: "Réveillon, 31 décembre",
    resume: "Combien de pièces par personne, quel équilibre entre salé et sucré, quel ordre de service : nos repères pour un réveillon debout réussi.",
    intro: "Le 31 décembre, on reste rarement assis. Le buffet de pièces cocktail permet de recevoir sans passer la soirée en cuisine, à condition d'avoir bien compté.",
    parties: [
      { h: "Combien de pièces prévoir", p: [
        "Pour un apéritif suivi d'un repas, comptez six à huit pièces par personne. Si le buffet remplace le dîner, il en faut douze à quinze, dont trois ou quatre sucrées pour finir.",
        "Mieux vaut peu de variétés bien choisies qu'une table trop dispersée. Cinq ou six pièces salées différentes et trois sucrées suffisent pour une soirée, et simplifient le service.",
      ] },
      { h: "L'équilibre du buffet", p: [
        "Alternez les textures et les familles : une pièce au poisson, une végétale, une au fromage, une plus généreuse à base de pâte ou de pain. Prévoyez au moins une ou deux propositions sans viande ni poisson.",
        "Servez du plus léger au plus riche. Les pièces froides et fraîches ouvrent la soirée, les pièces chaudes arrivent ensuite par petites séries pour rester à bonne température. Le sucré n'apparaît qu'en fin de soirée, à l'approche de minuit.",
      ] },
      { h: "Le dessert de minuit", p: [
        "Après un long buffet, le dessert doit rester léger. Des mignardises, que l'on mange en une ou deux bouchées, conviennent mieux qu'un grand gâteau à découper au milieu des invités.",
        "Si vous tenez à une pièce centrale, choisissez un entremets que l'on présente entier au moment des vœux. Côté verre, un champagne brut accompagne le salé, un demi-sec ou un vin doux se marie mieux avec les desserts.",
      ] },
    ],
    conseil: "Sortez les pièces froides du réfrigérateur dix minutes avant de les servir, et ne dressez que la moitié du buffet au départ. Vous regarnirez les plateaux au fil de la soirée, et tout restera frais.",
    appel: ["Votre réveillon du 31", "Pièces cocktail sucrées et salées, entremets de fête : parlons de votre soirée."],
  },
];
// Compléments de mise en page du blog : catégorie, accroche en italique,
// liste à puces (placée à la fin de la partie n° "apres") et citation.
const FETES_PLUS = {
  "galette": { cat: "Tradition", accroche: "la fève, la couronne et le partage", apres: 1, citation: "Une galette se juge au feuilletage avant de se juger à la fève.",
    liste: ["<strong>La galette feuilletée</strong> : pâte feuilletée et frangipane, servie tiède.", "<strong>Le gâteau des rois</strong> : couronne briochée, fleur d'oranger et fruits confits.", "<strong>La fève</strong> : glissée dans l'une comme dans l'autre, elle désigne le roi ou la reine du jour."] },
  "valentin": { cat: "Conseils", accroche: "le dernier mot du dîner", apres: 0, citation: "Pour deux, un dessert juste vaut mieux qu'un dessert spectaculaire.",
    liste: ["<strong>Chocolat noir</strong> : intense, pour finir sur une note franche.", "<strong>Framboise</strong> : acidulée, pour alléger un repas copieux.", "<strong>Chocolat et framboise</strong> : le duo qui met souvent tout le monde d'accord."] },
  "paques": { cat: "Chocolat", accroche: "à cacher, à casser, à garder", apres: 2, citation: "Un bon chocolat se reconnaît d'abord à l'oreille : il casse net.",
    liste: ["<strong>Température</strong> : entre 16 et 18 °C, dans une pièce fraîche.", "<strong>Lumière</strong> : à l'abri, dans l'emballage d'origine.", "<strong>Odeurs</strong> : loin des épices, du café et du fromage.", "<strong>Réfrigérateur</strong> : à éviter, l'humidité fait blanchir le chocolat."] },
  "meres": { cat: "Idée cadeau", accroche: "un cadeau qui se partage", apres: 1, citation: "Un bouquet se regarde, un dessert se partage.",
    liste: ["<strong>Elle aime les fruits</strong> : framboise, fraise ou agrumes.", "<strong>Elle est gourmande</strong> : vanille, praliné ou chocolat.", "<strong>La famille est partagée</strong> : un coffret de petites pâtisseries."] },
  "peres": { cat: "Chocolat", accroche: "noir, praliné, fondant", apres: 1, citation: "Le pourcentage de cacao donne une indication, jamais un verdict.",
    liste: ["<strong>Le praliné</strong> : du croquant et une note grillée.", "<strong>La noisette</strong> : entière ou caramélisée, pour la mâche.", "<strong>Le café</strong> : en soutien du cacao, dans le dessert ou dans la tasse."] },
  "halloween": { cat: "Saison", accroche: "la courge passe au dessert", apres: 0, citation: "Rôtie au four, la courge devient presque une confiture.",
    liste: ["<strong>Potimarron</strong> : un goût de châtaigne, une chair dense.", "<strong>Butternut</strong> : douce, peu fibreuse, facile à mixer.", "<strong>Citrouille</strong> : trop aqueuse pour un dessert, parfaite à sculpter."] },
  "noel": { cat: "Tradition", accroche: "du feu de cheminée à la table", apres: 1, citation: "Une bûche se choisit en pensant au repas qui la précède.",
    liste: ["<strong>Roulée</strong> : génoise et crème, la version d'origine.", "<strong>Entremets</strong> : mousse, cœur et croustillant, plus légère.", "<strong>Glacée</strong> : à sortir dix minutes avant de la couper."] },
  "nouvel-an": { cat: "Recevoir", accroche: "recevoir sans s'asseoir", apres: 0, citation: "Un buffet réussi, c'est celui que l'on regarnit sans y penser.",
    liste: ["<strong>Apéritif avant un repas</strong> : six à huit pièces par personne.", "<strong>Buffet qui remplace le dîner</strong> : douze à quinze pièces.", "<strong>Part du sucré</strong> : trois ou quatre pièces pour finir."] },
};
// Mise en ligne du blog. Un article de fête sort au début de la première période de sa fête
// qui suit cette date (celui dont la période était en cours ce jour-là sort ce jour-là).
const LANCEMENT = "2026-12-01";
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const AUJ = iso(new Date());
// Les pages des articles qui sortent dans les 45 jours sont déjà générées (non référencées, absentes des listes)
// pour que le site reste juste entre deux générations.
const BIENTOT = iso(new Date(Date.now() + 45 * 864e5));
const sortieFete = (id) => {
  for (const an of [0, 1, 2].map((k) => Number(LANCEMENT.slice(0, 4)) + k)) {
    const [debut, fin] = bornesSaisons(an)[id].map(iso);
    if (debut <= LANCEMENT && LANCEMENT <= fin) return LANCEMENT;
    if (debut > LANCEMENT) return debut;
  }
};
const ancre = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Espaces insécables avant : ; ? ! » et après « (pas de ponctuation orpheline en début de ligne).
const insecable = (t) => t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const dateFr = (iso) => { const [a, m, j] = iso.split("-").map(Number); return `${j === 1 ? "1er" : j} ${MOIS[m - 1]} ${a}`; };
// Articles ajoutés au fil de l'eau (publication automatique, deux par mois) : voir blog-articles.json et BLOG.md.
const fichierArticles = new URL("blog-articles.json", import.meta.url);
const ARTICLES = existsSync(fichierArticles) ? JSON.parse(readFileSync(fichierArticles, "utf8")) : [];
for (const a of ARTICLES) {
  for (const k of ["slug", "date", "image", "alt", "titre", "cat", "accroche", "resume", "intro", "conseil", "citation"]) if (typeof a[k] !== "string" || !a[k].trim()) throw new Error(`blog-articles.json : champ « ${k} » manquant dans l'article « ${a.slug || a.titre || "?"} »`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)) throw new Error(`blog-articles.json : slug invalide « ${a.slug} » (minuscules, chiffres et tirets)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) throw new Error(`blog-articles.json : date invalide pour « ${a.slug} » (AAAA-MM-JJ)`);
  if (!existsSync(new URL(a.image, import.meta.url))) throw new Error(`blog-articles.json : image introuvable pour « ${a.slug} » : ${a.image}`);
  if (!Array.isArray(a.parties) || a.parties.length < 3 || a.parties.some((x) => !x.h || !Array.isArray(x.p) || !x.p.length)) throw new Error(`blog-articles.json : « parties » invalide pour « ${a.slug} » (au moins 3 parties, chacune avec h et p)`);
  if (!Array.isArray(a.liste) || !a.liste.length || !Array.isArray(a.appel) || a.appel.length !== 2) throw new Error(`blog-articles.json : « liste » ou « appel » invalide pour « ${a.slug} »`);
  if (!Number.isInteger(a.apres) || a.apres < 0 || a.apres >= a.parties.length) a.apres = 0;
  if (a.saison !== undefined && !SAISONS.some((x) => x.id === a.saison)) throw new Error(`blog-articles.json : « saison » inconnue pour « ${a.slug} » : ${a.saison}`);
  if (a.date > iso(new Date(Date.now() + 2 * 864e5))) throw new Error(`blog-articles.json : la date de « ${a.slug} » est dans le futur (${a.date})`);
  a.img = a.image; a.jour = [a.date, dateFr(a.date)];
}
if (new Set([...ARTICLES, ...FETES].map((x) => x.slug)).size !== ARTICLES.length + FETES.length) throw new Error("blog-articles.json : deux articles ont le même slug");
FETES.forEach((f) => { Object.assign(f, FETES_PLUS[f.saison]); f.img = `assets/media/saisons/${f.image}.webp`; f.date = sortieFete(f.saison); f.jour = [f.date, dateFr(f.date)]; });
{ // Deux articles du fichier, ou deux articles de fête, ne sortent jamais le même jour.
  const vus = {};
  for (const x of [...ARTICLES, 0, ...FETES]) { if (!x) { for (const k in vus) delete vus[k]; continue; } if (vus[x.date]) throw new Error(`Blog : « ${x.slug} » et « ${vus[x.date]} » ont la même date (${x.date})`); vus[x.date] = x.slug; }
}
[...FETES, ...ARTICLES].forEach((f) => {
  for (const k of ["titre", "resume", "intro", "conseil", "citation"]) f[k] = insecable(f[k]);
  f.liste = f.liste.map(insecable); f.appel = f.appel.map(insecable);
  f.parties = f.parties.map((x) => ({ h: insecable(x.h), p: x.p.map(insecable) }));
  f.url = `blog-${f.slug}.html`;
  const mots = [f.intro, f.conseil, ...f.liste, ...f.parties.flatMap((x) => [x.h, ...x.p])].join(" ").replace(/<[^>]+>/g, "").split(/\s+/).length;
  f.lecture = `${Math.max(1, Math.round(mots / 200))} min de lecture`;
});
// Le blog, du plus récent au plus ancien. PUBLIES : déjà sortis. A_VENIR : sortent dans les 45 jours
// (page générée, masquée dans la liste jusqu'à leur date). Le reste n'existe pas encore sur le site.
const TOUS = [...ARTICLES, ...FETES].sort((a, b) => b.date.localeCompare(a.date));
const PUBLIES = TOUS.filter((x) => x.date <= AUJ);
const A_VENIR = TOUS.filter((x) => x.date > AUJ && x.date <= BIENTOT);
const BLOG = [...A_VENIR, ...PUBLIES];
if (!PUBLIES.length) throw new Error("Blog : aucun article publié");
SAISONS.forEach((s) => { s.article = FETES.find((f) => f.saison === s.id).url; });
// Article épinglé en tête du blog pendant chaque période de fête : le plus récent article
// rattaché à la fête (champ « saison » de blog-articles.json), sinon l'article de fête de la maison.
const NOMS_FETES = { galette: "Galette des rois", valentin: "Saint-Valentin", paques: "Pâques", meres: "Fête des mères", peres: "Fête des pères", halloween: "Automne", noel: "Noël", "nouvel-an": "Réveillon" };
const EPINGLES = Object.fromEntries(SAISONS.map((s) => [s.id, TOUS.find((x) => ARTICLES.includes(x) && x.saison === s.id) || FETES.find((f) => f.saison === s.id)]));
// Noël : le second bouton du header mène à la galerie des bûches plutôt qu'à l'article.
SAISONS.find((s) => s.id === "noel").second = ["Voir la collection", "produits.html#buches"];

/* ------------------------------------------------------------------ */
/* Section bûches de Noël (accueil, sous le header)                    */
/* ------------------------------------------------------------------ */
// Affichée du 20 novembre au 25 décembre. Après "limite" [mois, jour], la
// section reprend le chapo et le bouton "apres".
// Aperçu hors période : index.html?buches=1
const BUCHES = {
  sur: "La collection de Noël",
  titre: "Laquelle sera\nsur votre table ?",
  chapo: `Les bûches de la maison se réservent dès maintenant, à ${SITE.villes}. Commandes jusqu'au 15 décembre inclus.`,
  cta: ["Commander ma bûche", "contact.html?demande=buche#commande"],
  video: ["noel-buches", "noel-buche-dubai", "Les bûches de Noël de la maison présentées dans un décor de fête"], // .mp4, affiche .webp, description
  limite: [12, 15],
  apres: { chapo: "Bûches de création, pains de fête et pièces à partager.", cta: ["Découvrir la boutique", "boutique.html"] },
};
function buchesClient(B) {
  var sec = document.getElementById("buches");
  var d = new Date(), y = d.getFullYear(), auj = new Date(y, d.getMonth(), d.getDate());
  var force = /[?&]buches=1/.test(location.search);
  if (!force && (auj < new Date(y, 10, 20) || auj > new Date(y, 11, 25))) { sec.remove(); return; }
  var film = sec.querySelector("video");
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) { film.removeAttribute("autoplay"); film.controls = true; }
  if (!force && auj > new Date(y, B.limite[0] - 1, B.limite[1])) {
    sec.querySelector(".chapo").textContent = B.apres.chapo;
    var lien = sec.querySelector(".btn");
    lien.textContent = B.apres.cta[0]; lien.href = B.apres.cta[1];
  }
}
const sectionBuches = () => `<section class="buches plein" id="buches" aria-labelledby="t-buches">
  <div class="buches__fond" aria-hidden="true">${[[6, 30, 16, 0], [31, 14, 10, 1.4], [46, 74, 13, .6], [57, 24, 20, 2.1], [91, 16, 12, .9], [95, 76, 18, 1.7], [18, 88, 9, 2.6]].map((e) => `<i class="vitrine__etoile" style="left:${e[0]}%;top:${e[1]}%;width:${e[2]}px;animation-delay:${e[3]}s"></i>`).join("")}</div>
  <div class="wrap buches__grille">
    <div class="vitrine__texte">
      <p class="vitrine__sur">${BUCHES.sur}</p>
      <h2 class="titre" id="t-buches" data-monte>${BUCHES.titre.replace("\n", "<br>")}</h2>
      <p class="chapo">${BUCHES.chapo}</p>
      <div class="appel__actions" style="margin:0;justify-content:flex-start"><a class="btn" href="${BUCHES.cta[1]}">${BUCHES.cta[0]}</a><a class="btn btn--trait" href="produits.html#buches">Voir la collection</a></div>
    </div>
    <figure class="vitrine">
      <div class="vitrine__arche"><video src="assets/media/saisons/${BUCHES.video[0]}.mp4" poster="assets/media/saisons/${BUCHES.video[1]}.webp" autoplay muted loop playsinline preload="metadata" aria-label="${BUCHES.video[2]}"></video></div>
    </figure>
  </div>
</section>
<script>(${buchesClient.toString()})(${JSON.stringify({ limite: BUCHES.limite, apres: BUCHES.apres }).replace(/</g, "\\u003c")})</script>`;

const scriptSaisons = `<script>(function(){${bornesSaisons.toString()};${saisonDuJour.toString()};(${saisonsClient.toString()})(${JSON.stringify(SAISONS).replace(/</g, "\\u003c")})})()</script>`;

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
const NOMS = { "poire-jaune": "poire jaune", fraise: "fraise", mangue: "mangue", citron: "citron", noisette: "noisette", framboise: "framboise", vanille: "vanille", cacahuete: "cacahuète", pistache: "pistache", amande: "amande", cabosse: "cabosse de cacao", pecan: "noix de pécan", noix: "noix", "fruit-rouge": "fruit rouge", "noix-de-coco": "noix de coco", "pop-corn": "pop-corn" };
function fruit(nom, { clic = false, cls = "", r = "", deco = false } = {}) {
  const alt = deco ? "" : `Trompe-l'œil ${NOMS[nom]}`;
  const coupe = deco || !existsSync(`assets/trompe/coupe/${nom}.webp`) ? "" : `<img class="fruit__coupe" src="${r}assets/trompe/coupe/${nom}.webp?v=2" alt="" aria-hidden="true">`;
  const attrs = clic ? ` role="button" tabindex="0" aria-pressed="false" aria-label="Couper le trompe-l'œil ${NOMS[nom]}" data-curseur="Couper"` : "";
  return `<div class="fruit ${clic ? "fruit--clic" : ""} ${cls}"${attrs}>${coupe}<img class="fruit__entier" src="${r}assets/trompe/${nom}.webp?v=2" alt="${alt}" width="840" height="840"${deco ? ' aria-hidden="true"' : ""}><i class="fruit__lame" aria-hidden="true"></i></div>`;
}

/* ------------------------------------------------------------------ */
/* Gabarit                                                             */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Pages locales (référencement) : une page par commune                */
/* ------------------------------------------------------------------ */
// Liées depuis le pied de page uniquement. b = boutiques à montrer (index dans ADRESSES), la plus proche d'abord.
// Rien d'inventé ici : pas d'horaires, pas de livraison, pas de temps de trajet tant que la maison ne les a pas confirmés.
const VILLES = [
  { slug: "aix-en-provence", nom: "Aix-en-Provence", de: "d'Aix-en-Provence", b: [0], chez: true,
    titre: "Pâtisserie rue Espariat, centre-ville d'Aix-en-Provence | L'Arbre à Pain",
    description: "L'Arbre à Pain, 29 rue Espariat à Aix-en-Provence : pâtisserie fine, trompe-l'œil, bûches et pain de tradition en plein centre-ville, près de la Rotonde.",
    h1: "Votre pâtisserie au cœur d'Aix-en-Provence",
    chapo: "Au 29 rue Espariat, tout près de la Rotonde et du cours Mirabeau : pâtisserie fine, trompe-l'œil et pain de tradition en plein centre-ville.",
    h2: "29 rue Espariat, en plein centre",
    p: ["La rue Espariat traverse le centre-ville d'Aix-en-Provence, à deux pas de la Rotonde et de la place d'Albertas. Notre boutique se trouve au numéro 29 : on y passe en faisant ses courses, en sortant du bureau ou avant un dîner chez des amis.",
      "Vous y trouvez les pâtisseries de la maison, nos fruits en trompe-l'œil façonnés à la main, les bûches à l'approche de Noël et la baguette de tradition qui a fait notre réputation. Pour un gâteau d'anniversaire, une pièce de réception ou une grande tablée, la commande se prépare à l'avance, depuis la page Contact."] },
  { slug: "mimet", nom: "Mimet", de: "de Mimet", b: [1, 0], chez: true,
    titre: "Boulangerie pâtisserie à Mimet | L'Arbre à Pain",
    description: "L'Arbre à Pain à Mimet, sur le parking Intermarché : boulangerie, pâtisseries, trompe-l'œil et gâteaux sur commande. Notre seconde adresse est à Aix-en-Provence.",
    h1: "Votre boulangerie pâtisserie à Mimet",
    chapo: "Sur le parking Intermarché de Mimet : le pain du jour, les pâtisseries de la maison et nos trompe-l'œil, sans descendre jusqu'à Aix.",
    h2: "À Mimet, sur le parking Intermarché",
    p: ["Mimet est un village perché du massif de l'Étoile, entre Aix-en-Provence et Marseille. Notre boutique s'y trouve sur le parking Intermarché : on se gare devant, on repart avec le pain, le dessert du dimanche ou la commande de la semaine.",
      "Toute notre gamme de pâtisseries y est proposée, avec les fruits en trompe-l'œil et les bûches de fin d'année. Notre autre adresse vous accueille au centre d'Aix-en-Provence, 29 rue Espariat."] },
  { slug: "gardanne", nom: "Gardanne", de: "de Gardanne", b: [1, 0],
    chapo: "Gardanne et Mimet sont voisines : notre boutique de Mimet est la plus proche des Gardannais.",
    p: ["Entre Aix-en-Provence et Marseille, Gardanne touche la commune de Mimet. C'est donc notre boutique du parking Intermarché, à Mimet, qui se trouve au plus près pour le pain du jour comme pour le dessert du week-end.",
      "Si vous travaillez ou sortez à Aix, notre adresse du 29 rue Espariat vous attend aussi en plein centre-ville. Dans les deux boutiques : pâtisseries de la maison, fruits en trompe-l'œil et pièces sur commande."] },
  { slug: "simiane-collongue", nom: "Simiane-Collongue", de: "de Simiane-Collongue", b: [1, 0],
    chapo: "Au pied du massif de l'Étoile, Simiane-Collongue est voisine de Mimet, où se trouve notre boutique la plus proche.",
    p: ["Simiane-Collongue et Mimet partagent le même versant du massif de l'Étoile. Depuis Simiane, notre boutique de Mimet, sur le parking Intermarché, est la plus simple à rejoindre pour une baguette de tradition ou un entremets.",
      "Pour un anniversaire, un baptême ou un repas de famille, la commande se passe en ligne en quelques lignes, puis se retire en boutique, à Mimet ou à Aix-en-Provence selon ce qui vous arrange."] },
  { slug: "greasque", nom: "Gréasque", de: "de Gréasque", b: [1, 0],
    chapo: "Depuis Gréasque, notre boutique de Mimet est toute proche pour le pain, les pâtisseries et les gâteaux sur commande.",
    p: ["Ancien village minier du bassin de Gardanne, Gréasque se trouve tout près de Mimet. Notre boutique du parking Intermarché y propose chaque jour le pain de la maison et toute notre gamme de pâtisseries.",
      "Nos fruits en trompe-l'œil, façonnés à la main, font un dessert qui surprend à table : une poire, une noix ou une pêche qui se révèlent être une pâtisserie. Ils se réservent à l'avance, comme les gâteaux de fête."] },
  { slug: "fuveau", nom: "Fuveau", de: "de Fuveau", b: [1, 0],
    chapo: "Depuis Fuveau, vous avez le choix entre nos deux boutiques : Mimet et le centre d'Aix-en-Provence.",
    p: ["Dans la vallée de l'Arc, Fuveau se situe entre nos deux adresses. La boutique de Mimet, sur le parking Intermarché, et celle du 29 rue Espariat, à Aix-en-Provence, proposent les mêmes créations de la maison.",
      "Pour une réception, un mariage ou un événement d'entreprise autour de Fuveau, nous préparons des pièces sur mesure : mignardises, entremets à partager et fruits en trompe-l'œil. Comptez idéalement trois semaines de délai."] },
  { slug: "bouc-bel-air", nom: "Bouc-Bel-Air", de: "de Bouc-Bel-Air", b: [0, 1],
    chapo: "Entre Aix-en-Provence et Marseille, Bouc-Bel-Air se trouve entre nos deux boutiques.",
    p: ["Bouc-Bel-Air touche à la fois Aix-en-Provence et le secteur de Gardanne et Mimet. Selon votre trajet du jour, vous nous retrouvez au 29 rue Espariat, au centre d'Aix, ou sur le parking Intermarché de Mimet.",
      "Dans les deux boutiques, la baguette de tradition côtoie les pâtisseries fines et les trompe-l'œil. Un gâteau pour dix, une pièce montée ou un buffet sucré se commandent à l'avance depuis la page Contact."] },
  { slug: "meyreuil", nom: "Meyreuil", de: "de Meyreuil", b: [0, 1],
    chapo: "Aux portes d'Aix-en-Provence, Meyreuil est à portée de nos deux boutiques.",
    p: ["Meyreuil s'étend entre Aix-en-Provence et Gardanne. Notre boutique du 29 rue Espariat, au centre d'Aix, et celle de Mimet vous accueillent toutes les deux avec les créations de la maison.",
      "Derrière la vitrine : vingt-huit ans de métier, des pâtisseries faites maison et des fruits en trompe-l'œil qui ont fait connaître L'Arbre à Pain bien au-delà du pays d'Aix."] },
  { slug: "venelles", nom: "Venelles", de: "de Venelles", b: [0],
    chapo: "Juste au nord d'Aix-en-Provence, Venelles est toute proche de notre boutique du centre-ville.",
    p: ["Depuis Venelles, notre adresse la plus proche est celle du 29 rue Espariat, au centre d'Aix-en-Provence, près de la Rotonde. L'occasion de joindre l'utile à l'agréable lors d'un passage en ville.",
      "Pâtisseries fines, fruits en trompe-l'œil, bûches à Noël et galettes en janvier : les créations suivent les saisons. Pour être sûr de trouver ce que vous cherchez, réservez-le à l'avance depuis la page Contact."] },
  { slug: "eguilles", nom: "Éguilles", de: "d'Éguilles", b: [0],
    chapo: "À l'ouest d'Aix-en-Provence, Éguilles est toute proche de notre boutique de la rue Espariat.",
    p: ["Pour les habitants d'Éguilles, notre boutique la plus proche se trouve au centre d'Aix-en-Provence, 29 rue Espariat, à deux pas de la Rotonde.",
      "On y vient pour une tradition bien cuite, un éclair, ou pour découvrir nos trompe-l'œil : des fruits plus vrais que nature, avec une coque fine, une mousse légère et un cœur qui surprend à la découpe."] },
].map((v) => ({ ...v, url: `patisserie-${v.slug}.html`,
  titre: v.titre || `Pâtisserie et boulangerie près ${v.de} | L'Arbre à Pain`,
  description: v.description || `Habitants ${v.de} : retrouvez L'Arbre à Pain à ${v.b.map((i) => ADRESSES[i].ville).join(" et à ")}. Pâtisserie fine, trompe-l'œil, pain de tradition et gâteaux sur commande.`,
  h1: v.h1 || `Votre pâtisserie près ${v.de}`,
  h2: v.h2 || (v.b.length > 1 ? `Deux boutiques près ${v.de}` : `La boutique la plus proche ${v.de}`) }));

// Dimensions d'une image locale (JPEG, PNG, WebP), lues dans le fichier : sert à réserver la place avant le chargement.
const DIMS = new Map();
function dims(chemin) {
  if (DIMS.has(chemin)) return DIMS.get(chemin);
  let d = null;
  try {
    const b = readFileSync(new URL(chemin, import.meta.url));
    if (b.toString("latin1", 1, 4) === "PNG") d = [b.readUInt32BE(16), b.readUInt32BE(20)];
    else if (b.toString("latin1", 0, 4) === "RIFF") {
      const t = b.toString("latin1", 12, 16);
      if (t === "VP8X") d = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      else if (t === "VP8 ") d = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      else if (t === "VP8L") { const n = b.readUInt32LE(21); d = [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
    } else if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { d = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch { d = null; }
  if (d && !(d[0] > 0 && d[1] > 0)) d = null;
  DIMS.set(chemin, d);
  return d;
}
// Chaque <img> local reçoit ses dimensions ; passé la première section, les images se chargent à l'approche.
function soigneImages(html) {
  const debut = html.indexOf("<main>");
  const finTete = html.indexOf("</section>", debut);
  return html.replace(/<img\b[^>]*>/g, (t, pos) => {
    const src = (t.match(/\ssrc="([^"]+)"/) || [])[1];
    if (!src) return t;
    let plus = "";
    if (!/\swidth=/.test(t) && !/^https?:/.test(src)) { const d = dims(src.replace(/^(\.\.\/)+/, "").split("?")[0]); if (d) plus += ` width="${d[0]}" height="${d[1]}" data-dim`; }
    if (finTete > 0 && pos > finTete && !/\sloading=|fetchpriority=/.test(t) && !/class="[^"]*fruit/.test(t)) plus += ` loading="lazy"${/decoding=/.test(t) ? "" : ' decoding="async"'}`;
    return plus ? t.replace(/\s*\/?>$/, plus + ">") : t;
  });
}
const PLAN = []; // pages du site, pour sitemap.xml

const ICONES_PIN = `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21.5s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10.5" r="2.3"/></svg>`;
const logo = (r) => `<span class="pastille"><img src="${r}assets/img/logo.png" alt="" width="414" height="414"></span>`;
const marque = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c7 0 12 5 12 11 0 2-.5 3.6-1.4 5 2.7 1.4 4.400 4 4.400 7 0 5-4.500 8-10 8h-2v3h-6v-3h-2C9.500 34 5 31 5 26c0-3 1.700-5.600 4.400-7C8.500 17.600 8 16 8 14 8 8 13 3 20 3Z" fill="#B4472A"/><path d="M20 12v20M20 18l-5-4M20 23l6-5M20 28l-5-4" fill="none" stroke="#EBD49A" stroke-width="2" stroke-linecap="round"/></svg>`;
const NAV = [
  ["trompe-l-oeil.html", "Trompe-l'œil"],
  ["evenements.html", "Événements"],
  ["boutique.html", "La boutique"],
  ["equipe.html", "L'équipe"],
  ["ingredients.html", "Ingrédients"],
  ["produits.html", "Nos produits"],
  ["blog.html", "Blog"],
];

function page({ fichier, titre, description, corps, racine = "", courant = "", ogType = "website", tete = "", maj = "" }) {
  const r = racine;
  const liens = NAV.map(([h, t]) => `<a href="${r}${h}"${h === courant ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const tel = SITE.telephone ? `<li><a href="tel:${SITE.telephone.replace(/\s/g, "")}">${SITE.telephone}</a></li>` : "";
  const adresseUrl = `${SITE.domaine}/${fichier === "index.html" ? "" : fichier}`;
  PLAN.push({ fichier, url: adresseUrl, cache: tete.includes('content="noindex"'), maj });
  const ld = { "@context": "https://schema.org", "@graph": ADRESSES.map((a, i) => ({
    "@type": "Bakery", "@id": `${SITE.domaine}/#boutique-${ancre(a.ville)}`, name: i ? `${SITE.nom}, ${a.ville}` : SITE.nom,
    description: `Pâtisserie fine, trompe-l'œil et boulangerie artisanale à ${a.ville}.`,
    url: i ? `${SITE.domaine}/patisserie-${ancre(a.ville)}.html` : `${SITE.domaine}/`,
    image: `${SITE.domaine}/assets/media/${a.image}`, logo: `${SITE.domaine}/assets/img/logo.png`,
    address: { "@type": "PostalAddress", streetAddress: a.rue, postalCode: a.cp.slice(0, 5), addressLocality: a.ville, addressRegion: SITE.region, addressCountry: "FR" },
    hasMap: a.carte, servesCuisine: "Pâtisserie, boulangerie",
    areaServed: VILLES.filter((v) => v.b[0] === i).map((v) => ({ "@type": "City", name: v.nom })),
    ...(i ? { parentOrganization: { "@id": `${SITE.domaine}/#boutique-${ancre(ADRESSES[0].ville)}` } } : {}),
    ...(SITE.telephone ? { telephone: SITE.telephone } : {}), sameAs: [SITE.instagram],
  })) };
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
<meta property="og:type" content="${ogType}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${SITE.nom}">
<meta property="og:url" content="${tete.match(/rel="canonical" href="([^"]+)"/)?.[1] || adresseUrl}">
${tete.includes('property="og:image"') ? "" : `<meta property="og:image" content="${SITE.domaine}/assets/media/hero-accueil.jpg">\n<meta name="twitter:card" content="summary_large_image">\n`}<link rel="icon" href="${r}assets/img/logo.png" type="image/png">
<link rel="preload" href="${r}assets/fonts/instrument-serif-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
${corps.includes("images.unsplash.com") ? `<link rel="preconnect" href="https://images.unsplash.com">\n` : ""}<link rel="stylesheet" href="${r}assets/css/style.css?v=39">
<script>document.documentElement.className="js"</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${tete.includes('rel="canonical"') ? "" : `<link rel="canonical" href="${adresseUrl}">\n`}${tete}</head>
<body>
<div class="rideau" aria-hidden="true">${logo(r)}</div>
<header class="tete">
  <a class="logo" href="${r}index.html" aria-label="${SITE.nom}, accueil">${logo(r)}<span>L'Arbre à Pain</span></a>
  <nav class="nav" aria-label="Navigation principale">${liens}</nav>
  <a class="btn" href="${r}contact.html">Contact</a>
  <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span></button>
</header>
<nav class="volet" aria-label="Menu">${liens}<a href="${r}contact.html">Contact</a></nav>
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
      ${ADRESSES.map((a) => `<li><a href="${r}contact.html#adresses">${a.adresse}</a></li>`).join("")}
      ${SITE.horaires ? `<li>${SITE.horaires}</li>` : ""}${tel}
      <li><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a></li>
      <li><a href="${r}contact.html">Contact</a></li>
    </ul></div>
  </div>
  <nav class="wrap pied__zones" aria-label="Près de chez vous"><h2>Près de chez vous</h2><ul>${VILLES.map((v) => `<li><a href="${r}${v.url}"${v.url === fichier ? ' aria-current="page"' : ""}>${v.nom}</a></li>`).join("")}</ul></nav>
  <p class="pied__mot" aria-hidden="true">L'Arbre à Pain</p>
  <div class="wrap pied__bas"><span>© ${new Date().getFullYear()} ${SITE.nom}</span><a href="${r}mentions-legales.html">Mentions légales</a><span>Fait par <a href="https://acco-lab.fr" target="_blank" rel="noopener">Acco-lab</a></span></div>
</footer>
<script src="${r}assets/vendor/gsap.min.js" defer></script>
<script src="${r}assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="${r}assets/vendor/lenis.min.js" defer></script>
<script src="${r}assets/js/main.js?v=9" defer></script>
</body>
</html>`;
  writeFileSync(new URL(fichier, import.meta.url), soigneImages(html));
}

const appel = (titre, texte, r = "") => `<section class="appel plein">
  <div class="wrap">
    <h2 class="titre titre--l" data-monte>${titre}</h2>
    <p class="chapo" style="margin:28px auto 0">${texte}</p>
    <div class="appel__actions"><a class="btn btn--clair" href="${r}contact.html">Demander un devis</a><a class="btn btn--trait" href="${SITE.instagram}" target="_blank" rel="noopener">Voir les créations sur Instagram</a></div>
  </div>
</section>`;
// image = [fichier dans assets/media/entetes, description, ton "sombre" ou "clair"] : header photo, sujet à droite, gauche libre pour le texte.
const enteteImg = (image) => `<img class="entree__photo" src="assets/media/entetes/${image[0]}.webp" alt="${image[1]}" fetchpriority="high" decoding="async">`;
const enteteCls = (image) => `entree entree--photo${image[2] === "clair" ? " entree--clair" : ""} plein`;
const entree = ({ titre, chapo, fond = "fond-terre", f = "", image = null }) => image ? `<section class="${enteteCls(image)}">
  ${enteteImg(image)}
  <div class="wrap"><h1 class="titre titre--xl" data-monte>${titre}</h1><p class="chapo">${chapo}</p></div>
</section>` : `<section class="entree plein ${fond}">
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
// Les créations de la maison (photos refaites d'après les vraies pièces). 5e champ : composition, à compléter avec le client (vide = phrase générique).
const CREATIONS = [
  ["poire-jaune", "#F3D36B", "La poire", "Une robe jaune vif, une queue en chocolat et quelques traînées de soleil, comme sur l'arbre.", ""],
  ["fraise", "#F1A8A0", "La fraise", "Rouge laqué, graines en relief et petite collerette verte : il ne manque que le parfum.", ""],
  ["mangue", "#F6C48A", "La mangue", "Un dégradé de vert, de jaune et de rouge sous un velours fin, comme un fruit mûri au soleil.", ""],
  ["citron", "#E3E08E", "Le citron", "Jaune, encore un peu vert d'un côté, avec sa petite pointe et son grain de zeste.", ""],
  ["noisette", "#EBCFA6", "La noisette", "Une coque blonde et satinée, coiffée d'une calotte de chocolat noir.", ""],
  ["framboise", "#F2A9A2", "La framboise", "Un rouge vif, un velours mat et des rondeurs que l'on a envie de toucher.", ""],
  ["vanille", "#D2C6B6", "La vanille", "Une gousse noire, charnue et brillante, plus vraie que l'épice.", ""],
  ["cacahuete", "#F0DC8C", "La cacahuète", "Deux bosses, une coque gaufrée, la couleur exacte de l'apéritif.", ""],
  ["pistache", "#CFDB9C", "La pistache", "Un vert tendre marbré de brun, poudré d'un voile de sucre.", ""],
  ["amande", "#F1D3BB", "L'amande", "Une robe beige rosé, quelques sillons et un nuage de sucre glace.", ""],
  ["cabosse", "#D9B9A0", "La cabosse de cacao", "Brune, côtelée et satinée, comme le fruit dont on tire le chocolat.", ""],
  ["pecan", "#E0BD9A", "La noix de pécan", "Une forme allongée, des sillons profonds et un velours brun-roux.", ""],
  ["noix", "#F4D592", "La noix", "Une coque dorée et bosselée, luisante comme si on venait de la cirer.", ""],
  ["fruit-rouge", "#E4A7B8", "Le fruit rouge", "Une sphère pourpre, perlée de gouttes, tendue comme une peau de cerise.", ""],
  ["noix-de-coco", "#E8D2B4", "La noix de coco", "Une coque brune en chocolat, des dés de mangue et une petite ombrelle : le dessert des vacances.", "Une coque en chocolat garnie jusqu'au bord : elle se déguste à la cuillère."],
  ["pop-corn", "#F4DE9A", "Le pop-corn", "Un cornet rayé renversé et des grains dorés qui s'en échappent, comme au cinéma.", "De petites bouchées à picorer, une par une."],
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
  titre: "L'Arbre à Pain, pâtisserie fine et trompe-l'œil à Aix-en-Provence",
  description: "Pâtisserie premium à Aix-en-Provence : trompe-l'œil plus vrais que nature, pièces fines pour vos événements, boulangerie et pâtisserie traditionnelle. 28 ans d'expérience.",
  corps: `
<section class="affiche affiche--accueil plein">
  <div class="affiche__cadre"><img data-zoom src="assets/media/hero-accueil.jpg" alt="La boutique L'Arbre à Pain : vitrine de viennoiseries, pâtisseries et trompe-l'œil" fetchpriority="high"></div>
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

${sectionBuches()}

<section class="bloc plein fond-cacao" aria-label="Instagram">
  <div class="wrap">
    <!-- Elfsight Instagram Feed -->
    <script src="https://elfsightcdn.com/platform.js" async></script>
    <div class="elfsight-app-848279de-b3aa-497b-967c-59ba3ea53a24" data-elfsight-app-lazy></div>
    <script>
    // Le widget vit dans un shadow DOM : on y glisse une règle pour que l'en-tête du compte reste lisible sur fond cacao.
    (function () {
      var boite = document.querySelector('[class^="elfsight-app-"]');
      var teinte = function () {
        var racine = boite.querySelector(".es-embed-root");
        if (!racine || !racine.shadowRoot) return false;
        if (!racine.shadowRoot.querySelector("style[data-maison]")) {
          var style = document.createElement("style");
          style.setAttribute("data-maison", "");
          style.textContent = '[class*="es-header"] a,[class*="es-header-account-counters"]{color:#FBF0E4!important}';
          racine.shadowRoot.appendChild(style);
        }
        return true;
      };
      var essais = 0;
      var tente = function () { if (!teinte() && essais++ < 40) setTimeout(tente, 250); };
      new MutationObserver(function () { essais = 0; tente(); }).observe(boite, { childList: true, subtree: true });
      tente();
      // Le flux se charge après coup et change la hauteur de la page : on recalcule les sections épinglées plus bas (collection).
      var minuteur;
      new ResizeObserver(function () {
        clearTimeout(minuteur);
        minuteur = setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 150);
      }).observe(boite);
    })();
    </script>
  </div>
</section>

<section class="collection plein" aria-labelledby="t-collection">
  <div class="collection__tete">
    <h2 class="titre titre--l" id="t-collection" data-monte>La collection trompe-l'œil</h2>
    <p class="chapo" style="max-width:24em">Seize créations, toutes façonnées à la main. Regardez-les de près : aucune n'est un fruit.<span class="si-coupe"> Cliquez sur l'une d'elles pour passer la lame.</span></p>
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
  <p class="collection__commande"><a class="btn" href="contact.html?demande=trompe#commande">Commander un trompe-l'œil</a></p>
</section>

<section class="bloc" aria-labelledby="t-savoir">
  <div class="wrap">
    <h2 class="titre titre--l" id="t-savoir" data-monte style="max-width:12ch;margin-bottom:clamp(34px,5vw,70px)">Trois façons de vous régaler</h2>
    <div class="pile">
      <article class="carte carte--terre" style="--i:0">
        <div class="carte__texte"><div><h3 class="titre titre--l">Trompe-l'œil</h3><ul><li>Seize créations</li><li>Sur mesure</li><li>À l'unité ou en coffret</li></ul></div>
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
      <figure class="ph arche" data-legende="L'artisan boulanger de la maison"><img data-zoom src="assets/media/artisan-boulanger.jpg" alt="L'artisan boulanger de L'Arbre à Pain, bras croisés devant la vitrine de la boutique" loading="lazy" style="object-position:78% 50%"></figure>
    </div>
    <div class="pile-texte">
      <h2 class="titre titre--l" id="t-chef" data-monte>Notre artiste boulanger</h2>
      <p class="chapo">Boulanger et pâtissier de métier, il a repris une boulangerie au bord de la faillite pour en faire la maison que vous connaissez, avec une passion dévorante pour les métiers de bouche.</p>
      <ul class="ans__liste chef__liste">
        <li><p><strong>À 15 ans, l'apprentissage.</strong> Entre 15 et 20 ans, il décroche le CAP Pâtissier, le CAP Boulanger et le Brevet Professionnel de Boulanger.</p></li>
        <li><p><strong>À 23 ans, le Canada.</strong> Deux années riches d'expériences et de découvertes, qui changent sa vision du métier.</p></li>
        <li><p><strong>De retour en France, la maison.</strong> Une première boulangerie relevée, puis une seconde boutique, entouré de boulangers et de pâtissiers expérimentés.</p></li>
      </ul>
      <a class="btn btn--or" href="equipe.html">Rencontrer l'équipe</a>
    </div>
  </div>
</section>

<section class="bloc" aria-labelledby="t-journal">
  <div class="wrap">
    <div style="margin-bottom:clamp(30px,5vw,60px)">
      <h2 class="titre titre--l" id="t-journal" data-monte>Les recettes de la maison</h2>
      <p style="margin-top:clamp(16px,2vw,26px)"><a class="lien" href="journal.html">Toutes les recettes</a></p>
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
  titre: "Pâtisserie trompe-l'œil à Aix-en-Provence | L'Arbre à Pain",
  description: "Fruits et créations en trompe-l'œil façonnés à la main, à Aix-en-Provence. Poire, fraise, mangue, noisette, pistache : plus vrais que nature, à l'unité ou sur commande.",
  corps: `
${hero()}
<section class="bloc plein fond-terre feuillet"><div class="wrap duo duo--inverse">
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
    ${CREATIONS.map(([f, monde, nom, avant, apres]) => `<article class="rubrique creation" style="background:var(--farine)"><div class="creation__scene" style="background:var(--mie)">${fruit(f, { clic: true })}<span class="astuce">Cliquez pour couper</span></div><h3 class="titre titre--m">${nom}</h3><div class="creation__etat"><p class="avant">${avant}</p><p class="apres">${apres || GENERIQUE}</p></div></article>`).join("")}
    <article class="rubrique rubrique--large fond-cacao"><h3 class="titre titre--m">Votre idée</h3><p>Un objet, un fruit, un clin d'œil à quelqu'un : nous créons aussi des trompe-l'œil sur mesure.</p><a class="btn btn--clair" href="contact.html">Proposer une idée</a></article>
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
  description: "Entremets, pièces montées et buffets sucrés sur mesure pour mariages, anniversaires et événements d'entreprise à Aix-en-Provence et alentour. Devis sur demande.",
  corps: `
${entree({ titre: "Pâtisserie fine pour vos événements", chapo: "Un mariage, un anniversaire, une soirée d'entreprise : nous dessinons le dessert qui restera dans les conversations.", image: ["evenements", "Pièce montée ivoire décorée de fleurs en sucre, sur une table de réception", "sombre"] })}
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
  titre: "Boulangerie pâtisserie artisanale à Aix-en-Provence | L'Arbre à Pain",
  description: "Pains, viennoiseries, pâtisseries traditionnelles et salé du midi : la boulangerie artisanale L'Arbre à Pain à Aix-en-Provence, tout est fait maison.",
  corps: `
${entree({ titre: "La tradition, le salé et le sucré", chapo: "Avant d'être une maison de trompe-l'œil, nous sommes une boulangerie pâtisserie. Le pain du matin, l'éclair de quatre heures et le déjeuner sur le pouce comptent autant que le reste.", image: ["boutique", "Baguettes de tradition sorties du four", "sombre"] })}
<section class="bloc" aria-labelledby="t-tradition"><div class="wrap fournil">
  <div class="pile-texte">
    <p class="accroche">Notre spécialité</p>
    <h2 class="titre titre--l" id="t-tradition" data-monte>La tradition, celle qu'on vient chercher</h2>
    <p class="chapo">C'est le pain qui a fait la réputation de la maison. Une baguette de tradition façonnée à la main et cuite sur place, à la croûte dorée et croustillante, à la mie crème et alvéolée.</p>
    <ul class="ans__liste fournil__liste">
      <li><p><strong>Façonnée à la main.</strong> Chaque baguette passe entre les mains de nos boulangers.</p></li>
      <li><p><strong>Cuite tout au long de la journée.</strong> Des fournées régulières, pour du pain frais du matin au soir.</p></li>
      <li><p><strong>Blanche ou dorée.</strong> Dites-nous comment vous l'aimez, on vous la choisit.</p></li>
    </ul>
  </div>
  <figure class="film"><video src="assets/media/boulangerie/tradition.mp4" poster="assets/media/boulangerie/tradition.jpg" muted loop playsinline preload="metadata" data-auto aria-label="Vidéo : les baguettes de tradition à la sortie du four"></video></figure>
</div></section>
<section class="bloc plein fond-cacao" aria-labelledby="t-fournil"><div class="wrap fournil fournil--inverse">
  <figure class="film"><video src="assets/media/boulangerie/boulangerie.mp4" poster="assets/media/boulangerie/boulangerie.jpg" muted loop playsinline preload="metadata" data-auto aria-label="Vidéo : le côté boulangerie de L'Arbre à Pain"></video></figure>
  <div class="pile-texte">
    <p class="accroche">Côté boulangerie</p>
    <h2 class="titre titre--l" id="t-fournil" data-monte>La boulangerie, en vidéo</h2>
    <p class="chapo">Avant les trompe-l'œil, il y a la boulangerie pâtisserie de tous les jours. Cette vidéo vous emmène en boutique, devant la vitrine : les gâteaux, les tartes et les classiques qui la remplissent chaque matin.</p>
    <ul class="ans__liste fournil__liste">
      <li><p><strong>Fait maison, chaque jour.</strong> Tout ce que vous voyez en vitrine sort de notre fournil et de notre laboratoire.</p></li>
      <li><p><strong>Du matin au goûter.</strong> Baguettes de tradition, pains spéciaux, croissants, éclairs et tartes.</p></li>
      <li><p><strong>Le salé du midi.</strong> Sandwichs, focaccias et plats du jour, à emporter.</p></li>
    </ul>
    <div class="fournil__actions"><a class="btn btn--or" href="${SITE.instagram}" target="_blank" rel="noopener">Nous suivre sur Instagram</a></div>
  </div>
</div></section>
${appel("Une commande pour le week-end ?", "Gâteau d'anniversaire, plateau de mignardises ou pains spéciaux : réservez à l'avance.")}`,
});

/* ------------------------------------------------------------------ */
/* L'équipe (textes repris de la page équipe validée par le client)    */
/* ------------------------------------------------------------------ */
// Photo de groupe de l'équipe : nom du fichier dans assets/media/ (ex. "equipe.jpg").
// Tant qu'il est vide, la page affiche un emplacement « Photo de l'équipe à venir ».
const PHOTO_EQUIPE = "";

page({
  fichier: "equipe.html", courant: "equipe.html",
  titre: "L'équipe de L'Arbre à Pain et son formateur Béchir Hamed | L'Arbre à Pain",
  description: "Au fournil, au laboratoire et en boutique : découvrez l'équipe de L'Arbre à Pain, à Aix-en-Provence et Mimet, et Béchir Hamed, le pâtissier qui l'a formée.",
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
      <p class="chapo">Derrière chaque vitrine, il y a des mains. Celles qui pétrissent et façonnent le pain au fournil, celles qui montent, pochent et glacent les pâtisseries au laboratoire, et celles qui vous accueillent en boutique, à Aix-en-Provence comme à Mimet.</p>
      <p>Tout ce que vous voyez en vitrine est fait par cette équipe, sur place, chaque jour.</p>
    </div>
    <ul class="metiers__liste">
      <li class="metier metier--photo" style="--teinte:122,42,20" data-derive="-8"><img src="assets/media/metier-fournil.jpg" alt="Baguettes dorées à la sortie du four" loading="lazy"><h3 class="titre titre--l">Le fournil</h3><p>Pétrir, façonner, cuire. Le pain commence ici, bien avant l'ouverture.</p></li>
      <li class="metier metier--photo" style="--teinte:43,20,12" data-derive="10"><img src="assets/media/metier-laboratoire.jpg" alt="Un pâtissier glace un entremets au chocolat" loading="lazy" style="object-position:50% 78%"><h3 class="titre titre--l">Le laboratoire</h3><p>Monter, pocher, glacer. Les pâtisseries et les trompe-l'œil y prennent forme.</p></li>
      <li class="metier metier--photo" style="--teinte:122,42,20" data-derive="-6"><img src="assets/media/metier-boutique.jpg" alt="Une vendeuse tend un sac L'Arbre à Pain par-dessus le comptoir" loading="lazy" style="object-position:50% 28%"><h3 class="titre titre--l">La boutique</h3><p>Accueillir, conseiller, emballer. Le dernier geste avant votre table.</p></li>
    </ul>
  </div>
</section>

<section class="bloc plein fond-mie" id="rachid" aria-labelledby="t-rachid">
  <div class="wrap duo fondateur">
    <figure class="ph ph--portrait fondateur__photo"><img data-zoom src="assets/media/rachid.jpg" alt="Rachid, artisan boulanger de L'Arbre à Pain, bras croisés devant la vitrine de la boutique" loading="lazy"></figure>
    <div class="pile-texte">
      <h2 class="titre titre--l" id="t-rachid" data-monte>Rachid, notre artiste boulanger</h2>
      <p class="chapo">À 15 ans, il débute en apprentissage, avec une passion dévorante pour les métiers de bouche. Entre 15 et 20 ans, il décroche le CAP Pâtissier, le CAP Boulanger et le Brevet Professionnel de Boulanger.</p>
      <p>À 23 ans, il part pour le Canada : deux années riches d'expériences et de découvertes, qui changent sa vision du métier.</p>
      <p>De retour en France, il reprend une boulangerie au bord de la faillite et en fait un véritable tremplin, jusqu'à l'ouverture d'une seconde boutique. Il s'entoure alors de boulangers et de pâtissiers expérimentés, avec une même mission : offrir le meilleur du savoir-faire artisanal, avec passion et exigence.</p>
    </div>
  </div>
</section>

<section class="bloc" id="portraits" aria-labelledby="t-portraits">
  <div class="wrap">
    <div class="portraits__tete">
      <h2 class="titre titre--l" id="t-portraits" data-monte>Celles et ceux qui l'entourent</h2>
      <p class="chapo">Boulangers, pâtissiers, vendeuses et vendeurs : ils font la maison avec Rachid, chaque jour, à Aix-en-Provence comme à Mimet.</p>
    </div>
    ${PHOTO_EQUIPE
      ? `<figure class="ph groupe"><img data-zoom src="assets/media/${PHOTO_EQUIPE}" alt="L'équipe de L'Arbre à Pain réunie" loading="lazy"></figure>`
      : `<div class="groupe groupe--vide" role="img" aria-label="Photo de l'équipe à venir"><span>Photo de l'équipe à venir</span></div>`}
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
  description: "Beurre, farine, fruits de saison, chocolat et fruits secs : les matières premières que nous sélectionnons pour nos pâtisseries et nos pains à Aix-en-Provence.",
  corps: `
${entree({ titre: "Les ingrédients", chapo: "Une création ne vaut que ce que l'on met dedans. Voici ce qui entre dans notre laboratoire.", image: ["ingredients", "Farine, beurre, chocolat, gousse de vanille et abricot sur un plan de travail clair", "clair"] })}
${INGR.map(([n, t, p], i) => `<section class="bloc"${i % 2 ? ' style="padding-top:0"' : ' style="padding-top:clamp(40px,6vw,90px)"'}><div class="wrap duo ${i % 2 ? "duo--inverse" : ""}">
  ${i % 2 ? `<div class="duo__texte"><h2 class="titre titre--l" data-monte>${n}</h2><p class="chapo">${t}</p></div>${photo(p, "paysage")}` : `${photo(p, "paysage")}<div class="duo__texte"><h2 class="titre titre--l" data-monte>${n}</h2><p class="chapo">${t}</p></div>`}
</div></section>`).join("")}
<section class="bloc plein fond-cacao"><div class="wrap--etroit"><p class="manifeste">Peu d'ingrédients, bien choisis, bien traités. Le reste est une affaire de temps et de main.</p></div></section>
${appel("Une question sur une composition ?", "Allergènes, parfums, adaptations : nous vous répondons avant toute commande.")}`,
});

/* ------------------------------------------------------------------ */
/* Nos produits : galerie photo (les bûches de Noël pour commencer)     */
/* ------------------------------------------------------------------ */
// Galerie « Nos produits » : une fiche par création, lue dans produits-fiches.json.
// Pour nommer une création : remplir "nom" (et "desc", facultatif) dans ce fichier, puis node build.mjs.
// "retire": true masque une fiche. La première photo en paysage sert de vignette ; toutes s'ouvrent en grand.
const FICHES = JSON.parse(readFileSync(new URL("produits-fiches.json", import.meta.url), "utf8")).filter((f) => !f.retire);
const RAYONS = [
  { id: "trompe", ancre: "trompe-l-oeil", nom: "Trompe-l'œil", un: "Trompe-l'œil", titre: "Les trompe-l'œil",
    chapo: "Des fruits qui n'en sont pas : une coque fine, une mousse légère et un cœur fondant, façonnés à la main." },
  { id: "patisserie", ancre: "patisseries", nom: "Pâtisseries", un: "Pâtisserie", titre: "Les pâtisseries",
    chapo: "Entremets et pièces individuelles, montés et glacés chaque jour au laboratoire.", },
  { id: "buche", ancre: "buches", nom: "Bûches de Noël", un: "Bûche de Noël", titre: "Les bûches de Noël",
    chapo: BUCHES.chapo, limite: true },
];
for (const f of FICHES) {
  if (!RAYONS.some((r) => r.id === f.cat)) throw new Error(`produits-fiches.json : catégorie inconnue pour ${f.id} : ${f.cat}`);
  for (const ph of f.photos) if (!existsSync(new URL(`assets/media/fiches/${ph.f}.webp`, import.meta.url))) throw new Error(`produits-fiches.json : photo introuvable pour ${f.id} : ${ph.f}`);
}
// Commande depuis la visionneuse : la demande est déjà choisie dans le formulaire de la page Contact.
const COMMANDES = { "trompe-l-oeil": ["trompe", "Commander ce trompe-l'œil"], patisseries: ["gateau", "Commander cette pâtisserie"], buches: ["buche", "Commander cette bûche"] };
// Une fiche = un cadre où les photos se suivent : on les fait glisser au doigt sur téléphone, la deuxième se découvre au survol sur ordinateur.
// Dans produits-fiches.json : "une" = photo à montrer en premier (sinon la première photo en paysage), "pos" sur une photo = cadrage (object-position).
const galerieProduits = () => {
  let n = 0;
  return RAYONS.flatMap((r) => FICHES.filter((f) => f.cat === r.id).map((f) => {
    const nom = (f.nom || "").trim(), desc = (f.desc || "").trim();
    const photos = [...f.photos].sort((x, y) => (y.f === f.une) - (x.f === f.une) || (y.w >= y.h) - (x.w >= x.h)); // la photo « une », puis les paysages, ordre conservé sinon
    const titre = nom || `${r.un}, L'Arbre à Pain`;
    const [cle, appel] = COMMANDES[r.ancre];
    const tuiles = photos.map((ph, j) => `<figure class="tuile fiche__photo${j ? " fiche__photo--plus" : ""}" data-i="${n++}" data-titre="${titre}" data-grand="assets/media/fiches/${ph.f}.webp" data-commande="contact.html?demande=${cle}#commande" data-appel="${appel}" data-format="${r.ancre === "buches" ? "paysage" : "portrait"}"><img src="assets/media/fiches/${ph.f}-s.webp" alt="${nom ? `${nom}, ${r.un.toLowerCase()} de L'Arbre à Pain` : `${r.un} de L'Arbre à Pain`}${photos.length > 1 ? `, photo ${j + 1}` : ""}" width="${ph.w}" height="${ph.h}" loading="lazy" decoding="async"${ph.pos ? ` style="object-position:${ph.pos}"` : ""}></figure>`).join("");
    return `<li class="fiche" data-fiche="${f.id}" data-rayon="${r.ancre}"><div class="fiche__cadre"><div class="fiche__piste">${tuiles}</div>${photos.length > 1 ? `<span class="fiche__nb" aria-hidden="true" data-nb="${photos.length}">${photos.length} photos</span>` : ""}</div>${nom ? `<div class="fiche__texte"><h3 class="titre titre--s">${nom}</h3>${desc ? `<p>${desc}</p>` : ""}</div>` : ""}</li>`;
  })).join("\n      ");
};
// Dans le navigateur : les boutons de catégorie trient la galerie (aussi par l'adresse : produits.html#buches).
function rayonsClient() {
  var boutons = [].slice.call(document.querySelectorAll("[data-filtre]"));
  var fiches = [].slice.call(document.querySelectorAll(".fiche"));
  var intros = [].slice.call(document.querySelectorAll("[data-intro]"));
  var choisir = function (id, defile) {
    if (!boutons.some(function (b) { return b.getAttribute("data-filtre") === id; })) id = "tout";
    boutons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filtre") === id ? "true" : "false"); });
    fiches.forEach(function (f) { f.hidden = id !== "tout" && f.getAttribute("data-rayon") !== id; });
    intros.forEach(function (x) { x.hidden = x.getAttribute("data-intro") !== id; });
    if (defile) document.getElementById("galerie").scrollIntoView({ behavior: "smooth", block: "start" });
    if (typeof ScrollTrigger !== "undefined") setTimeout(function () { ScrollTrigger.refresh(); }, 60);
  };
  boutons.forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-filtre");
      history.replaceState(null, "", id === "tout" ? location.pathname + location.search : "#" + id);
      choisir(id, false);
    });
  });
  // Téléphone : en faisant glisser les photos d'une fiche, le compteur suit (2 / 4).
  [].forEach.call(document.querySelectorAll(".fiche__piste"), function (p) {
    var nb = p.parentNode.querySelector(".fiche__nb");
    if (!nb) return;
    var n = +nb.getAttribute("data-nb");
    p.addEventListener("scroll", function () { var k = Math.round(p.scrollLeft / p.clientWidth) + 1; nb.textContent = k > 1 ? k + " / " + n : n + " photos"; }, { passive: true });
  });
  var depuisAdresse = function () { var h = location.hash.slice(1); if (h) choisir(h, true); };
  addEventListener("hashchange", depuisAdresse);
  choisir(location.hash.slice(1) || "tout", !!location.hash);
}
page({
  fichier: "produits.html", courant: "produits.html",
  titre: "Nos produits : trompe-l'œil, pâtisseries et bûches | L'Arbre à Pain",
  description: "Les créations de L'Arbre à Pain en photos : trompe-l'œil, pâtisseries et bûches de Noël, à retrouver et à commander à Aix-en-Provence et Mimet.",
  corps: `
${entree({ titre: "Nos produits", chapo: "Les créations de la maison, photographiées telles qu'elles sortent du laboratoire.", image: ["produits", "Vitrine de trompe-l'œil et de pâtisseries individuelles de L'Arbre à Pain", "sombre"] })}
<section class="bloc rayon" id="galerie" aria-label="Galerie des créations">
  <div class="wrap">
    <div class="rayons" role="group" aria-label="Trier par catégorie">
      <button class="rayons__lien" type="button" data-filtre="tout" aria-pressed="true">Tout<span>${FICHES.length}</span></button>
      ${RAYONS.filter((r) => FICHES.some((f) => f.cat === r.id)).map((r) => `<button class="rayons__lien" type="button" data-filtre="${r.ancre}" aria-pressed="false">${r.nom}<span>${FICHES.filter((f) => f.cat === r.id).length}</span></button>`).join("\n      ")}
    </div>
    <div class="rayon__intro" data-intro="tout">
      <h2 class="titre titre--l">Toutes nos créations</h2>
      <div class="produits__intro produits__intro--seul"><p class="chapo">Trompe-l'œil, pâtisseries et bûches de Noël : choisissez une catégorie, ou parcourez tout.</p></div>
    </div>
    ${RAYONS.map((r) => `<div class="rayon__intro" data-intro="${r.ancre}" hidden>
      <h2 class="titre titre--l">${r.titre}</h2>
      <div class="produits__intro produits__intro--seul"><p class="chapo"${r.limite ? " data-limite" : ""}>${r.chapo}</p></div>
    </div>`).join("\n    ")}
    <ul class="fiches" data-mur>
      ${galerieProduits()}
    </ul>
  </div>
</section>
${appel("Une création vous fait envie ?", "Dites-nous laquelle et pour combien de personnes : nous vous répondons rapidement.")}
<script>(function(B){var d=new Date(),e=document.querySelector("[data-limite]");if(e&&new Date(d.getFullYear(),d.getMonth(),d.getDate())>new Date(d.getFullYear(),B.limite[0]-1,B.limite[1]))e.textContent=B.apres.chapo})(${JSON.stringify({ limite: BUCHES.limite, apres: BUCHES.apres })})</script>
<script>(${rayonsClient.toString()})()</script>`,
});

/* ------------------------------------------------------------------ */
/* Journal                                                             */
/* ------------------------------------------------------------------ */
page({
  fichier: "journal.html", courant: "journal.html",
  titre: "Recettes et conseils de pâtissier | L'Arbre à Pain",
  description: "Recettes de pâtisserie, gestes de professionnel et astuces de laboratoire par l'équipe de L'Arbre à Pain à Aix-en-Provence.",
  corps: `
${entree({ titre: "Recettes et tours de main", chapo: "Ce que l'on apprend en vingt-huit ans de laboratoire, expliqué simplement pour votre cuisine.", image: ["recettes", "Un pâtissier poche une crème vanille dans un fond de tartelette", "sombre"] })}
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
/* Blog : blog.html + un article par fête (blog-<slug>.html)           */
/* ------------------------------------------------------------------ */
const BASE = SITE.domaine || "https://arbrepain.nairox.fr";
const ICONES = {
  fleche: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>`,
  lien: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
};
const auteur = `<span class="auteur"><span class="pastille"><img src="assets/img/logo.png" alt="" width="414" height="414" loading="lazy"></span><span><strong>L'équipe de L'Arbre à Pain</strong>Pâtisserie à ${SITE.ville}</span></span>`;
const dateBlog = (x) => `<p class="billet__date"><time datetime="${x.jour[0]}">${x.jour[1]}</time> · ${x.lecture}</p>`;
const billet = (x, h = "h3") => `<a class="billet" href="${x.url}">
      <div class="ph ph--affiche"><img src="${x.img}" alt="${x.alt}" loading="lazy" decoding="async"><span class="billet__cat">${x.cat}</span></div>
      ${dateBlog(x)}
      <${h} class="titre titre--s">${x.titre}</${h}>
      <p class="billet__extrait">${x.resume}</p>
      <div class="billet__pied">${auteur}<span class="btn btn--trait btn--petit">Lire ${ICONES.fleche}</span></div>
    </a>`;
const fil = (...niveaux) => `<nav class="fil" aria-label="Fil d'Ariane">${niveaux.map(([t, h]) => (h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`)).join('<span aria-hidden="true">›</span>')}</nav>`;
const ldBlog = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>\n`;

const une = (x, fete = "") => `<a class="une" href="${x.url}">
    <div class="ph une__img"><img src="${x.img}" alt="${x.alt}"${fete ? "" : ' fetchpriority="high"'} decoding="async"></div>
    <div class="une__corps">
      <span class="une__sur">À la une · ${fete || x.cat}</span>
      ${fete ? `<p class="billet__date">${x.lecture}</p>` : dateBlog(x)}
      <h2 class="titre titre--m">${x.titre}</h2>
      <p class="billet__extrait">${x.resume}</p>
      <div class="billet__pied">${auteur}<span class="btn btn--petit">Lire l'article ${ICONES.fleche}</span></div>
    </div>
  </a>`;
// Dans le navigateur : pendant une fête, son article passe à la une et celui du jour redescend dans la liste.
function epingleClient() {
  var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
  var auj = d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  var actuelle = document.querySelector(".une"), liste = document.querySelector(".billets");
  if (!actuelle || !liste) return;
  // Les articles à venir apparaissent le jour de leur sortie.
  [].forEach.call(liste.querySelectorAll("[data-date]"), function (b) { if (b.getAttribute("data-date") <= auj) b.hidden = false; else b.remove(); });
  var id = saisonDuJour(), m = id && document.querySelector('template[data-epingle="' + id + '"]');
  if (!m || m.getAttribute("data-date") > auj) return;
  var nouvelle = m.content.querySelector(".une");
  if (nouvelle.getAttribute("href") === actuelle.getAttribute("href")) return;
  var deja = liste.querySelector('.billet[href="' + nouvelle.getAttribute("href") + '"]');
  if (deja) deja.remove();
  liste.insertBefore(document.querySelector("template[data-billet-une]").content.firstElementChild, liste.firstChild);
  actuelle.replaceWith(nouvelle);
}
const scriptEpingle = `${SAISONS.filter((s) => BLOG.includes(EPINGLES[s.id])).map((s) => `<template data-epingle="${s.id}" data-date="${EPINGLES[s.id].date}">${une(EPINGLES[s.id], NOMS_FETES[s.id])}</template>`).join("\n")}
<template data-billet-une>${billet(PUBLIES[0])}</template>
<script>(function(){${bornesSaisons.toString()};${saisonDuJour.toString()};(${epingleClient.toString()})()})()</script>`;

page({
  fichier: "blog.html", courant: "blog.html",
  titre: "Le blog : fêtes, traditions et conseils de pâtissier | L'Arbre à Pain",
  description: `Galette des rois, chocolats de Pâques, bûche de Noël : l'histoire des desserts de fête et les conseils de L'Arbre à Pain, pâtisserie à ${SITE.villes}.`,
  tete: `<link rel="canonical" href="${BASE}/blog.html">\n<meta property="og:image" content="${BASE}/${PUBLIES[0].img}">\n` + ldBlog({ "@context": "https://schema.org", "@type": "Blog", name: "Le blog de L'Arbre à Pain", url: `${BASE}/blog.html`, inLanguage: "fr-FR", blogPost: PUBLIES.map((x) => ({ "@type": "BlogPosting", headline: x.titre, url: `${BASE}/${x.url}`, datePublished: x.jour[0] })) }),
  corps: `
<section class="${enteteCls(["blog", "", "sombre"])}">${enteteImg(["blog", "Part d'entremets chocolat et praliné sur une assiette ancienne"])}<div class="wrap">
  ${fil(["Accueil", "index.html"], ["Blog"])}
  <h1 class="titre titre--xl" data-monte>Le blog</h1>
  <p class="accroche">fêtes, traditions et conseils de pâtissier</p>
  <p class="chapo">L'histoire des desserts de fête, nos repères pour bien les choisir, les servir et les conserver, et la vie de la maison à ${SITE.villes}.</p>
</div></section>

<section class="bloc" aria-label="Article à la une" style="padding-bottom:0"><div class="wrap">
  ${une(PUBLIES[0])}
</div></section>

<section class="bloc" aria-labelledby="t-articles"><div class="wrap">
  <h2 class="titre titre--l" id="t-articles" data-monte style="margin-bottom:clamp(30px,5vw,60px)">Tous nos articles</h2>
  <div class="billets">
    ${[...A_VENIR.map((x) => billet(x).replace('<a class="billet"', `<a class="billet" hidden data-date="${x.date}"`)), ...PUBLIES.slice(1).map((x) => billet(x))].join("\n    ")}
  </div>
</div></section>
${scriptEpingle}
${appel("Vous préférez goûter l'original ?", "Les créations de la maison vous attendent en boutique et sur commande.")}`,
});

// Maillage interne : dans chaque article, la première mention de ces sujets devient un lien vers la page du site.
// Un lien par paragraphe, quatre par article au plus, jamais dans un paragraphe qui a déjà un lien écrit à la main.
const MAILLAGE = [
  [/trompe-l['’]œil/i, "trompe-l-oeil.html"],
  [/bûches? de Noël|bûches? (?:roulée|entremets|glacée|pâtissière)s?/i, "produits.html#buches"],
  [/baguettes? de tradition/i, "boutique.html"],
  [/pièces? cocktail|réceptions?|buffets?/i, "evenements.html"],
  [/sur commande|commandes?\b|commander/i, "contact.html"],
  [/ingrédients/i, "ingredients.html"],
  [/pâtisseries|entremets/i, "produits.html"],
  [/laboratoire/i, "equipe.html"],
  [/Aix-en-Provence/, "contact.html#adresses"],
];
function mailler(x) {
  const fait = new Set();
  const tout = JSON.stringify([x.intro, x.parties, x.liste, x.conseil]);
  for (const [, h] of MAILLAGE) if (tout.includes(`href=\\"${h}`) || tout.includes(`href="${h}`)) fait.add(h);
  let reste = 4;
  const lie = (t) => {
    if (reste <= 0 || /<a\b/.test(t)) return t;
    for (const [re, h] of MAILLAGE) {
      if (fait.has(h)) continue;
      const bouts = t.split(/(<[^>]+>)/);
      const k = bouts.findIndex((b) => !b.startsWith("<") && re.test(b));
      if (k < 0) continue;
      bouts[k] = bouts[k].replace(re, (m) => `<a href="${h}">${m}</a>`);
      fait.add(h); reste--;
      return bouts.join("");
    }
    return t;
  };
  const parties = x.parties.map((s) => ({ ...s, p: s.p.map(lie) }));
  return { ...x, parties, intro: lie(x.intro) };
}
// Bloc de fin d'article : l'adresse de la boutique et les pages à visiter ensuite.
const blocBoutique = `
      <aside class="ou" aria-labelledby="t-ou">
        <p class="encart__sur" id="t-ou">Où nous trouver</p>
        <p>L'Arbre à Pain vous accueille dans sa boutique d'Aix-en-Provence, en plein centre-ville, et dans celle de Mimet.</p>
        <address>${ADRESSES.map((a) => `<a href="contact.html#adresses"><strong>${a.ville}</strong> ${a.rue}, ${a.cp}</a>`).join("")}</address>
        <p class="ou__liens"><a class="lien" href="boutique.html">La boulangerie</a><a class="lien" href="produits.html">Nos pâtisseries</a><a class="lien" href="trompe-l-oeil.html">Les trompe-l'œil</a><a class="lien" href="contact.html">Commander</a></p>
      </aside>`;

for (const brut of BLOG) {
  const x = mailler(brut);
  const autres = PUBLIES.filter((y) => y !== brut);
  const i = Math.max(0, autres.findIndex((y) => y.date < x.date));
  const proches = autres.slice(i).concat(autres.slice(0, i)).slice(0, 3);
  const contenu = x.parties.map((s, k) => `
      <h2 id="${ancre(s.h)}">${s.h}</h2>
      ${s.p.map((t) => `<p>${t}</p>`).join("\n      ")}${k === x.apres ? `
      <ul class="puces">${x.liste.map((l) => `<li>${l}</li>`).join("")}</ul>` : ""}${k === 0 ? `
      <aside class="conseil"><p class="conseil__titre">Le conseil du laboratoire</p><p>${x.conseil}</p></aside>` : ""}${k === 1 ? `
      <aside class="encart"><div><p class="encart__sur">Sur commande</p><h3 class="titre titre--s">${x.appel[0]}</h3><p>${x.appel[1]}</p><a class="btn btn--petit" href="contact.html">Nous écrire ${ICONES.fleche}</a></div><img src="assets/media/trompe-planche.jpg" alt="" loading="lazy" decoding="async"></aside>` : ""}${k === x.parties.length - 2 ? `
      <blockquote class="citation"><p>«\u00a0${x.citation}\u00a0»</p><cite>L'équipe de L'Arbre à Pain</cite></blockquote>` : ""}`).join("");
  page({
    fichier: x.url, courant: "blog.html", ogType: "article", maj: x.date,
    titre: `${x.titre} | L'Arbre à Pain`, description: x.resume,
    tete: `${x.date > AUJ ? `<meta name="robots" content="noindex">\n` : ""}<link rel="canonical" href="${BASE}/${x.url}">\n<meta property="og:image" content="${BASE}/${x.img}">\n<meta name="twitter:card" content="summary_large_image">\n<meta property="article:published_time" content="${x.jour[0]}">\n<meta property="article:modified_time" content="${x.jour[0]}">\n` + ldBlog({ "@context": "https://schema.org", "@graph": [
      { "@type": "BlogPosting", headline: x.titre, description: x.resume, image: `${BASE}/${x.img}`, datePublished: x.jour[0], dateModified: x.jour[0], author: { "@type": "Organization", name: SITE.nom, url: `${BASE}/equipe.html` }, publisher: { "@type": "Organization", name: SITE.nom, logo: { "@type": "ImageObject", url: `${BASE}/assets/img/logo.png` } }, mainEntityOfPage: `${BASE}/${x.url}`, inLanguage: "fr-FR" },
      { "@type": "BreadcrumbList", itemListElement: [["Accueil", `${BASE}/`], ["Blog", `${BASE}/blog.html`], [x.titre, `${BASE}/${x.url}`]].map(([name, item], n) => ({ "@type": "ListItem", position: n + 1, name, item })) },
    ] }),
    corps: `
<section class="entree plein fond-mie billet-tete"><div class="wrap billet-tete__grille">
  <div>
    ${fil(["Accueil", "index.html"], ["Blog", "blog.html"], [x.cat])}
    <span class="billet-tete__cat">${x.cat}</span>
    <h1 class="titre titre--l" data-monte>${x.titre}</h1>
    <p class="accroche">${x.accroche}</p>
    <p class="billet-tete__meta"><span>Publié le <time datetime="${x.jour[0]}">${x.jour[1]}</time></span><span>Mis à jour le <time datetime="${x.jour[0]}">${x.jour[1]}</time></span><span>${x.lecture}</span></p>
    <a class="auteur auteur--lien" href="equipe.html" rel="author"><span class="pastille"><img src="assets/img/logo.png" alt="" width="414" height="414"></span><span><strong>L'équipe de L'Arbre à Pain</strong>Boulangerie et pâtisserie à ${SITE.villes}</span></a>
  </div>
  <figure class="ph billet-tete__img"><img src="${x.img}" alt="${x.alt}" fetchpriority="high" decoding="async"></figure>
</div></section>

<section class="bloc billet-corps"><div class="wrap billet-corps__grille">
  <aside class="cote" aria-label="Outils de l'article">
    <div class="boite">
      <p class="boite__titre">Partager cet article</p>
      <div class="partage">
        <a data-partage="facebook" href="#" target="_blank" rel="noopener" aria-label="Partager sur Facebook">${ICONES.facebook}</a>
        <a data-partage="whatsapp" href="#" target="_blank" rel="noopener" aria-label="Partager sur WhatsApp">${ICONES.whatsapp}</a>
        <a data-partage="email" href="#" aria-label="Partager par e-mail">${ICONES.email}</a>
        <button type="button" id="copier" aria-label="Copier le lien">${ICONES.lien}</button>
      </div>
    </div>
    <details class="boite sommaire" id="sommaire" open>
      <summary><span class="boite__titre">Sommaire</span>${ICONES.chevron}</summary>
      <nav aria-label="Sommaire de l'article"><ol>${x.parties.map((s) => `<li><a href="#${ancre(s.h)}">${s.h}</a></li>`).join("")}</ol></nav>
    </details>
    <div class="mini">
      <img src="assets/media/trompe-vitrine.jpg" alt="" loading="lazy" decoding="async">
      <div class="mini__corps">
        <p class="encart__sur">La maison</p>
        <h3 class="titre titre--s">Nos trompe-l'œil</h3>
        <p>Des fruits qui n'en sont pas, façonnés à la main à ${SITE.ville}.</p>
        <a class="btn btn--petit" href="trompe-l-oeil.html">Les découvrir ${ICONES.fleche}</a>
      </div>
    </div>
  </aside>
  <article class="texte">
    <p class="texte__intro">${x.intro}</p>${contenu}${blocBoutique}
  </article>
</div></section>

${proches.length ? `<section class="bloc fond-mie plein" aria-labelledby="t-liens"><div class="wrap">
  <div class="liens__tete"><h2 class="titre titre--l" id="t-liens" data-monte>Nos articles en lien</h2><a class="lien" href="blog.html">Tous les articles</a></div>
  <div class="billets">
    ${proches.map((y) => billet(y)).join("\n    ")}
  </div>
</div></section>` : ""}
${appel(x.appel[0], x.appel[1])}
<script>
(function () {
  var url = encodeURIComponent(location.href.split("#")[0]);
  var titre = encodeURIComponent(document.querySelector("h1").textContent.trim());
  var cibles = { facebook: "https://www.facebook.com/sharer/sharer.php?u=" + url, whatsapp: "https://wa.me/?text=" + titre + "%20" + url, email: "mailto:?subject=" + titre + "&body=" + url };
  document.querySelectorAll("[data-partage]").forEach(function (a) { a.href = cibles[a.getAttribute("data-partage")]; });
  var copier = document.getElementById("copier");
  copier.addEventListener("click", function () {
    var fait = function () { copier.classList.add("est-copie"); copier.setAttribute("aria-label", "Lien copié"); setTimeout(function () { copier.classList.remove("est-copie"); copier.setAttribute("aria-label", "Copier le lien"); }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href.split("#")[0]).then(fait, fait); else fait();
  });
  var sommaire = document.getElementById("sommaire");
  var etroit = function () { return matchMedia("(max-width:900px)").matches; };
  if (etroit()) sommaire.removeAttribute("open");
  var liens = [].slice.call(sommaire.querySelectorAll("a"));
  var titres = liens.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var actif = function () { var i = 0; titres.forEach(function (h, k) { if (h.getBoundingClientRect().top < 170) i = k; }); liens.forEach(function (a, k) { a.classList.toggle("est-actif", k === i); }); };
  addEventListener("scroll", actif, { passive: true }); actif();
  liens.forEach(function (a) { a.addEventListener("click", function () { if (etroit()) sommaire.removeAttribute("open"); }); });
})();
</script>`,
  });
}

/* ------------------------------------------------------------------ */
/* Pages locales                                                       */
/* ------------------------------------------------------------------ */
const carteLieu = (a) => `<article class="lieu">
        <div class="lieu__haut">
          <figure class="lieu__photo"><img src="assets/media/${a.image}" alt="${a.alt}" loading="lazy"></figure>
          <div class="lieu__texte">
            <h3 class="titre titre--m">${ICONES_PIN}${a.ville}</h3>
            <address>${a.rue}<br>${a.cp}</address>
            <p>${a.texte}</p>
          </div>
        </div>
        <iframe class="lieu__carte" src="${a.integre}" title="Carte : L'Arbre à Pain, ${a.adresse}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      </article>`;
const PISTES = [
  ["trompe-l-oeil.html", "Les trompe-l'œil", "Des fruits qui n'en sont pas : coque fine, mousse légère et cœur qui surprend."],
  ["produits.html", "Pâtisseries et bûches", "La galerie des créations de la maison, des entremets aux bûches de Noël."],
  ["boutique.html", "La boulangerie", "La baguette de tradition, les viennoiseries et le salé du midi."],
  ["evenements.html", "Événements", "Mariages, anniversaires, réceptions : des pièces préparées sur mesure."],
];
for (const v of VILLES) {
  const lieux = v.b.map((i) => ADRESSES[i]);
  const proche = lieux[0];
  const faq = [
    [`Où se trouve la boutique L'Arbre à Pain la plus proche ${v.de} ?`, v.chez
      ? `Notre boutique ${v.de} se trouve à cette adresse : ${proche.rue}, ${proche.cp}.${lieux[1] ? ` Notre autre boutique est à ${lieux[1].ville} : ${lieux[1].rue}, ${lieux[1].cp}.` : ` Notre autre boutique est à ${ADRESSES[1].ville} : ${ADRESSES[1].rue}, ${ADRESSES[1].cp}.`}`
      : `La plus proche est celle de ${proche.ville} : ${proche.rue}, ${proche.cp}.${lieux[1] ? ` Notre autre boutique est à ${lieux[1].ville} : ${lieux[1].rue}, ${lieux[1].cp}.` : ""}`],
    [`Comment commander un gâteau ou des trompe-l'œil quand on habite ${v.nom} ?`, `Envoyez votre demande depuis la page Contact du site, en précisant la date et le nombre de personnes. Nous vous répondons, puis la commande se retire en boutique, à ${ADRESSES[0].ville} ou à ${ADRESSES[1].ville}.`],
    ["Que trouve-t-on à L'Arbre à Pain ?", "Du pain de tradition façonné à la main, des pâtisseries fines, des fruits en trompe-l'œil, des bûches à Noël et des pièces sur mesure pour les événements."],
  ];
  const texte = `<div class="pile-texte ville__texte">
      <h2 class="titre titre--l" data-monte>${v.h2}</h2>
      ${v.p.map((t) => `<p>${t}</p>`).join("\n      ")}
      <div class="appel__actions" style="margin:6px 0 0;justify-content:flex-start"><a class="btn" href="contact.html">Commander ou demander un devis</a><a class="btn btn--trait" href="${proche.itineraire}" target="_blank" rel="noopener">Itinéraire vers ${proche.ville}</a></div>
    </div>`;
  page({
    fichier: v.url, titre: v.titre, description: v.description,
    tete: `<meta property="og:image" content="${BASE}/assets/media/${proche.image}">\n<meta name="twitter:card" content="summary_large_image">\n` + ldBlog({ "@context": "https://schema.org", "@graph": [
      { "@type": "WebPage", "@id": `${BASE}/${v.url}`, url: `${BASE}/${v.url}`, name: v.titre, description: v.description, inLanguage: "fr-FR", about: { "@id": `${BASE}/#boutique-${ancre(proche.ville)}` } },
      { "@type": "BreadcrumbList", itemListElement: [["Accueil", `${BASE}/`], [v.nom, `${BASE}/${v.url}`]].map(([name, item], n) => ({ "@type": "ListItem", position: n + 1, name, item })) },
      { "@type": "FAQPage", mainEntity: faq.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) },
    ] }),
    corps: `
<section class="entree plein fond-terre ville-tete"><div class="wrap">
  ${fil(["Accueil", "index.html"], [v.nom])}
  <h1 class="titre titre--xl" data-monte>${v.h1.replace(v.nom, `<span class="soude">${v.nom}</span>`)}</h1>
  <p class="chapo">${v.chapo}</p>
</div></section>

<section class="bloc" aria-label="${v.h2}"><div class="wrap">
  ${lieux.length > 1 ? `${texte}
  <div class="lieux ville__lieux">
      ${lieux.map(carteLieu).join("\n      ")}
  </div>` : `<div class="ville__duo">
    ${texte}
    ${carteLieu(proche)}
  </div>`}
</div></section>

<section class="bloc plein fond-mie" aria-labelledby="t-pistes"><div class="wrap">
  <h2 class="titre titre--l" id="t-pistes" data-monte>Ce qui vous attend en boutique</h2>
  <ul class="pistes">
    ${PISTES.map(([h, t, d]) => `<li><a class="piste" href="${h}"><span class="titre titre--s">${t}</span><span>${d}</span><span class="piste__va">Découvrir ${ICONES.fleche}</span></a></li>`).join("\n    ")}
  </ul>
</div></section>

<section class="bloc" aria-labelledby="t-faq"><div class="wrap ville__bas">
  <div>
    <h2 class="titre titre--m" id="t-faq">Questions fréquentes</h2>
    <dl class="faq">
      ${faq.map(([q, r]) => `<div><dt>${q}</dt><dd>${r}</dd></div>`).join("\n      ")}
    </dl>
  </div>
  <nav aria-labelledby="t-autour">
    <h2 class="titre titre--m" id="t-autour">Aussi près de chez vous</h2>
    <ul class="communes">${VILLES.filter((y) => y !== v).map((y) => `<li><a href="${y.url}">${y.nom}</a></li>`).join("")}</ul>
  </nav>
</div></section>
${appel(`Un dessert qui marque, près ${v.de}`, "Dites-nous la date et le nombre de convives : nous préparons votre commande pour le jour venu.")}`,
  });
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */
page({
  fichier: "contact.html",
  titre: "Contact, adresses et devis | L'Arbre à Pain, Aix-en-Provence",
  description: "Nos deux boutiques, au 29 rue Espariat à Aix-en-Provence et à Mimet, avec l'itinéraire. Demandez un devis pour vos trompe-l'œil, pièces d'événement ou commandes spéciales.",
  corps: `
${entree({ titre: "Nous contacter", chapo: "Une commande, un devis, une question ? Écrivez-nous ou passez nous voir en boutique.", image: ["devis", "Poire en trompe-l'œil dans sa boîte, prête à être emportée", "sombre"] })}
<section class="bloc"><div class="wrap duo" style="align-items:start">
  <div class="pile-texte">
    <h2 class="titre titre--m">Commander ou demander un devis</h2>
    <p class="chapo">Un gâteau, une bûche, des trompe-l'œil ou une réception : dites-nous ce qu'il vous faut, nous vous répondons rapidement.</p>
    ${SITE.horaires ? `<p>${SITE.horaires}</p>` : ""}
    ${SITE.telephone ? `<a class="btn" href="tel:${SITE.telephone.replace(/\s/g, "")}">Appeler le ${SITE.telephone}</a>` : ""}
    <a class="btn btn--trait" href="${SITE.instagram}" target="_blank" rel="noopener">Nous écrire sur Instagram</a>
    <p class="note">Pour les événements, comptez idéalement trois semaines de délai.</p>
  </div>
  <form class="formulaire" id="commande" action="https://app.acco-lab.fr/api/forms/cmw5f93rc0009pgh73x5l4kll" method="POST">
    <input type="hidden" name="formulaire" value="Commande ou devis">
    <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <div class="champ"><label for="nom">Votre nom</label><input id="nom" name="Nom" autocomplete="name" required></div>
    <div class="champ"><label for="tel">Téléphone</label><input id="tel" name="Téléphone" type="tel" autocomplete="tel" required></div>
    <div class="champ"><label for="mail">E-mail</label><input id="mail" name="E-mail" type="email" autocomplete="email"></div>
    <div class="champ"><label for="demande">Votre demande</label><select id="demande" name="Demande"><option data-cle="gateau">Gâteau sur commande</option><option data-cle="buche">Bûche de Noël</option><option data-cle="trompe">Trompe-l'œil</option><option data-cle="evenement">Événement ou réception</option><option data-cle="formation">Formation</option><option data-cle="autre">Autre demande</option></select></div>
    <div class="champ"><label for="date">Date souhaitée</label><input id="date" name="Date" type="date"></div>
    <div class="champ"><label for="nb">Nombre de personnes</label><input id="nb" name="Personnes" type="number" min="1" inputmode="numeric"></div>
    <div class="champ champ--large"><label for="msg">Dites-nous en plus</label><textarea id="msg" name="Message" rows="5"></textarea></div>
    <div class="champ--large"><button class="btn" type="submit">Envoyer ma demande</button></div>
    <p class="formulaire__retour" role="status"></p>
  </form>
</div></section>
<script>(function(){var c=new URLSearchParams(location.search).get("demande"),o=c&&document.querySelector('#demande option[data-cle="'+c.replace(/[^a-z]/g,"")+'"]');if(o)o.selected=true})();</script>

<section class="bloc plein fond-mie" id="adresses" aria-labelledby="t-adresses">
  <div class="wrap">
    <div class="lieux__tete">
      <h2 class="titre titre--l" id="t-adresses" data-monte>Nos deux adresses</h2>
      <p class="chapo">Retrouvez nos créations en boutique, à Aix-en-Provence et à Mimet.</p>
    </div>
    <div class="lieux">
      ${ADRESSES.map((a) => `<article class="lieu">
        <div class="lieu__haut">
          <figure class="lieu__photo"><img src="assets/media/${a.image}" alt="${a.alt}" loading="lazy"></figure>
          <div class="lieu__texte">
            <h3 class="titre titre--m">${ICONES_PIN}${a.ville}</h3>
            <address>${a.rue}<br>${a.cp}</address>
            <p>${a.texte}</p>
          </div>
        </div>
        <iframe class="lieu__carte" src="${a.integre}" title="Carte : L'Arbre à Pain, ${a.adresse}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      </article>`).join("\n      ")}
    </div>
  </div>
</section>`,
});

page({
  fichier: "mentions-legales.html",
  titre: "Mentions légales | L'Arbre à Pain",
  description: "Mentions légales du site L'Arbre à Pain.",
  corps: `
<section class="entree plein fond-mie"><div class="wrap"><h1 class="titre titre--l">Mentions légales</h1></div></section>
<section class="bloc" style="padding-top:clamp(40px,6vw,80px)"><div class="wrap--etroit prose">
  <p><strong>Éditeur du site.</strong> ${SITE.nom}, ${SITE.ville}, ${SITE.region}. Raison sociale, SIRET et directeur de la publication : à compléter.</p>
  <p><strong>Conception et réalisation.</strong> Acco-lab, acco-lab.fr.</p>
  <p><strong>Hébergement.</strong> À compléter.</p>
  <p><strong>Crédits photographiques.</strong> Photographies d'illustration issues d'Unsplash, à remplacer par les photographies de la maison.</p>
  <p><strong>Données personnelles.</strong> Les informations transmises via le formulaire servent uniquement à répondre à votre demande. Vous pouvez demander leur suppression à tout moment.</p>
</div></section>`,
});

mkdirSync(new URL("assets/img/", import.meta.url), { recursive: true });

// Plan du site et consignes aux robots : toutes les pages publiques, sans les pages masquées (noindex).
writeFileSync(new URL("sitemap.xml", import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PLAN.filter((p) => !p.cache).map((p) => `  <url><loc>${p.url}</loc>${p.maj ? `<lastmod>${p.maj}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
writeFileSync(new URL("robots.txt", import.meta.url), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domaine}/sitemap.xml\n`);
// Liste des articles pour l'espace client ACCO (app.acco-lab.fr la lit pour afficher les articles parus).
// Les articles à venir y figurent avec leur date : l'app ne montre que ceux dont la date est passée.
writeFileSync(new URL("blog.json", import.meta.url), JSON.stringify({ articles: BLOG.map((x) => { if (!x.url || !existsSync(new URL(x.url, import.meta.url))) throw new Error(`blog.json : page introuvable pour « ${x.slug} »`); return { titre: x.titre, url: `${SITE.domaine}/${x.url}`, date: x.date }; }) }, null, 1) + "\n");
console.log("Site généré.");

// Ménage : les pages d'articles qui ne doivent pas (ou plus) être en ligne sont supprimées.
{
  const attendues = new Set(BLOG.map((x) => x.url));
  for (const f of readdirSync(new URL(".", import.meta.url))) if (/^blog-.+\.html$/.test(f) && !attendues.has(f)) unlinkSync(new URL(f, import.meta.url));
}
