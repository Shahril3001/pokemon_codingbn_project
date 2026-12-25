import { useEffect, useState } from "react";

const labels = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];

export default function TeamStats({ members }) {
  const [stats, setStats] = useState({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ids = members.map((p) => p.id).join(",");

  useEffect(() => {
    let ignore = false;
    setFailed(false);
    ids.split(",").filter((id) => id && !stats[id]).forEach((id) => {
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, { signal: AbortSignal.timeout(10000) })
        .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
        .then((data) => { if (!ignore) setStats((old) => ({ ...old, [id]: data.stats.map((s) => s.base_stat) })); })
        .catch(() => { if (!ignore) setFailed(true); });
    });
    return () => { ignore = true; };
  }, [ids, attempt]);

  if (members.length === 0) return null;
  if (!members.every((p) => stats[p.id])) {
    return failed ? (
      <p role="alert">Couldn’t load team stats. <button type="button" className="rounded-lg bg-black px-4 py-2 text-white" onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
    ) : <p role="status">Loading team stats…</p>;
  }

  const averages = labels.map((_, i) => members.reduce((sum, p) => sum + stats[p.id][i], 0) / members.length);
  const total = averages.reduce((sum, n) => sum + n, 0);

  return (
    <div className="space-y-1 text-left">
      <h3 className="font-semibold">Average base stat total: {Math.round(total)}</h3>
      <ul>
        {labels.map((label, i) => (
          <li key={label} className="grid grid-cols-[5rem_2.5rem_1fr] items-center gap-2">
            <span>{label}</span>
            <span>{Math.round(averages[i])}</span>
            <span aria-hidden="true" className="h-2.5 bg-slate-200"><span className="block h-full bg-emerald-600" style={{ width: `${(averages[i] / 255) * 100}%` }} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
