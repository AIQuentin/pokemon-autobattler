/**
 * Une attaque par type — simple, suffit pour l'auto-battler.
 * power : puissance de base
 * cooldown : délai entre 2 tirs (s)
 * range : portée en pixels
 * speed : vitesse du projectile (px/s)
 * color : couleur du projectile
 */
export const MOVE_BY_TYPE = {
  Normal:    { name: 'Charge',          power: 35, cooldown: 0.9, range: 90,  speed: 240, color: '#ddd' },
  Feu:       { name: 'Flammèche',       power: 40, cooldown: 1.1, range: 110, speed: 220, color: '#ff7043' },
  Eau:       { name: 'Pistolet à O',    power: 40, cooldown: 1.0, range: 100, speed: 240, color: '#42a5f5' },
  Plante:    { name: 'Fouet Lianes',    power: 38, cooldown: 1.0, range: 95,  speed: 220, color: '#66bb6a' },
  'Électrik':{ name: 'Éclair',          power: 40, cooldown: 0.8, range: 110, speed: 320, color: '#ffeb3b' },
  Glace:     { name: 'Onde Boréale',    power: 42, cooldown: 1.2, range: 100, speed: 220, color: '#80deea' },
  Combat:    { name: 'Coup Karaté',     power: 45, cooldown: 1.0, range: 60,  speed: 280, color: '#bf360c' },
  Poison:    { name: 'Choc Venin',      power: 38, cooldown: 1.0, range: 95,  speed: 220, color: '#9c27b0' },
  Sol:       { name: 'Onde de Choc',    power: 40, cooldown: 1.1, range: 90,  speed: 200, color: '#a1887f' },
  Vol:       { name: 'Cru-Aile',        power: 38, cooldown: 0.9, range: 110, speed: 260, color: '#90caf9' },
  Psy:       { name: 'Psyko',           power: 45, cooldown: 1.1, range: 110, speed: 240, color: '#ec407a' },
  Insecte:   { name: 'Choc Mental',     power: 35, cooldown: 0.9, range: 90,  speed: 220, color: '#9ccc65' },
  Roche:     { name: 'Jet-Pierres',     power: 42, cooldown: 1.2, range: 95,  speed: 200, color: '#a1887f' },
  Spectre:   { name: 'Léchouille',      power: 38, cooldown: 1.0, range: 95,  speed: 220, color: '#7e57c2' },
  Dragon:    { name: 'Colère',          power: 50, cooldown: 1.2, range: 100, speed: 240, color: '#5e35b1' },
};

export function moveFor(types) {
  // 1er type prioritaire
  return MOVE_BY_TYPE[types[0]] || MOVE_BY_TYPE.Normal;
}
