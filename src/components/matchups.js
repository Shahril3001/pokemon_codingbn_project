// Attacking type: defending types it hits for 2x, 0.5x and 0x
const chart = {
  Normal: ['', 'Rock Steel', 'Ghost'],
  Fire: ['Grass Ice Bug Steel', 'Fire Water Rock Dragon', ''],
  Water: ['Fire Ground Rock', 'Water Grass Dragon', ''],
  Electric: ['Water Flying', 'Electric Grass Dragon', 'Ground'],
  Grass: ['Water Ground Rock', 'Fire Grass Poison Flying Bug Dragon Steel', ''],
  Ice: ['Grass Ground Flying Dragon', 'Fire Water Ice Steel', ''],
  Fighting: ['Normal Ice Rock Dark Steel', 'Poison Flying Psychic Bug Fairy', 'Ghost'],
  Poison: ['Grass Fairy', 'Poison Ground Rock Ghost', 'Steel'],
  Ground: ['Fire Electric Poison Rock Steel', 'Grass Bug', 'Flying'],
  Flying: ['Grass Fighting Bug', 'Electric Rock Steel', ''],
  Psychic: ['Fighting Poison', 'Psychic Steel', 'Dark'],
  Bug: ['Grass Psychic Dark', 'Fire Fighting Poison Flying Ghost Steel Fairy', ''],
  Rock: ['Fire Ice Flying Bug', 'Fighting Ground Steel', ''],
  Ghost: ['Psychic Ghost', 'Dark', 'Normal'],
  Dragon: ['Dragon', 'Steel', 'Fairy'],
  Dark: ['Psychic Ghost', 'Fighting Dark Fairy', ''],
  Steel: ['Ice Rock Fairy', 'Fire Water Electric Steel', ''],
  Fairy: ['Fighting Dragon Dark', 'Fire Poison Steel', ''],
}

function multiplier(attack, defender) {
  const [double, half, none] = chart[attack].map((list) => list.split(' '))
  if (none.includes(defender)) return 0
  if (double.includes(defender)) return 2
  return half.includes(defender) ? 0.5 : 1
}

export function matchups(types) {
  const all = Object.keys(chart).map((name) => ({
    name,
    value: types.reduce((total, t) => total * multiplier(name, t), 1),
  }))
  const list = (test) =>
    all.filter((m) => test(m.value))
      .sort((a, b) => b.value - a.value)
      .map((m) => `${m.name}${m.value === 4 ? ' (4×)' : m.value === 0.25 ? ' (¼×)' : ''}`)
      .join(', ') || 'None'
  return {
    weak: list((v) => v > 1),
    resist: list((v) => v > 0 && v < 1),
    immune: list((v) => v === 0),
  }
}
