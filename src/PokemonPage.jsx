import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { roster } from "./components/pokemon.js";
import PokemonDetails from "./PokemonDetail.jsx";
import TypeBadge from "./components/ui/TypeBadge.jsx";
import { matchups as typeProfile } from "./components/matchups.js";

const art = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
const words = (s) => s.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const labels = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];
const button = "inline-block rounded-lg px-4 py-2 text-white disabled:opacity-40";

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw Object.assign(new Error("Request failed"), { status: response.status });
  return response.json();
}

function requirement(details) {
  return details.map((d) => Object.entries(d)
    .filter(([, v]) => v !== null && v !== "" && v !== false)
    .map(([k, v]) => {
      if (k === "trigger") return words(v.name);
      if (k === "relative_physical_stats") return v === 1 ? "Attack > Defense" : v === -1 ? "Attack < Defense" : "Attack = Defense";
      return v === true ? words(k.replaceAll("_", " ")) : `${words(k.replaceAll("_", " "))}: ${words(String(v.name ?? v))}`;
    }).join(", ")).filter((text, i, all) => all.indexOf(text) === i).join(" or ");
}

function stages(node, from) {
  const id = Number(node.species.url.split("/").filter(Boolean).pop());
  const name = words(node.species.name);
  return [{ id, name, from, how: requirement(node.evolution_details) }, ...node.evolves_to.flatMap((n) => stages(n, name))];
}

export default function PokemonPage(props) {
  const { id } = useParams();
  return <Detail key={id} id={id.toLowerCase()} {...props} />;
}

function Detail({ id, teamIds, pendingId, onTeamToggle }) {
  const { state } = useLocation();
  const [result, setResult] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const zoomRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const local = roster.find((p) => p.name.toLowerCase() === id);
      const data = await getJson(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(local?.id ?? id)}`);
      if (data.id > 1025) throw Object.assign(new Error("Alternate form"), { status: 404 });
      const species = await getJson(data.species.url).catch(() => null);
      const chain = species?.evolution_chain ? await getJson(species.evolution_chain.url).catch(() => null) : null;
      if (!ignore) setResult({ status: "ready", data, species, chain });
    }
    load().catch((e) => { if (!ignore) setResult({ status: e.status === 404 ? "missing" : "error" }); });
    return () => { ignore = true; };
  }, [id, attempt]);

  const { status, data, species, chain } = result;
  useEffect(() => {
    if (data) document.title = `${words(data.species.name)} | Pokémon Training Planner`;
  }, [data]);

  if (status !== "ready") {
    return (
      <div className="detail space-y-3">
        {status === "loading" && <p role="status">Loading Pokémon…</p>}
        {status === "missing" && <p role="alert">Pokémon “{id}” was not found. Use a number from 1 to 1025 or a name.</p>}
        {status === "error" && (
          <>
            <p role="alert">Couldn’t reach PokéAPI. Check your connection.</p>
            <button type="button" className={`${button} bg-black`} onClick={() => { setResult({ status: "loading" }); setAttempt(attempt + 1); }}>Try again</button>
          </>
        )}
        <Link to="/" className="btn block max-w-[350px] w-full mx-auto rounded-lg bg-teal-700 px-4 py-2 text-center text-white mt-5">Back to Browse Pokémon ↵</Link>
      </div>
    );
  }

  const local = roster.find((p) => p.id === data.id);
  const name = local?.name ?? words(data.species.name);
  const matchups = typeProfile(data.types.map((t) => words(t.type.name)));
  const selected = teamIds.includes(data.id);
  const full = !selected && teamIds.length >= 6;
  const flavor = species?.flavor_text_entries.find((f) => f.language.name === "en")?.flavor_text.replace(/\s+/g, " ");
  const index = roster.findIndex((p) => p.id === data.id);
  const neighbour = (step) => {
    if (local) return roster[index + step];
    const n = data.id + step;
    return n >= 1 && n <= 1025 ? { id: n, name: `No. ${n}` } : null;
  };
  const previous = neighbour(-1);
  const next = neighbour(1);
  const boxes = (title, list) => (
    <div className="rounded-lg bg-blue-50 p-2 text-sm text-gray-900">
      <h4 className="font-semibold">{title}</h4>
      <dl className="grid grid-cols-2 gap-1">
        {list.map(([term, value]) => (
          <div key={term} className="rounded-md border-2 border-slate-700 bg-white text-center text-black">
            <dt className="bg-slate-700 px-1 text-xs text-white">{term}</dt>
            <dd className="break-words px-1 py-1 font-semibold">{value ?? "Unknown"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <section className="team-detail w-full space-y-6">
      <div className="detail">
        <h2 className="text-3xl font-bold text-gray-900 text-left">{name}</h2>
        <div className="detail-card relative grid grid-cols-1 items-start gap-6 md:grid-cols-2">
          <div className="min-w-0 space-y-3">
          <p className="absolute top-2 left-2 py-1">No. {String(data.id).padStart(3, "0")}</p>
          <button type="button" aria-label={`Zoom in on ${name}`} onClick={() => zoomRef.current.showModal()}
            className="mx-auto mt-6 block w-full max-w-64 cursor-zoom-in">
            <img src={local?.image ?? art(data.id)} alt={name} className="aspect-square w-full object-contain rounded-md border-2 border-slate-700" />
            <span className="text-sm text-gray-600">Click to zoom</span>
          </button>
          <p className="flex flex-wrap justify-center gap-1">
            {data.types.map((t) => words(t.type.name)).map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </p>
          <dialog ref={zoomRef} aria-label={`Large image of ${name}`} onClick={() => zoomRef.current.close()}
            className="m-auto cursor-zoom-out rounded-lg bg-white p-3 backdrop:bg-black/80">
            <img src={local?.image ?? art(data.id)} alt={name} className="aspect-square w-[min(75vmin,100%)] object-contain" />
            <button type="button" className={`${button} w-full bg-red-500`}>Close ×</button>
          </dialog>
          <p className="text-base text-gray-700 text-center">{local?.description ?? flavor ?? "No description available."}</p>
          <PokemonDetails id={data.id} showSource />
          {boxes("Type matchups", [["Weak to", matchups.weak], ["Resistant to", matchups.resist], ["Immune to", matchups.immune], ["Habitat", species?.habitat && words(species.habitat.name)]])}
          {boxes("Training facts", [["Egg groups", species?.egg_groups.map((g) => words(g.name)).join(", ")],
            ["Growth rate", species && words(species.growth_rate.name)],
            ["Capture rate", species?.capture_rate], ["Base happiness", species?.base_happiness]])}
          <button type="button" disabled={!local || full || pendingId !== null} onClick={() => onTeamToggle(data.id)}
            className={`w-full rounded-lg px-4 py-2 text-white disabled:opacity-40 ${selected ? "bg-red-500" : "bg-yellow-500"}`}>
            {selected ? "Remove from team ×" : "Add to team ✓"}
          </button>
          {!local && <p>This Pokémon isn’t in your roster, so it can’t be added to a team or compared.</p>}
          {local && full && <p>Your team is full. Remove a member first.</p>}
          {local && <Link to={`/compare?a=${data.id}&b=${data.id === 4 ? 1 : 4}`} className="btn block w-full rounded-lg bg-black px-4 py-2 text-center text-white">Compare ⇄</Link>}
          {state?.from === "/team" && <Link to="/team" className="btn block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-white">Back to team ↵</Link>}
          </div>
          <aside className="min-w-0 space-y-3" aria-label="Matchups, training and evolution">
          <div className="rounded-lg bg-blue-50 p-2 text-sm text-gray-900">
            <h3 className="font-semibold text-3xl mb-3">Evolution chain</h3>
            {chain ? (
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {stages(chain.chain).map((stage) => (
                  <li key={stage.id}>
                    <Link to={`/pokemon/${stage.id}`} state={state} aria-current={stage.id === data.id ? "page" : undefined}
                      className={`flex h-full flex-col items-center rounded-md border-2 bg-white p-1 text-center text-black ${stage.id === data.id ? "border-teal-700 ring-4 ring-teal-600" : "border-slate-700"}`}>
                      <img src={art(stage.id)} alt="" className="w-full max-w-24" />
                      <strong>{stage.name}</strong>
                      {stage.from && <span className="text-xs break-words text-left">From {stage.from}: {stage.how}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p>Evolution data is unavailable.</p>}
          </div>
          {(!species || (species.evolution_chain && !chain)) && (
            <button type="button" className={`${button} bg-black`} onClick={() => { setResult({ status: "loading" }); setAttempt(attempt + 1); }}>Retry missing details</button>
          )}
          </aside>
        </div>
        <nav className="grid grid-cols-2 gap-2 mt-5" aria-label="Other Pokémon">
          {previous && <Link to={`/pokemon/${previous.id}`} state={state} className="btn col-start-1 rounded-lg bg-gray-900 px-4 py-2 text-center text-white">❮ Previous: {previous.name}</Link>}
          {next && <Link to={`/pokemon/${next.id}`} state={state} className="btn col-start-2 rounded-lg bg-slate-700 px-4 py-2 text-center text-white">Next: {next.name} ❯</Link>}
        </nav>
        <Link to="/" className="btn block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-white mt-5">Back to Browse Pokémon ↵</Link>
      </div>
    </section>
  );
}