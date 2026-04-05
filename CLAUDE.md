# CLAUDE.md — Steering Shooter (8-ShooterGame)

Context file for AI assistants working on this project.

---

## Project Summary

Top-down shooter in **p5.js global mode** (no modules, no bundler).
All AI-driven entities use **Craig Reynolds steering behaviors**.
The `BehaviorManager` class wires behaviors onto every `Vehicle`.

---

## Hard Rules

### 1. Every visible object MUST extend Vehicle

```js
class Bullet  extends Vehicle {}  // ✅
class AmmoDrop extends Vehicle {} // ✅
class Bullet  {}                  // ❌ forbidden
```

### 2. All base behaviors live in Vehicle — never duplicate them

`vehicle.js` contains: `seek`, `flee`, `arrive`, `pursue`, `evade`, `wander`, `avoidObstacles`, `boundaries`.
Do **not** re-implement these in subclasses.

### 3. Use BehaviorManager for force combination

```js
// ✅ correct
this.behaviorManager
  .add('pursue', v => v.pursue(this.player), 1.5)
  .add('wander', v => v.wander(), 0.4, false);
this.applyForce(this.behaviorManager.compute());

// ❌ wrong — manual weighted sum without manager
let f = this.pursue(target).mult(1.5);
f.add(this.wander().mult(0.4));
this.applyForce(f);
```

### 4. Never mutate position directly

```js
this.pos.add(this.vel);   // ❌ — use applyForce + update()
this.applyForce(force);   // ✅
```

### 5. Load order in index.html

```
p5.min.js → map.js → behaviormanager.js → vehicle.js → [entities] → sketch.js
```
`behaviormanager.js` MUST come before `vehicle.js` (Vehicle constructor uses it).

---

## File Map

```
behaviormanager.js   BehaviorManager class — must load before vehicle.js
vehicle.js           Base class: pos/vel/acc + all steering methods + behaviorManager
player.js            Player extends Vehicle
enemy.js             Enemy extends Vehicle (abstract base)
soldier.js           Soldier extends Enemy  — uses behaviorManager
monster.js           Monster extends Enemy  — uses behaviorManager
boss.js              Boss    extends Enemy  — uses behaviorManager
bullet.js            Bullet  extends Vehicle
ammodrop.js          AmmoDrop  extends Vehicle
healthdrop.js        HealthDrop extends Vehicle
gundrop.js           GunDrop   extends Vehicle  (+ GUN_SPECS + BOSS_GUN_DROP consts)
door.js              Door  extends Vehicle
trap.js              Trap  extends Vehicle
map.js               GameMap (not a Vehicle — it's static world geometry)
sounds.js            SFX singleton — Web Audio API procedural sounds
sketch.js            p5.js draw loop, game state machine, HUD, shop
```

---

## Game State Machine

```
'start' → (Enter) → 'playing' ↔ 'paused'
'playing' → (door entered)  → 'transition' → 'bossroom' ↔ 'paused'
'bossroom' → (boss dead)    → 'shop'
'shop'     → (upgrade chosen) → 'bossroom'
'bossroom' → (exit entered) → 'transition' → 'playing' | 'win'
'playing'/'bossroom' → (health=0) → 'gameover'
```

---

## BehaviorManager API (quick ref)

```js
bm.add(name, fn, weight, active)  // fn: (vehicle) => p5.Vector
bm.remove(name)
bm.enable(name) / bm.disable(name) / bm.toggle(name)
bm.setWeight(name, w)
bm.isActive(name)  → bool
bm.list()          → [{name, weight, active}]
bm.compute()       → p5.Vector  (weighted sum of active forces)
bm.save()          → snapshot
bm.load(snapshot)
bm.saveAs('presetName')
bm.loadPreset('presetName')
BehaviorManager.listPresets()
```

---

## Steering Behavior Weights (current tuning)

| Entity  | Behavior       | Weight | Default |
|---------|---------------|--------|---------|
| Soldier | avoid         | 3.0    | on      |
| Soldier | pursue        | 1.5    | off     |
| Soldier | seek          | 0.9    | off     |
| Soldier | wander        | 0.7    | off     |
| Monster | avoid         | 3.0    | on      |
| Monster | arrive        | 2.0    | off     |
| Monster | wander        | 1.0    | on      |
| Boss    | avoid         | 2.5    | on      |
| Boss    | pursue        | 1.2    | on      |
| Boss    | charge (ph.3) | 0.6    | off     |

---

## p5.js Global Mode Constraints

- No `import`/`export` — everything is global
- All p5 functions (`createVector`, `random`, `noise`, `frameCount`, …) are globally available inside class methods
- `width` / `height` are available after `createCanvas()` — do NOT use them in class field initializers
- Scripts load synchronously in the order listed in `index.html`

---

## What NOT to do

- Do not add `console.log` in production paths (runs 60×/sec)
- Do not create non-Vehicle animated entities
- Do not split `vehicle.js` base behaviors into separate files
- Do not use `async/await` or ES modules
- Do not break the `behaviorManager.compute()` pattern in Soldier/Monster/Boss
