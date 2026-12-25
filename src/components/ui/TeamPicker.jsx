import { useState } from "react";
import { roster } from "../../pokemonData.js";

const options = [...new Map(roster.map((p) => [p.id, p])).values()].sort((a, b) => a.id - b.id);

export default function TeamPicker({ teamIds, full, locked, onToggle }) {
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const found = options.filter((p) => p.name.toLowerCase().includes(text) || String(p.id) === text);

  return (
    <div className="space-y-2 text-left">
      <h3 className="text-xl font-bold text-gray-900">Pick your Pokémon</h3>
      <label className="block">Search by name or number
        <input id="team-search" value={query} onChange={(e) => setQuery(e.target.value)} className="block w-full rounded-lg border-2 border-gray-800 bg-white p-2 text-black" />
      </label>
      {full && <p role="status">Your team is full. Remove a member to add another.</p>}
      {found.length === 0 && <p>No Pokémon match your search.</p>}
      <ul className="grid max-h-96 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4">
        {found.map((p) => {
          const selected = teamIds.includes(p.id);
          return (
            <li key={p.id} className="flex flex-col items-center rounded-lg border-2 border-gray-800 p-2 text-center">
              <img src={p.image} alt="" loading="lazy" className="aspect-square w-20 object-contain" />
              <span className="text-sm">{p.name}</span>
              <span className="text-xs">{p.type}</span>
              <button type="button" disabled={locked || (full && !selected)} onClick={() => onToggle(p.id)}
                aria-label={`${selected ? "Remove" : "Add"} ${p.name}`}
                className={`mt-auto rounded-lg px-4 py-2 text-white disabled:opacity-40 ${selected ? "bg-red-700" : "bg-teal-700"}`}>
                {selected ? "Remove" : "Add"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
