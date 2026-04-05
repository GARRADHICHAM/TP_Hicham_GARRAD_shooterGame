# Steering Shooter — 8-ShooterGame

Jeu de tir top-down en JavaScript / p5.js, basé sur les **Steering Behaviors** de Craig Reynolds.
3 niveaux · 3 boss · Système d'armes · Shop d'améliorations · Son procédural.

## 🎮 Jouer en ligne

**[▶ https://garradhicham.github.io/TP_Hicham_GARRAD_shooterGame/](https://garradhicham.github.io/TP_Hicham_GARRAD_shooterGame/)**

---

## 🎥 Vidéo de présentation

[![Steering Shooter — IA Autonome avec Steering Behaviors | TP M2 IA2](https://img.youtube.com/vi/p_eXmqChoKE/0.jpg)](https://youtu.be/p_eXmqChoKE)

---

## Lancer le jeu

```bash
# Depuis la racine du repo
python3 -m http.server 8000
# Ouvrir : http://localhost:8000/8-ShooterGame/index.html
```

---

## Contrôles

| Touche | Action |
|--------|--------|
| `WASD` / `↑↓←→` | Déplacer |
| `Souris` | Viser |
| `Clic gauche` | Tirer |
| `R` | Recharger |
| `P` | Pause / Reprendre |
| `M` | Couper / activer le son |
| `O` | Mode debug (vecteurs IA) |
| `Entrée` | Démarrer / Rejouer |

---

## Architecture Vehicle

Toutes les entités animées héritent de `Vehicle` (Craig Reynolds, 1999).

```
Vehicle  (vehicle.js)
│   behaviorManager : BehaviorManager   ← propriété par défaut sur TOUT vehicle
│
├── Player          (player.js)
│
├── Enemy           (enemy.js)
│   ├── Soldier     (soldier.js)   — Pursue + Seek + Wander + AvoidObstacles
│   ├── Monster     (monster.js)   — Arrive + Wander + AvoidObstacles
│   └── Boss        (boss.js)      — Pursue + Charge + AvoidObstacles
│
├── Bullet          (bullet.js)    — projectile à vitesse constante
├── AmmoDrop        (ammodrop.js)  — objet animé
├── HealthDrop      (healthdrop.js)— objet animé
├── GunDrop         (gundrop.js)   — objet animé (bob + rotation)
├── Door            (door.js)      — portail animé
└── Trap            (trap.js)      — piège animé (rotation / flammes)
```

---

## BehaviorManager

Chaque `Vehicle` possède un `behaviorManager` qui gère les comportements de pilotage.

### API

```javascript
// Enregistrement (chainable)
vehicle.behaviorManager
  .add('pursue', v => v.pursue(target), 1.5)        // nom, fn, poids
  .add('wander', v => v.wander(),       0.4, false); // 4e arg = actif par défaut

// Activation / désactivation à la volée
vehicle.behaviorManager.enable('pursue').disable('wander');
vehicle.behaviorManager.toggle('wander');
vehicle.behaviorManager.setWeight('pursue', 2.0);

// Calcul — retourne la somme pondérée des forces actives
let force = vehicle.behaviorManager.compute();
vehicle.applyForce(force);

// Inspection
vehicle.behaviorManager.isActive('pursue'); // → bool
vehicle.behaviorManager.list();             // → [{name, weight, active}, ...]

// Presets — sauvegarde / chargement
let snap = vehicle.behaviorManager.save();  // snapshot {name: {weight, active}}
vehicle.behaviorManager.load(snap);

vehicle.behaviorManager.saveAs('agressif'); // bibliothèque globale
vehicle.behaviorManager.loadPreset('agressif');

BehaviorManager.listPresets();  // → ['agressif', ...]
```

### Exemple — Soldier

```javascript
// Constructeur
this.behaviorManager
  .add('avoid',  v => v.avoidObstacles(this._obstacles), 3.0)
  .add('pursue', v => v.pursue(this.player),             1.5, false)
  .add('seek',   v => v.seek(this.lastKnownPos),         0.9, false)
  .add('wander', v => v.wander(),                        0.7, false);

// applyBehaviors() — sélection d'action
if (canSee) {
  this.behaviorManager.enable('pursue').disable('seek').disable('wander');
} else {
  this.behaviorManager.disable('pursue').enable('seek').disable('wander');
}
this.applyForce(this.behaviorManager.compute());
```

---

## Comportements utilisés

| Entité  | Seek | Flee | Pursue | Arrive | Wander | AvoidObstacles |
|---------|:----:|:----:|:------:|:------:|:------:|:--------------:|
| Player  | —    | —    | —      | —      | —      | —              |
| Soldier | ✓    | —    | ✓      | —      | ✓      | ✓              |
| Monster | —    | —    | —      | ✓      | ✓      | ✓              |
| Boss    | —    | —    | ✓      | —      | —      | ✓              |

---

## Fichiers

| Fichier | Rôle |
|---------|------|
| `behaviormanager.js` | Gestionnaire de comportements (BehaviorManager) |
| `vehicle.js` | Classe de base — tous les comportements de Reynolds |
| `player.js` | Joueur — tir, recharge, armes, HUD |
| `enemy.js` | Classe abstraite Enemy |
| `soldier.js` | Ennemi tireur (IA multi-comportements) |
| `monster.js` | Ennemi corps-à-corps (IA multi-comportements) |
| `boss.js` | Boss à phases (IA multi-comportements) |
| `bullet.js` | Projectile |
| `ammodrop.js` | Ramassable munitions |
| `healthdrop.js` | Ramassable soins |
| `gundrop.js` | Ramassable arme + specs des armes |
| `door.js` | Portail de niveau |
| `trap.js` | Piège (piques / feu) |
| `map.js` | Grilles de niveaux + rendu 2.5D + obstacles |
| `sounds.js` | Moteur audio procédural (Web Audio API) |
| `sketch.js` | Boucle principale, états de jeu, HUD, shop |

---

## Progression

```
Start Screen
  └─ [Entrée] → Niveau 1 (playing)
                  └─ Tous ennemis morts → Portail → Boss Titan
                      └─ Boss mort → Shop → Niveau 2
                          └─ Boss Phantom → Shop → Niveau 3
                              └─ Boss Nécro → VICTOIRE
```

---

## Son procédural

Tous les sons sont synthétisés via Web Audio API (aucun fichier audio).
Oscillateurs, filtres, LFO, bruit blanc — voir `sounds.js`.

---

## 🛠 IDE et outils IA

- **IDE** : Visual Studio Code avec l'extension **Claude Code**
- **Modèle IA** : **Claude Sonnet 4.6** (Anthropic) — utilisé via Claude Code CLI directement dans le terminal VS Code
- **Utilisation** : conception de l'architecture, génération de code, débogage, refactoring (BehaviorManager, rendu du jeu, machine à états)
- **Fichier de contexte fourni à l'IA** : `CLAUDE.md` (dans ce dossier) + `AGENTS.md` (racine du repo)

---

## MON EXPÉRIENCE

### Pourquoi ce jeu ?

J'ai choisi ce jeu parce que j'aime les jeux de tir. J'ai voulu créer quelque chose qui vient de mon imagination, un jeu que j'aurais envie de jouer moi-même. Le shooter top-down était parfait pour ça : on peut y intégrer les steering behaviors de façon naturelle, et en même temps rendre le jeu fun et challengeant. C'était l'occasion de combiner le cours avec quelque chose qui me plaisait vraiment.

### Comportements choisis

J'ai utilisé **Pursue** pour les soldats et les boss, c'est plus efficace que Seek car l'ennemi anticipe où je vais, pas juste où je suis. Les soldats font aussi du **Seek vers la dernière position connue** quand ils perdent ma trace, ce qui évite qu'ils s'arrêtent dès que je passe derrière un mur. Les monstres utilisent **Arrive** pour ralentir au contact, et tous les ennemis ont **AvoidObstacles** pour ne pas rester bloqués dans les coins.

### Réglage

La partie la plus longue. Le poids d'AvoidObstacles a dû monter à 3.0 sinon les ennemis se coinçaient encore dans les angles. Pour Pursue j'ai laissé 1.5 — au-dessus ça devenait trop agressif et le jeu n'était plus fun.

### Difficultés rencontrées

- **Ennemis bloqués dans les coins** — deux murs en angle pouvaient chacun être en dessous du seuil de détection d'AvoidObstacles, donc la force retournait zéro. Augmenter le poids à 3.0 a réglé le problème.
- **Réglage des poids des behaviors** — trouver le bon équilibre entre Pursue, Wander et AvoidObstacles a demandé beaucoup d'essais. Trop fort et les ennemis devenaient soit impossibles soit bloqués, pas assez fort et ça se voyait pas.
- **Combiner plusieurs behaviors sans qu'ils se contredisent** — par exemple Pursue et AvoidObstacles peuvent tirer dans des directions opposées. Il fallait bien doser pour que le résultat reste cohérent et naturel.
- **Machine à états du shop** — gérer la transition boss → shop → niveau suivant sans casser les autres états a demandé une restructuration du code.

---

## Auteur

**Hicham Garrad** — M2 IA2 2025/2026
