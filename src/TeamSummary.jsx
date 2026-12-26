import { useEffect, useRef, useState } from "react";
import { TEAM_LIMIT } from "./components/ui/useTeam.jsx";
import { Link } from 'react-router'
import TeamPicker from "./components/ui/TeamPicker.jsx";
import TeamStats from "./components/ui/TeamStats.jsx";
import { analyseTeam } from "./components/typeChart.js";

const buttonClass = "rounded-lg px-4 py-2 text-white disabled:opacity-40 disabled:cursor-not-allowed";

export default function TeamSummary({
  members, captainId, waiting,
  onToggle, onRemove, onMakeCaptain, onMove, onClear, onReplace, onCancel,
}) {
  const choiceRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const { covered, uncovered, shared } = analyseTeam(members);
  const locked = Boolean(waiting);
  const [dragId, setDragId] = useState(null);
  const [message, setMessage] = useState("");

  function announce(pokemon, slot) {
    setMessage(`${pokemon.name} moved to slot ${slot}.`);
  }

  function move(pokemon, index, step) {
    onMove(pokemon.id, step);
    announce(pokemon, index + step + 1);
  }

  const [overId, setOverId] = useState(null);

  const memberAt = (e) =>
    Number(document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-member]")?.dataset.member) || null;

  function dragStart(e, id) {
    if (locked || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragId(id);
  }

  function dragMove(e) {
    if (dragId === null) return;
    setOverId(memberAt(e));
    // Scroll when the pointer is near the top or bottom of the screen
    if (e.clientY < 140) window.scrollBy(0, -12);
    else if (e.clientY > window.innerHeight - 80) window.scrollBy(0, 12);
  }

  function dragEnd() {
    setDragId(null);
    setOverId(null);
  }

  function drop(e) {
    const targetId = memberAt(e);
    const dragged = members.find((p) => p.id === dragId);
    const targetIndex = members.findIndex((p) => p.id === targetId);
    if (dragged && targetIndex !== -1 && targetId !== dragId && !locked) {
      // Move one slot at a time, using the same function as the Move buttons
      const distance = targetIndex - members.indexOf(dragged);
      for (let i = 0; i < Math.abs(distance); i++) onMove(dragged.id, Math.sign(distance));
      announce(dragged, targetIndex + 1);
    }
    dragEnd();
  }

  if (confirming && (members.length === 0 || locked)) setConfirming(false);

  useEffect(() => {
    if (waiting) choiceRef.current?.focus();
  }, [waiting]);

  return (
    <section className="team-summary w-full space-y-6" aria-label="Your team">
      <h2 className="text-3xl font-bold text-gray-900 text-left">Your Team</h2>

      <div className="w-full space-y-3 font-semibold text-center">
        <p role="status">- Team count: {members.length} of {TEAM_LIMIT} -</p>

        {waiting && (
          <div ref={choiceRef} tabIndex={-1} role="group" aria-labelledby="replace-title"
            className="space-y-2 rounded-lg border-2 border-gray-800 bg-white p-3">
            <h3 id="replace-title" className="font-semibold text-gray-900">
              {waiting.name} is waiting to join. Who should it replace?
            </h3>
            <div className="flex flex-wrap justify-center gap-2">
              {members.map((pokemon) => (
                <button key={pokemon.id} type="button" className={`${buttonClass} bg-red-700`}
                  onClick={() => onReplace(pokemon.id)}>
                  Replace {pokemon.name} ×
                </button>
              ))}
              <button type="button" className={`${buttonClass} bg-teal-700`} onClick={onCancel}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="w-full space-y-3 text-center">
        {members.length === 0 && <p>Your team is empty. Choose a Pokémon below.</p>}

        {members.length > 1 && <p className="text-sm">Drag the ⠿ handle to reorder, or use the Move buttons.</p>}
        <p role="status" className="sr-only">{message}</p>

        <ol className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

          {members.map((pokemon, index) => (
            <li key={pokemon.id}
              data-member={pokemon.id}
              className={`space-y-2 break-words rounded-lg border-2 border-red-800 bg-red-50 p-3 ${dragId === pokemon.id ? "opacity-50" : ""} ${overId === pokemon.id && dragId !== pokemon.id ? "ring-4 ring-amber-400" : ""}`}>
              <span aria-hidden="true"
                onPointerDown={(e) => dragStart(e, pokemon.id)}
                onPointerMove={dragMove}
                onPointerUp={drop}
                onPointerCancel={dragEnd}
                className="block cursor-grab touch-none select-none rounded-lg border-2 border-dashed border-gray-500 py-2 text-sm font-semibold">
                ⠿ Drag to reorder
              </span>
              <h3 className="font-semibold text-gray-900">{pokemon.name}</h3>
              <img src={pokemon.image} alt="" loading="lazy"
                className="mx-auto aspect-square w-full max-w-40 rounded-lg bg-amber-50 object-contain" />
              <Link to={`/pokemon/${pokemon.id}`} state={{ from: '/team' }} className="inline-block text-sm underline"
                aria-label={`View details for ${pokemon.name}`}>
                View details
              </Link>
              <p className="text-sm">
                Slot {index + 1}
                {pokemon.id === captainId && <strong className="text-teal-800">, ★ Captain</strong>}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className={`${buttonClass} bg-teal-700`}
                  disabled={locked || pokemon.id === captainId}
                  aria-label={`Make ${pokemon.name} captain`}
                  onClick={() => onMakeCaptain(pokemon.id)}>
                  Make captain ★
                </button>
                <button type="button" className={`${buttonClass} bg-red-500`} disabled={locked}
                  aria-label={`Remove ${pokemon.name}`}
                  onClick={() => onRemove(pokemon.id)}>
                  Remove ×
                </button>
                <button type="button" className={`${buttonClass} bg-black`}
                  disabled={locked || index === 0}
                  aria-label={`Move ${pokemon.name} up`}
                  onClick={() => move(pokemon, index, -1)}>
                  Move up ▴
                </button>
                <button type="button" className={`${buttonClass} bg-blue-900`}
                  disabled={locked || index === members.length - 1}
                  aria-label={`Move ${pokemon.name} down`}
                  onClick={() => move(pokemon, index, 1)}>
                  Move down ▾
                </button>
              </div>
            </li>
          ))}
          {Array.from({ length: TEAM_LIMIT - members.length }, (_, i) => (
            <li key={`empty-${i}`} className="team-slot flex items-center justify-center rounded-lg border-2 border-dashed border-red-800 p-3">
              <button type="button" className="rounded-lg bg-slate-700 px-4 py-2 text-white" onClick={() => {
                const search = document.getElementById("team-search");
                search.scrollIntoView({ block: "start" });
                search.focus({ preventScroll: true });
              }}>Slot {members.length + i + 1} is empty. Choose a Pokémon</button>
            </li>
          ))}
        </ol>
      </div>

      <hr />
      <TeamPicker teamIds={members.map((p) => p.id)} full={members.length >= TEAM_LIMIT} locked={locked} onToggle={onToggle} />
      <TeamStats members={members} />

      {members.length > 0 && (
        <div className="space-y-2 text-left">
          <h3 className="font-semibold">Super-effective coverage: {covered.length} of 18</h3>
          <p>Covered: {covered.join(", ") || "none"}</p>
          <p>Not covered: {uncovered.join(", ") || "none"}</p>
          <h3 className="font-semibold">Shared weaknesses: {shared.length}</h3>
          <p>{shared.join(", ") || "No attacking type hits two or more members for extra damage."}</p>
        </div>
      )}

      <hr />
     <div className="grid grid-cols-2 gap-2">
        <button type="button" className={`${buttonClass} w-full bg-red-500`}
          onClick={() => setConfirming(true)} disabled={locked || members.length === 0}>
          Clear Team ×
        </button>

        <Link to="/" className="btn block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-white">
          Back to Browse Pokémon ↵
        </Link>

        {confirming && (
          <div role="group" aria-label="Confirm clearing the team" className="col-span-2 grid grid-cols-2 gap-2">
            <p className="col-span-2">Remove all members from your team?</p>
            <button 
              type="button" 
              autoFocus className={`${buttonClass} bg-teal-700`} 
              onClick={() => setConfirming(false)}>
                Keep team ▤
            </button>
            <button 
              type="button" 
              className={`${buttonClass} bg-red-500`} 
              onClick={() => { onClear(); setConfirming(false); }}>
                Confirm Clear team ×
            </button>
          </div>
        )}
      </div>
    </section>
  );
}