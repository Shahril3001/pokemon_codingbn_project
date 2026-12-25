import { useState } from "react";

const number = (id) => `#${String(id).padStart(3, "0")}`;
const itemClass = "flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-black hover:bg-yellow-200 hover:text-black! focus-visible:bg-yellow-200 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-40";

export default function PokemonSelect({
  label,
  options,
  value,
  disabledId,
  onPick,
  placeholder = "Choose a Pokémon",
  allLabel,
  buttonProps,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find((p) => p.id === value);
  const text = query.trim().toLowerCase().replace("#", "");
  const found = options.filter((p) => p.name.toLowerCase().includes(text) || String(p.id).padStart(3, "0").includes(text));

  function close() {
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="relative"
      onKeyDown={(e) => e.key === "Escape" && close()}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}>
      <p className="text-left font-semibold">{label}</p>
      <button {...buttonProps} type="button" aria-expanded={open} onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}
        className={`${itemClass} border-2 border-gray-800 bg-white`}>
        {selected && <img src={selected.image} alt="" className="h-10 w-10 object-contain" />}
        <span className="flex-1">
          {selected ? `${number(selected.id)} ${selected.name}` : allLabel ?? placeholder}
        </span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="absolute inset-x-0 z-20 space-y-1 rounded-lg border-2 border-gray-800 bg-white p-2 shadow-lg">
          <input autoFocus aria-label={`Search ${label}`} placeholder="Search name or number" value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            className="w-full rounded-lg border-2 border-gray-400 bg-white p-2 text-black" />
          <ul className="max-h-64 overflow-y-auto">
            {allLabel && (
              <li>
                <button type="button" className={`${itemClass} ${value === "All" ? "bg-yellow-300 font-bold" : ""}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { onPick("All"); close(); }}>
                  {allLabel}{value === "All" && " ✓"}
                </button>
              </li>
            )}
            {found.map((p) => (
              <li key={p.id}>
                <button type="button" disabled={p.id === disabledId} aria-current={p.id === value ? "true" : undefined}
                  className={`${itemClass} ${p.id === value ? "bg-yellow-300 font-bold" : ""}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { onPick(p.id); close(); }}>
                  <img src={p.image} alt="" loading="lazy" className="h-10 w-10 object-contain" />
                  {number(p.id)} {p.name}{p.id === value && " ✓"}
                </button>
              </li>
            ))}
          </ul>
          {found.length === 0 && <p className="text-black">No match found.</p>}
        </div>
      )}
    </div>
  );
}