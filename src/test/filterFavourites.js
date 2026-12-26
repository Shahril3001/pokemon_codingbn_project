export function filterFavourites(roster, favourites, favOnly) {
  if (!favOnly) return roster;
  return roster.filter((pokemon) => favourites.includes(pokemon.id));
}
