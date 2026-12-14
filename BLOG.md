# Publier un article de blog

Le site est généré par `node build.mjs` (aucune dépendance). **Ne modifiez jamais un fichier `.html` à la main** : ils sont réécrits à chaque génération.

Un article du blog s'ajoute en trois gestes :

1. ajouter un objet **en tête** du tableau de `blog-articles.json` ;
2. lancer `node build.mjs` ;
3. committer tous les fichiers modifiés (le `.json` et les `.html` régénérés) et pousser sur la branche `gh-pages`.

La génération crée `blog-<slug>.html`, met l'article le plus récent à la une de `blog.html` et l'ajoute aux « articles en lien ». Elle s'arrête avec un message clair si un champ manque, si le slug existe déjà ou si l'image n'existe pas.

## Format d'un article

```json
{
  "slug": "choisir-son-pain-pour-le-fromage",
  "date": "2027-01-15",
  "image": "assets/media/entetes/boutique.webp",
  "alt": "Baguettes de tradition sorties du four, croûte dorée",
  "titre": "Quel pain choisir pour un plateau de fromages",
  "cat": "Conseils",
  "accroche": "la croûte, la mie et le fromage",
  "resume": "Une ou deux phrases, 150 à 160 caractères : c'est la meta description et l'extrait affiché sur les cartes.",
  "intro": "Le paragraphe d'ouverture de l'article.",
  "parties": [
    { "h": "Titre de la première partie", "p": ["Premier paragraphe.", "Deuxième paragraphe."] },
    { "h": "Titre de la deuxième partie", "p": ["…"] },
    { "h": "Titre de la troisième partie", "p": ["…"] },
    { "h": "Titre de la quatrième partie", "p": ["…"] }
  ],
  "conseil": "Le texte de l'encadré « Le conseil du laboratoire », affiché après la première partie.",
  "liste": ["<strong>Premier point</strong> : son explication.", "<strong>Deuxième point</strong> : son explication."],
  "apres": 1,
  "citation": "Une phrase courte, affichée en citation avant la dernière partie.",
  "appel": ["Titre de l'encart « Sur commande »", "Une phrase qui invite à écrire à la maison."]
}
```

- `slug` : minuscules, chiffres et tirets, sans accents ; unique (y compris par rapport aux articles de fête déjà dans `build.mjs`).
- `date` : date de publication, `AAAA-MM-JJ`.
- `image` : chemin d'une image **déjà présente** dans le dépôt, depuis la racine. Format paysage de préférence.
- `cat` : une catégorie courte. Celles déjà utilisées : `Tradition`, `Conseils`, `Recevoir`, `Offrir`.
- `accroche` : quelques mots en minuscules, sans point final, affichés en italique sous le titre.
- `parties` : 4 ou 5 parties (3 au minimum), chacune avec un titre `h` et un ou plusieurs paragraphes `p`.
- `liste` : 2 à 4 points, affichés en liste à puces après la partie d'indice `apres` (0 = la première).
- `appel` : exactement deux textes, le titre et la phrase de l'encart qui renvoie vers `contact.html`.
- Seuls `<strong>`, `<em>` et `<a href="…">` sont permis dans les textes. Les liens internes pointent vers une page existante (`boutique.html`, `produits.html`, `trompe-l-oeil.html`, `evenements.html`, `ingredients.html`, `equipe.html`, `contact.html`).
- Les espaces insécables avant `: ; ? !` et autour des guillemets français sont ajoutés par la génération : écrivez des espaces normales.

Les huit articles de fête (galette, Saint-Valentin, Pâques…) restent définis dans `build.mjs` (tableau `FETES`) parce qu'ils sont liés aux headers de saison de l'accueil. Ne les déplacez pas.
