# Kanto Survivors

Auto-battler Pokémon Gen 1 inspiré de Vampire Survivors.
Tu te déplaces, tes Pokémon te suivent et combattent automatiquement les vagues d'ennemis. Entre chaque vague, tu choisis une récompense (recrue, soin, EVs, objet, PV max). À la fin de chaque zone, affronte un champion d'arène. Vaincs Red pour terminer l'aventure.

## Lancer en local

Aucun build requis. Les ES Modules nécessitent un serveur HTTP (pas d'ouverture en `file://`) :

```bash
npx serve .
# ou
python3 -m http.server 8080
```

Puis ouvrir http://localhost:8080

## Contrôles

- **ZQSD** ou **flèches** : déplacer le dresseur / naviguer dans les menus
- **Entrée** ou **Espace** : valider
- **Échap** : retour au menu (avec sauvegarde auto)

## Déploiement GitHub + Vercel

```bash
cd pokemon-autobattler
git init
git add .
git commit -m "Initial release"
git branch -M main
git remote add origin git@github.com:<ton-user>/<ton-repo>.git
git push -u origin main
```

Puis dans Vercel :
1. https://vercel.com/new → Import Git Repository
2. Si le projet est dans un sous-dossier, configure **Root Directory** = `pokemon-autobattler`
3. Framework Preset : **Other** · Build Command : *(laisser vide)* · Output Directory : *(laisser vide)*
4. Deploy

## Contenu

- 151 Pokémon de Kanto (Gen 1) avec stats, types, évolutions fidèles
- Sprites Game Boy Crystal (PokeAPI CDN)
- Shinies rares (1/512) avec bonus de stats
- Système d'EV custom (max 252/stat, 510 total) + IVs (0-31)
- 15 types avec table d'efficacité Gen 1
- 9 zones de Kanto, chacune avec ses encounters et son champion
- 8 arènes (Pierre, Ondine, Major Bob, Erika, Koga, Morali, Auguste, Giovanni) + Red en boss final
- 8 objets passifs (Lunettes Noires, Amulette Macho, Charme Chance, Baie Oran...)

## Architecture

```
src/
├── main.js                   point d'entrée
├── core/
│   ├── Game.js               orchestrateur, état global, boucle de jeu
│   ├── SceneManager.js       state machine (MENU, ARENA, CHOICE, BOSS, GAME_OVER, VICTORY)
│   ├── Input.js              clavier/souris
│   └── Storage.js            localStorage
├── scenes/
│   ├── MenuScene.js          écran-titre
│   ├── ArenaScene.js         gameplay principal (déplacement + combat auto)
│   ├── ChoiceScene.js        choix entre vagues
│   ├── BossScene.js          combat de champion / Red
│   ├── GameOverScene.js
│   └── VictoryScene.js
├── entities/
│   ├── PokemonEntity.js      entité visible (allié ou ennemi)
│   ├── Projectile.js
│   └── FloatingText.js
├── systems/
│   ├── Stats.js              IV/EV/formules Gen 1
│   ├── Shiny.js              taux 1/512
│   ├── Pokemon.js            classe Pokémon (XP, EV, évolution, dégâts)
│   ├── Evolution.js          chaînes d'évolution
│   ├── Combat.js             formule de dégâts + récompenses XP/EV
│   ├── Team.js               équipe max 6
│   └── WaveSpawner.js        spawn d'ennemis hors écran
└── data/
    ├── types.js              table d'efficacité 15 types
    ├── pokemons.js           151 Pokémon Kanto
    ├── sprites.js            CDN PokeAPI
    ├── moves.js              une attaque par type
    ├── items.js              objets passifs
    ├── zones.js              9 zones Kanto
    └── gymLeaders.js         8 champions + Red
```

## Roadmap

- [x] Étape 1 — Boucle de gameplay principale
- [x] Étape 2 — Systèmes (stats, EV, shinies, évolutions)
- [x] Étape 3 — Combat auto-battler
- [x] Étape 4 — Déplacement et vagues d'ennemis
- [x] Étape 5 — Équipe Pokémon
- [x] Étape 6 — Choix entre les combats
- [x] Étape 7 — Champions d'arène
- [x] Étape 8 — Boss final Red
- [x] Étape 9 — Progression des zones de Kanto
- [x] Étape 10 — Interface et équilibrage initial

## Pistes d'amélioration

- Audio (musique de zone, SFX d'attaque)
- Pokédex visible depuis le menu
- Choix manuel d'évolution (pour les évos par pierre)
- Plus d'attaques par Pokémon (pool aléatoire)
- Mode infini après Red avec ennemis légendaires
