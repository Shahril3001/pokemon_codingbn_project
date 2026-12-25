import { useState, useEffect } from "react";

const badgeColors = {
  Normal: 'bg-gray-200 text-gray-900',
  Fire: 'bg-red-200 text-red-900',
  Water: 'bg-blue-200 text-blue-900',
  Electric: 'bg-yellow-200 text-yellow-900',
  Grass: 'bg-green-200 text-green-900',
  Ice: 'bg-cyan-200 text-cyan-900',
  Fighting: 'bg-orange-300 text-orange-950',
  Poison: 'bg-purple-200 text-purple-900',
  Ground: 'bg-amber-300 text-amber-950',
  Flying: 'bg-indigo-200 text-indigo-900',
  Psychic: 'bg-pink-200 text-pink-900',
  Bug: 'bg-lime-200 text-lime-900',
  Rock: 'bg-amber-800 text-white',
  Ghost: 'bg-violet-300 text-violet-950',
  Dragon: 'bg-indigo-600 text-white',
  Dark: 'bg-stone-700 text-white',
  Steel: 'bg-slate-400 text-slate-950',
  Fairy: 'bg-pink-300 text-pink-950',
}

const statStyles = {
  hp: ["HP", "bg-emerald-600"],
  attack: ["Attack", "bg-emerald-600"],
  defense: ["Defense", "bg-emerald-600"],
  "special-attack": ["Sp. Atk", "bg-emerald-600"],
  "special-defense": ["Sp. Def", "bg-emerald-600"],
  speed: ["Speed", "bg-emerald-600"],
};

const storageKey = id => `pokedex-facts-${id}`;

function readSaved(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(id)));
    const { facts, fetchedAt } = saved ?? {};
    const usable =
      fetchedAt &&
      Array.isArray(facts?.types) &&
      Array.isArray(facts?.abilities) &&
      Array.isArray(facts?.stats);
    return usable ? saved : null;
  } catch {
    return null;
  }
}

function writeSaved(id, entry) {
  try {
    localStorage.setItem(storageKey(id), JSON.stringify(entry));
  } catch {

  }
}

function toFacts(data) {
  return {
    types: data.types.map(t => t.type.name),
    height: data.height / 10,
    weight: data.weight / 10,
    baseExperience: data.base_experience,
    abilities: data.abilities.map(a => a.ability.name),
    moveCount: data.moves.length,
    stats: data.stats.map(s => ({ name: s.stat.name, value: s.base_stat })),
  };
}

export default function PokemonDetails({ id, showBadges = false, showSource = false, compact = false }) {
  return <Facts key={id} id={id} showBadges={showBadges} showSource={showSource} compact={compact} />;
}

function Facts({ id, showBadges, showSource, compact }) {
  const [entry, setEntry] = useState(() => {
    const saved = readSaved(id);
    return saved && { ...saved, source: "Saved copy" };
  });
  const [loading, setLoading] = useState(() => !entry);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (attempt === 0 && readSaved(id)) return;

    let ignore = false;

    fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, {
      signal: AbortSignal.timeout(10000),
      cache: attempt > 0 ? "no-cache" : "default",
    })
      .then(response => {
        if (!response.ok) throw new Error("Request failed");
        return response.json();
      })
      .then(data => {
        const fresh = { facts: toFacts(data), fetchedAt: Date.now() };
        writeSaved(id, fresh);
        if (ignore) return;
        setEntry({ ...fresh, source: "Live" });
        setLoading(false);
      })
      .catch(() => {
        if (ignore) return;
        setError("Could not fetch the latest facts.");
        setLoading(false);
      });

    return () => { ignore = true; };
  }, [id, attempt]);

  function fetchAgain() {
    setLoading(true);
    setError("");
    setAttempt(n => n + 1);
  }

  const buttonClass =
    "px-4 py-2 bg-black rounded-lg text-white disabled:bg-gray-400 disabled:cursor-not-allowed";

  if (!entry) {
    if (loading) return <p role="status">Loading details…</p>;
    return (
      <div className="space-y-2">
        <p role="alert" className="text-sm text-red-700">{error}</p>
        <button type="button" onClick={fetchAgain} className={buttonClass}>
          Try again
        </button>
      </div>
    );
  }

  const { facts } = entry;
  
  return (
    <div className="facts space-y-1 text-left text-sm text-gray-900 rounded-lg bg-blue-50 p-2">
        {showBadges && (
        <div className="pokemon-type flex gap-1">
          {facts.types.map(type => {
            const label = type.charAt(0).toUpperCase() + type.slice(1);
            const color = badgeColors[label] ?? "bg-gray-200 text-gray-900";
            return (
              <span key={type} className={`rounded-full px-3 py-1 text-sm font-medium ${color}`}>
                {label}
              </span>
            );
          })}
        </div>
      )}
      <dl className="grid grid-cols-2 gap-1">
        {[
          ["Height", `${facts.height} m`],
          ["Weight", `${facts.weight} kg`],
          ["Base experience", facts.baseExperience ?? "Unknown"],
          ["Moves it can learn", facts.moveCount],
          ["Abilities", facts.abilities.join(", ").replaceAll("-", " "), "col-span-2 capitalize"],
        ].map(([label, value, extra = ""]) => (
          <div key={label} className={`min-w-0 rounded-md border-2 border-slate-700 bg-white text-center ${extra}`}>
            <dt className="bg-slate-700 px-1 text-xs text-white">{label}</dt>
            <dd className="break-words px-1 py-1 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="rounded-md border-2 border-slate-700 bg-white">
        {!compact && <h4 className="bg-slate-700 px-2 text-center font-semibold text-white">Base stats</h4>}
        {!compact && <ul className="space-y-1 p-2">
          {facts.stats.map(s => {
            const [label, color] = statStyles[s.name] ?? [s.name, "bg-slate-500"];
            return (
              <li key={s.name} className="grid grid-cols-[4rem_2rem_1fr] items-center gap-2">
                <span className="font-semibold">{label}</span>
                <span className="text-right tabular-nums">{s.value}</span>
                <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <span className={`block h-full ${color}`} style={{ width: `${Math.min(100, (s.value / 255) * 100)}%` }} />
                </span>
              </li>
            );
          })}
        </ul>}
        <p className={`flex justify-between px-2 font-bold ${compact ? "py-1" : "border-t-2 border-slate-700"}`}>
          <span>{compact ? "Base stat total" : "Total"}</span>
          <span>{facts.stats.reduce((sum, s) => sum + s.value, 0)}</span>
        </p>
      </div>
      {showSource && (
        <div className="space-y-2 border-t border-gray-300 pt-2">
          <p role="status">
            Source: {entry.source} (fetched {new Date(entry.fetchedAt).toLocaleString()})
          </p>
          <button type="button" onClick={fetchAgain} disabled={loading} className={buttonClass}>
            {loading ? "Refreshing…" : "Refresh ⟳"}
          </button>
        </div>
      )}
      {error && <p role="alert" className="text-red-700">{error} Please try again.</p>}
    </div>
  );
}