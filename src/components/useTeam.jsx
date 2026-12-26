import { useEffect, useState } from "react";
import { roster } from "./pokemon.js";

export const TEAM_LIMIT = 6;
const TEAM_KEY = "pokedex.team.v1";
const knownIds = new Set(roster.map((pokemon) => pokemon.id));
const emptyTeam = { ids: [], captainId: null, pendingId: null };

function readTeam() {
  try {
    const saved = JSON.parse(localStorage.getItem(TEAM_KEY) ?? localStorage.getItem("pokedex-team-v1"));
    if (!Array.isArray(saved?.ids)) return emptyTeam;
    const ids = [...new Set(saved.ids.filter((id) => knownIds.has(id)))].slice(0, TEAM_LIMIT);
    const captainId = ids.includes(saved.captainId) ? saved.captainId : null;
    return { ids, captainId, pendingId: null };
  } catch {
    return emptyTeam;
  }
}

export default function useTeam() {
  const [team, setTeam] = useState(readTeam);
  const { ids, captainId, pendingId } = team;

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_KEY, JSON.stringify({ ids, captainId }));
    } catch {
    }
  }, [ids, captainId]);

  function change(update) {
    setTeam((current) => (current.pendingId === null ? update(current) : current));
  }

  function removeFrom(current, id) {
    return {
      ...current,
      ids: current.ids.filter((memberId) => memberId !== id),
      captainId: current.captainId === id ? null : current.captainId,
    };
  }

  function toggleMember(id) {
    change((current) => {
      if (current.ids.includes(id)) return removeFrom(current, id);
      if (current.ids.length >= TEAM_LIMIT) return { ...current, pendingId: id };
      return { ...current, ids: [...current.ids, id] };
    });
  }

  function removeMember(id) {
    change((current) => removeFrom(current, id));
  }

  function makeCaptain(id) {
    change((current) => (current.ids.includes(id) ? { ...current, captainId: id } : current));
  }

  function moveMember(id, step) {
    change((current) => {
      const from = current.ids.indexOf(id);
      const to = from + step;
      if (from === -1 || to < 0 || to >= current.ids.length) return current;
      const next = [...current.ids];
      [next[from], next[to]] = [next[to], next[from]];
      return { ...current, ids: next };
    });
  }

  // Drag and drop: move one member to another member's slot
  function placeMember(id, targetId) {
    change((current) => {
      const to = current.ids.indexOf(targetId);
      if (to === -1 || !current.ids.includes(id)) return current;
      const next = current.ids.filter((memberId) => memberId !== id);
      next.splice(to, 0, id);
      return { ...current, ids: next };
    });
  }

  function clearTeam() {
    change(() => emptyTeam);
  }

  function confirmReplace(oldId) {
    setTeam((current) => {
      if (current.pendingId === null || !current.ids.includes(oldId)) return current;
      return {
        ids: current.ids.map((id) => (id === oldId ? current.pendingId : id)),
        captainId: current.captainId === oldId ? null : current.captainId,
        pendingId: null,
      };
    });
  }

  function cancelReplace() {
    setTeam((current) => ({ ...current, pendingId: null }));
  }

  return {
    teamIds: ids, captainId, pendingId,
    toggleMember, removeMember, makeCaptain, moveMember, placeMember, clearTeam,
    confirmReplace, cancelReplace,
  };
}