import { useState } from "react";
import { roster } from "../pokemon.js";
import { badgeColors } from "../typeColors.js";

const options = [...new Map(roster.map((p) => [p.id, p])).values()].sort((a, b) => a.id - b.id);

export default function TeamPicker({ teamIds, full, locked, onToggle }) {
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const found = options.filter((p) => p.name.toLowerCase().includes(text) || String(p.id) === text);

  return (
    <div className="space-y-2 text-left">
      <h3 className="text-xl font-bold text-gray-900">Pick your Pokémon</h3>
      <div className="searchForm grid grid-cols-1 items-center gap-4 md:grid-cols-2">
        <label htmlFor="team-search" className="text-white">
          Search Pokémon:
          <input
            id="team-search"
            value={query}
            placeholder="Search by name or number"
            className="bg-white text-black border border-gray-300"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          type="button"
          onClick={() => setQuery("")}
          className="w-full md:w-auto md:justify-self-end px-4 py-2 bg-red-500 rounded-lg text-white"
        >
          Clear search
        </button>
      </div>
      {full && <p role="status">Your team is full. Remove a member to add another.</p>}
      {found.length === 0 && <p>No Pokémon match your search.</p>}
      <ul className="grid max-h-[32rem] grid-cols-2 gap-3 overflow-y-auto rounded-lg border-4 border-gray-800 p-3 sm:grid-cols-3 lg:grid-cols-4">
        {found.map((p) => {
          const selected = teamIds.includes(p.id);
          return (
            <li key={p.id}
              className={`relative flex flex-col items-center gap-2 rounded-lg border px-3 pb-3 pt-14 text-center shadow-sm ${selected ? "border-teal-700 bg-teal-50 ring-2 ring-teal-600" : "border-gray-800 bg-white"}`}>
              <span className="absolute top-2 left-2 text-xs text-gray-600">No. {String(p.id).padStart(3, "0")}</span>
              <span className="absolute top-2 right-2 flex flex-col items-end gap-1">
                {p.type.split("/").map((t) => (
                  <span key={t} className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeColors[t]}`}>{t}</span>
                ))}
              </span>
              <img src={p.image} alt="" loading="lazy" className="aspect-square w-full max-w-28 rounded-lg bg-amber-50 object-contain" />
              <span className="font-semibold text-gray-900">{p.name}</span>
              <button type="button" disabled={locked || (full && !selected)} onClick={() => onToggle(p.id)}
                aria-label={`${selected ? "Remove" : "Add"} ${p.name}`}
                className={`mt-auto w-full rounded-lg px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-40 ${selected ? "bg-red-500" : "bg-yellow-500"}`}>
                {selected ? "Remove from team ×" : "Add to team ✓"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}