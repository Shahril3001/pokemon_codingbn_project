// Order matches the stats array from useCatalogue
export const STATS = { hp: "HP", attack: "Attack", defense: "Defense", spatk: "Sp. Atk", spdef: "Sp. Def", speed: "Speed" };
export const statKeys = Object.keys(STATS);

export function statValue(pokemon, sortBy) {
  return sortBy === "total" ? pokemon.total : pokemon.stats?.[statKeys.indexOf(sortBy)];
}

export function sortRoster(roster, sortBy) {
  const byStat = sortBy === "total" || statKeys.includes(sortBy);

  return [...roster].sort((a, b) => {
    if (sortBy === "nameAZ") return a.name.localeCompare(b.name);
    if (sortBy === "nameZA") return b.name.localeCompare(a.name);
    if (byStat) {
      // Highest first. Missing stats and ties fall back to Pokédex number.
      return (statValue(b, sortBy) ?? 0) - (statValue(a, sortBy) ?? 0) || a.id - b.id;
    }
    return a.id - b.id;
  });
}
