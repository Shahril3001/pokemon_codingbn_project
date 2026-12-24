export function filterRoster(roster, query, type) {
  const search = query.trim().toLowerCase();
  return roster.filter((pokemon) => {
    const matchesName = pokemon.name.toLowerCase().includes(search);
    // Dual types are stored as "Grass/Poison", so check each one.
    const matchesType = type === "All" || pokemon.type.split("/").includes(type);
    return matchesName && matchesType;
  });
}
