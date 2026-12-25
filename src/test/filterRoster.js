export function filterRoster(roster, query, type) {
  const search = query.trim().toLowerCase();
  const number = /^#?\d+$/.test(search) ? Number(search.replace("#", "")) : null;
  return roster.filter((pokemon) => {
    const matchesName = pokemon.name.toLowerCase().includes(search) || pokemon.id === number;

    const matchesType = type === "All" || pokemon.type.split("/").includes(type);
    return matchesName && matchesType;
  });
}
