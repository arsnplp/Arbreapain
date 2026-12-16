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

## Référencement local : Aix-en-Provence d'abord

Ce site est celui de la boutique d'Aix-en-Provence (29 rue Espariat). Cette règle prime sur toute autre consigne, y compris celle de la tâche planifiée :

- la ville à citer dans un article est **Aix-en-Provence**, deux à trois fois, naturellement ;
- ne jamais citer Mimet seul ; Mimet peut apparaître une fois au plus, toujours après Aix (« à Aix-en-Provence et à Mimet ») ;
- le champ `resume` (meta description) cite Aix-en-Provence, pas Mimet.

## Articles de fête et article épinglé

Les huit articles de fête de la maison (tableau `FETES` de `build.mjs`) ne sont pas tous en ligne en même temps : chacun sort tout seul au début de la période de sa fête, avec cette date, puis reste dans le blog. Les périodes : galette (1er au 31 janvier), Saint-Valentin (1er au 14 février), Pâques (les 20 jours avant, jusqu'au lundi), fête des mères (les 14 jours avant), fête des pères (les 13 jours avant), automne (15 au 31 octobre), Noël (20 novembre au 25 décembre), réveillon (26 au 31 décembre).

Pendant une période de fête, l'article de cette fête est épinglé en tête du blog ; hors période, c'est le dernier article en date qui est à la une.

Conséquences pour l'article du jour :

- ne pas écrire d'article sur une fête qui a déjà son article dans `FETES`, même s'il n'est pas encore en ligne : il sortira à sa date ;
- ne faire de lien que vers une page `blog-….html` qui existe dans le dépôt ;
- `node build.mjs` peut créer ou supprimer des pages `blog-….html` d'articles de fête : c'est normal, laissez ces changements dans le commit ;
- le champ facultatif `"saison"` (`galette`, `valentin`, `paques`, `meres`, `peres`, `halloween`, `noel`, `nouvel-an`) ne sert que si le propriétaire demande un nouvel article de fête : le plus récent article portant ce champ remplace alors l'article de la maison comme article épinglé.
- deux articles du fichier ne portent jamais la même date, et aucune date n'est dans le futur : la génération s'arrête sinon.

## Liens internes et adresse (fait par la génération)

`node build.mjs` ajoute tout seul, dans chaque article :

- des liens vers les pages du site sur la première mention de certains sujets (trompe-l'œil, bûche de Noël, baguette de tradition, réception ou buffet, commande, ingrédients, pâtisseries ou entremets, Aix-en-Provence), quatre au plus, un par paragraphe ;
- un bloc « Où nous trouver » en fin d'article, avec les deux adresses et les liens vers la boulangerie, les produits, les trompe-l'œil et la page Contact.

Pour l'article du jour : écrire naturellement ces sujets dans le texte (au moins deux ou trois), citer une fois « notre boutique du 29 rue Espariat, à Aix-en-Provence », et ne pas recopier le bloc d'adresses à la main. Un lien écrit à la main reste possible : la génération n'en ajoute alors pas d'autre dans le même paragraphe. Ne pas faire de lien vers les pages `patisserie-….html` (pages locales, liées depuis le pied de page uniquement).
