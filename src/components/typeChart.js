const chart = `Normal::Rock Steel:Ghost
Fire:Grass Ice Bug Steel:Fire Water Rock Dragon:
Water:Fire Ground Rock:Water Grass Dragon:
Electric:Water Flying:Electric Grass Dragon:Ground
Grass:Water Ground Rock:Fire Grass Poison Flying Bug Dragon Steel:
Ice:Grass Ground Flying Dragon:Fire Water Ice Steel:
Fighting:Normal Ice Rock Dark Steel:Poison Flying Psychic Bug Fairy:Ghost
Poison:Grass Fairy:Poison Ground Rock Ghost:Steel
Ground:Fire Electric Poison Rock Steel:Grass Bug:Flying
Flying:Grass Fighting Bug:Electric Rock Steel:
Psychic:Fighting Poison:Psychic Steel:Dark
Bug:Grass Psychic Dark:Fire Fighting Poison Flying Ghost Steel Fairy:
Rock:Fire Ice Flying Bug:Fighting Ground Steel:
Ghost:Psychic Ghost:Dark:Normal
Dragon:Dragon:Steel:Fairy
Dark:Psychic Ghost:Fighting Dark Fairy:
Steel:Ice Rock Fairy:Fire Water Electric Steel:
Fairy:Fighting Dragon Dark:Fire Poison Steel:`.split("\n").map((row) => {
  const [type, ...lists] = row.split(":");
  const [strong, weak, none] = lists.map((list) => list.split(" "));
  return { type, strong, weak, none };
});

function multiplier(attack, defenders) {
  return defenders.reduce((total, d) =>
    total * (attack.none.includes(d) ? 0 : attack.strong.includes(d) ? 2 : attack.weak.includes(d) ? 0.5 : 1), 1);
}

export function analyseTeam(members) {
  const teamTypes = members.map((p) => p.type.split("/"));
  const own = new Set(teamTypes.flat());
  const hit = (defender) => chart.some((a) => own.has(a.type) && a.strong.includes(defender));
  const all = chart.map((a) => a.type);
  return {
    covered: all.filter(hit),
    uncovered: all.filter((t) => !hit(t)),
    shared: chart.filter((a) => teamTypes.filter((t) => multiplier(a, t) > 1).length >= 2).map((a) => a.type),
  };
}

export function typeProfile(types) {
  const scores = chart.map((a) => [a.type, multiplier(a, types)]);
  const list = (test) => scores.filter(([, m]) => test(m)).map(([t, m]) => `${t} ${m}×`).join(", ") || "None";
  return { weak: list((m) => m > 1), resist: list((m) => m > 0 && m < 1), immune: list((m) => m === 0) };
}

// Best multiplier one Pokémon's own types achieve against another
export function bestHit(attackers, defenders) {
  return Math.max(...chart.filter((a) => attackers.includes(a.type)).map((a) => multiplier(a, defenders)));
}
