import { useEffect, useState } from "react";

const KEY = "pokedex.favourites.v1";

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function useFavourites() {
  const [favourites, setFavourites] = useState(read);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(favourites));
    } catch { 
      console.warn("Could not save favourite preference:", error); 
    }
  }, [favourites]);

  const toggleFavourite = (id) =>
    setFavourites((old) => (old.includes(id) ? old.filter((n) => n !== id) : [...old, id]));

  return [favourites, toggleFavourite];
}
