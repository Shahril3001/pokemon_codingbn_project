export function sortRoster(roster, sortBy) {
  return [...roster].sort((a, b) => {
    if (sortBy === "nameAZ") return a.name.localeCompare(b.name);
    if (sortBy === "nameZA") return b.name.localeCompare(a.name);
    return a.id - b.id;
  });
}
