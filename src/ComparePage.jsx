import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { roster } from "./components/pokemon.js";
import { classroomSample } from "./components/classroomSample.js";
import { matchups } from "./components/matchups.js";
import TypeBadge from "./components/ui/TypeBadge.jsx";
import PokemonSelect from "./PokemonSelect.jsx";
import { bestHit } from "./components/typeChart.js";

const labels = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];
const allPokemon = [...new Map(roster.map((p) => [p.id, p])).values()].sort((a, b) => a.id - b.id);
const sum = (list) => list.reduce((total, n) => total + n, 0);

function useStats(id, attempt) {
  const [result, setResult] = useState({});
  const key = `${id}-${attempt}`;
  useEffect(() => {
    let ignore = false;
    fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, { signal: AbortSignal.timeout(10000) })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => { if (!ignore) setResult({ key, stats: data.stats.map((s) => s.base_stat) }); })
      .catch(() => { if (!ignore) setResult({ key, error: true }); });
    return () => { ignore = true; };
  }, [id, key]);
  return result.key === key ? result : {};
}

function conclude(a, b, statsA, statsB) {
  const [totalA, totalB] = [sum(statsA), sum(statsB)];
  const hitA = bestHit(a.type.split("/"), b.type.split("/"));
  const hitB = bestHit(b.type.split("/"), a.type.split("/"));
  const stronger = totalA === totalB ? null : totalA > totalB ? a : b;
  const typed = hitA === hitB ? null : hitA > hitB ? a : b;
  const reasons = [
    stronger ? `${stronger.name} has the higher base stat total (${Math.max(totalA, totalB)} to ${Math.min(totalA, totalB)}).` : `Both total ${totalA}, so base stats are tied.`,
    `Using their own types, ${a.name} hits ${b.name} for up to ${hitA}× and takes up to ${hitB}×.`,
    statsA[5] === statsB[5] ? "Their Speed is equal." : `${statsA[5] > statsB[5] ? a.name : b.name} is faster, so it would usually move first.`,
  ];
  let verdict = "It’s an even match. Choose the one whose role your team needs.";
  if (typed && stronger && typed !== stronger) verdict = `It’s a trade-off: ${typed.name} has the type advantage, while ${stronger.name} has more raw stats.`;
  else if (typed) verdict = `${typed.name} is the better pick for this matchup.`;
  else if (stronger) verdict = `${stronger.name} has the edge on stats, with neither side favoured by type.`;
  return { reasons, verdict };
}

export default function ComparePage({ teamIds = [] }) {
  const [params, setParams] = useSearchParams();
  const [attempt, setAttempt] = useState(0);
  // Classroom sample and team, plus any Pokémon opened from a Compare link
  const allowed = new Set([...classroomSample.map((p) => p.id), ...teamIds, Number(params.get("a")), Number(params.get("b"))]);
  const options = allPokemon.filter((p) => allowed.has(p.id));
  const find = (id) => options.find((p) => String(p.id) === id);
  const a = find(params.get("a")) ?? options[0];
  let b = find(params.get("b")) ?? find("4") ?? options[1];
  if (a.id === b.id) b = options.find((p) => p.id !== a.id);
  useEffect(() => {
    if (params.get("a") !== String(a.id) || params.get("b") !== String(b.id)) {
      setParams({ a: a.id, b: b.id }, { replace: true });
    }
  }, [a.id, b.id, params, setParams]);
  const first = useStats(a.id, attempt);
  const second = useStats(b.id, attempt);
  const ready = first.stats && second.stats;
  const choose = (x, y) => setParams({ a: x, b: y });
  const result = ready && conclude(a, b, first.stats, second.stats);

  const side = (pokemon, other, label, stats, onPick) => (
    <div className="compare-card space-y-2 rounded-lg border-5 border-gray-800 bg-white p-3">
      <PokemonSelect 
        label={label} 
        options={options} 
        value={pokemon.id} 
        disabledId={other.id} 
        onPick={onPick} 
        buttonProps={{ "aria-label": `${label}: ${pokemon.name}` }}
      />
      <img src={pokemon.image} alt={pokemon.name} className="mx-auto aspect-square w-full max-w-48 object-contain" />
      <h3 className="text-xl font-semibold text-gray-900">{pokemon.name}</h3>
      <p className="flex flex-wrap justify-center gap-1">
        {pokemon.type.split("/").map((t) => <TypeBadge key={t} type={t} />)}
      </p>
      <p className="font-semibold">Base stat total: {stats ? sum(stats) : "…"}</p>
      <dl className="text-left text-sm">
        {Object.entries({ "Weak to": "weak", Resists: "resist", "Immune to": "immune" }).map(([title, key]) => (
          <div key={key}><dt className="font-bold">{title}</dt><dd>{matchups(pokemon.type.split("/"))[key]}</dd></div>
        ))}
      </dl>
    </div>
  );

  const rows = ready ? [...labels.map((l, i) => [l, first.stats[i], second.stats[i], 255]), ["Total", sum(first.stats), sum(second.stats), 800]] : [];

  return (
    <section className="team-summary mx-auto w-full space-y-4">
      <h2 className="text-3xl font-bold text-gray-900 text-left">Compare Pokémon</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {side(a, b, "First Pokémon", first.stats, (id) => choose(id, b.id))}
        {side(b, a, "Second Pokémon", second.stats, (id) => choose(a.id, id))}
      </div>
      <button type="button" onClick={() => choose(b.id, a.id)} className="rounded-lg bg-yellow-500 px-4 py-2 text-white">Swap sides ⇄</button>
      <hr/>
      {(first.error || second.error) ? (
        <p role="alert">Couldn’t load stats. Check your connection. <button type="button" onClick={() => setAttempt(attempt + 1)} className="rounded-lg bg-black px-4 py-2 text-white">Try again</button></p>
      ) : !ready ? <p role="status">Loading stats…</p> : (
        <>
          <ul className="space-y-2">
            {rows.map(([label, x, y, max]) => (
              <li key={label} className="grid grid-cols-[2.5rem_1fr_4.5rem_1fr_2.5rem] items-center gap-1 text-sm">
                <span className={x > y ? "font-bold text-emerald-800" : ""}>{x}{x > y && " ★"}</span>
                <span 
                  aria-hidden="true" 
                  className="flex h-3 justify-end bg-slate-200"
                ><span 
                  className={x > y ? "bg-emerald-600" : "bg-slate-500"} 
                  style={{ width: `${(x / max) * 100}%` }} />
                </span>
                <span className="font-semibold">{label}</span>
                <span 
                  aria-hidden="true" 
                  className="flex h-3 bg-slate-200"
                >
                <span 
                  className={y > x ? "bg-emerald-600" : "bg-slate-500"} 
                  style={{ width: `${(y / max) * 100}%` }} 
                />
                </span>
                <span className={y > x ? "font-bold text-emerald-800" : ""}>{y}{y > x && " ★"}</span>
              </li>
            ))}
          </ul>
          <p className="total-note">{result.reasons[0]}</p>
          <div className="verdict-box">
            <h3>Verdict</h3>
            <div className="space-y-3 p-4">
              <p className="verdict-result">{result.verdict}</p>
              <ul className="verdict-reasons">
                {result.reasons.slice(1).map((r) => <li key={r}>{r}</li>)}
              </ul>
              <p className="verdict-note">Disclaimer: These results only compare Pokémon types and base stats. They don’t include moves, abilities or levels.</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}