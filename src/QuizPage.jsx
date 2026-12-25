import { useEffect, useState } from "react";
import { roster } from "./components/pokemon.js";

const ROUNDS = 8;
const KEY = "pokedex.quiz.v1";
const pool = [...new Map(roster.map((p) => [p.id, p])).values()];
const button = "rounded-lg px-4 py-2 text-white disabled:cursor-not-allowed";

function shuffle(list) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

const makeRounds = () => shuffle(pool).slice(0, ROUNDS).map((answer) => ({
  answer,
  choices: shuffle([answer, ...shuffle(pool.filter((p) => p.id !== answer.id)).slice(0, 3)]),
}));

function readScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function QuizPage() {
  const [name, setName] = useState("");
  const [scores, setScores] = useState(readScores);
  const [game, setGame] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  const round = game?.rounds[game.index];
  const picked = game?.picked ?? null;
  const done = game?.index === ROUNDS;
  const playing = Boolean(game) && !done;
  const seconds = game ? Math.floor(((game.end ?? Math.max(now, game.start)) - game.start) / 1000) : 0;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [playing]);

  function start(e) {
    e?.preventDefault();
    setGame({ rounds: makeRounds(), index: 0, picked: null, score: 0, streak: 0, best: 0, start: Date.now(), end: null });
  }

  function answer(pokemon) {
    if (picked) return;
    const right = pokemon.id === round.answer.id;
    const streak = right ? game.streak + 1 : 0;
    const score = game.score + (right ? 1 : 0);
    const end = game.index === ROUNDS - 1 ? Date.now() : null;
    setGame({ ...game, picked: pokemon, score, streak, best: Math.max(game.best, streak), end });
    if (!end) return;
    const entry = { name: name.trim() || "Trainer", score, seconds: Math.floor((end - game.start) / 1000), at: end };
    const top = [...scores, entry].sort((a, b) => b.score - a.score || a.seconds - b.seconds).slice(0, 10);
    setScores(top);
    try { localStorage.setItem(KEY, JSON.stringify(top)); } catch { /* storage blocked */ }
  }

  const advance = () => setGame({ ...game, index: game.index + 1, picked: null });

  useEffect(() => {
    if (!playing) return;
    function onKey(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const choice = round.choices[Number(e.key) - 1];
      if (choice) answer(choice);
      if (e.key === "Enter" && picked && !e.target.closest("button, a")) advance();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="grid w-full grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
    <section className="team-summary w-full space-y-4" aria-label="Quiz game">
      <h2 className="text-3xl font-bold text-gray-900 text-left">Who’s that Pokémon?</h2>

      {!game && (
        <form onSubmit={start} className="space-y-3">
          <p>{ROUNDS} rounds. Press 1–4 to answer and Enter to continue.</p>
          <label className="block text-left">Your name:
            <input 
              value={name} 
              maxLength={20}
              placeholder="Enter your name"
              onChange={(e) => setName(e.target.value)} 
              className="block w-full rounded-lg border-2 border-gray-800 bg-white p-2 text-black" 
            />
          </label>
          <button type="submit" className={`${button} bg-teal-700`}>Start quiz ➤</button>
        </form>
      )}

      {playing && (
        <div className="space-y-3">
          <p>Round {game.index + 1} of {ROUNDS} | Score {game.score} | Streak {game.streak} (best {game.best}) | Time {clock(seconds)}</p>
          <div className="mx-auto w-full max-w-64 rounded-lg bg-amber-50">
            <img src={round.answer.image} alt={picked ? round.answer.name : "Mystery Pokémon silhouette"} draggable="false"
              className={`aspect-square w-full object-contain ${picked ? "" : "brightness-0"}`} />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {round.choices.map((p, i) => {
              const right = picked && p.id === round.answer.id;
              const wrong = picked?.id === p.id && !right;
              return (
                <button key={p.id} type="button" disabled={Boolean(picked)} onClick={() => answer(p)}
                  className={`${button} ${right ? "bg-green-700" : wrong ? "bg-red-700" : "bg-black"}`}>
                  {i + 1}. {p.name}{right && " ✓ Correct"}{wrong && " ✗ Your answer"}
                </button>
              );
            })}
          </div>
          {picked && (
            <>
              <p role="status" className="font-semibold">{picked.id === round.answer.id ? "Correct!" : `Wrong. It’s ${round.answer.name}.`}</p>
              <button type="button" autoFocus onClick={advance} className={`${button} bg-teal-700`}>
                {game.index === ROUNDS - 1 ? "See results ⌕" : "Next Pokémon ➤"}
              </button>
            </>
          )}
        </div>
      )}

      {done && (
        <div className="space-y-3">
          <p className="text-xl font-semibold">Score {game.score}/{ROUNDS} ({Math.round((game.score / ROUNDS) * 100)}%) in {clock(seconds)}</p>
          <p>Best streak {game.best} | Best score {scores[0]?.score ?? game.score}/{ROUNDS}</p>
          <ul className="grid grid-cols-4 gap-2">
            {game.rounds.map(({ answer: p }) => (
              <li key={p.id} className="text-sm"><img src={p.image} alt="" className="w-full" />{p.name}</li>
            ))}
          </ul>
          <button type="button" onClick={start} className={`${button} bg-teal-700`}>Play again ⟲</button>
          <button type="button" onClick={() => setGame(null)} className={`${button} ml-2 bg-yellow-500`}>Change name ✎</button>
        </div>
      )}

    </section>

    <section className="team-summary w-full space-y-4" aria-label="Leaderboard">
          <h2 className="text-2xl font-bold text-gray-900 text-left">✪ Top 10 Leaderboard</h2>
          {scores.length === 0 ? <p>No records yet. Finish a quiz to set the first one.</p> : (
            <table className="leaderboard-table w-full text-center text-sm">
              <thead><tr><th>Rank</th><th>Name</th><th>Score</th><th>Time</th></tr></thead>
              <tbody>
                {scores.map((s, i) => (
                  <tr key={s.at}><td>{i + 1}</td><td className="break-all">{s.name}</td><td>{s.score}/{ROUNDS}</td><td>{clock(s.seconds)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
    </section>
    </div>
  );
}