// ─── BehaviorManager ─────────────────────────────────────────────────────────
// Gestionnaire de comportements de pilotage (Steering Behavior Manager).
//
// Usage minimal :
//   this.behaviorManager
//     .add('pursue', v => v.pursue(target), 1.5)
//     .add('wander', v => v.wander(),       0.4, false)  // disabled par défaut
//
//   // Dans applyBehaviors() :
//   this.applyForce(this.behaviorManager.compute());
//
// API :
//   add(name, fn, weight, active) → this   (chainable)
//   remove(name)                  → this
//   enable(name)                  → this
//   disable(name)                 → this
//   setWeight(name, w)            → this
//   isActive(name)                → bool
//   compute()                     → p5.Vector  (somme pondérée des forces actives)
//   save()                        → snapshot object  (poids + états)
//   load(snapshot)                → this
//   saveAs(presetName)            → this  (bibliothèque globale)
//   loadPreset(presetName)        → this
//   list()                        → [{name, weight, active}, ...]
// ─────────────────────────────────────────────────────────────────────────────

class BehaviorManager {
  constructor(vehicle) {
    this._vehicle   = vehicle;
    this._behaviors = new Map(); // name → { fn, weight, active }
  }

  // ── Enregistrement ────────────────────────────────────────────────────────
  // fn      : (vehicle) => p5.Vector   — retourne la force de steering brute
  // weight  : multiplicateur de la force (défaut 1.0)
  // active  : activé par défaut (défaut true)
  add(name, fn, weight = 1.0, active = true) {
    this._behaviors.set(name, { fn, weight, active });
    return this;
  }

  remove(name) {
    this._behaviors.delete(name);
    return this;
  }

  // ── Activation / désactivation ────────────────────────────────────────────
  enable(name) {
    if (this._behaviors.has(name)) this._behaviors.get(name).active = true;
    return this;
  }

  disable(name) {
    if (this._behaviors.has(name)) this._behaviors.get(name).active = false;
    return this;
  }

  // Bascule l'état actif d'un comportement
  toggle(name) {
    if (this._behaviors.has(name)) {
      let b = this._behaviors.get(name);
      b.active = !b.active;
    }
    return this;
  }

  // ── Poids ─────────────────────────────────────────────────────────────────
  setWeight(name, w) {
    if (this._behaviors.has(name)) this._behaviors.get(name).weight = w;
    return this;
  }

  getWeight(name) {
    return this._behaviors.has(name) ? this._behaviors.get(name).weight : 0;
  }

  // ── Inspection ────────────────────────────────────────────────────────────
  isActive(name) {
    return this._behaviors.has(name) && this._behaviors.get(name).active;
  }

  has(name) { return this._behaviors.has(name); }

  list() {
    return [...this._behaviors.entries()].map(([name, b]) => ({
      name,
      weight: b.weight,
      active: b.active,
    }));
  }

  // ── Calcul — cœur du manager ──────────────────────────────────────────────
  // Itère tous les comportements actifs, somme les forces pondérées.
  // Respecte la loi de Reynolds : steering = desired - velocity (dans Vehicle)
  compute() {
    let total = createVector(0, 0);
    for (let [, b] of this._behaviors) {
      if (!b.active) continue;
      let f = b.fn(this._vehicle);
      if (f) total.add(p5.Vector.mult(f, b.weight));
    }
    return total;
  }

  // ── Presets — sauvegarde / chargement ─────────────────────────────────────
  // Un preset sérialise les POIDS et ÉTATS actifs (pas les fonctions).
  // Les fonctions sont du code et ne peuvent pas être sérialisées.

  // Retourne un snapshot des poids et états courants
  save() {
    let snapshot = {};
    for (let [name, b] of this._behaviors) {
      snapshot[name] = { weight: b.weight, active: b.active };
    }
    return snapshot;
  }

  // Applique un snapshot : restaure poids et états pour les noms connus
  load(snapshot) {
    for (let [name, cfg] of Object.entries(snapshot)) {
      if (this._behaviors.has(name)) {
        let b     = this._behaviors.get(name);
        b.weight  = cfg.weight;
        b.active  = cfg.active;
      }
    }
    return this;
  }

  // Sauvegarde le snapshot courant dans la bibliothèque globale
  saveAs(presetName) {
    BehaviorManager._library[presetName] = this.save();
    return this;
  }

  // Charge un preset nommé depuis la bibliothèque globale
  loadPreset(presetName) {
    if (BehaviorManager._library[presetName]) {
      this.load(BehaviorManager._library[presetName]);
    }
    return this;
  }

  // ── Bibliothèque globale de presets ───────────────────────────────────────
  // Partagée entre toutes les instances (presets de configuration d'entités)
  static _library = {};

  static savePreset(name, snapshot) {
    BehaviorManager._library[name] = snapshot;
  }

  static getPreset(name) {
    return BehaviorManager._library[name] || null;
  }

  static listPresets() {
    return Object.keys(BehaviorManager._library);
  }

  // Efface tous les presets (reset)
  static clearLibrary() {
    BehaviorManager._library = {};
  }
}
