import { useState } from "react";
import { roster } from "./components/pokemon.js";

const pokemonOptions = [...new Map(roster.map((p) => [p.id, p])).values()].sort(
  (a, b) => a.id - b.id
);

const getName = (id) => pokemonOptions.find((p) => p.id === id)?.name;

const emptyDraft = { pokemonId: "", title: "", text: "" };

const fieldClass = "w-full rounded-lg border-2 border-gray-800 bg-white p-2 text-black";
const buttonClass = "rounded-lg px-4 py-2 text-white";

export default function TrainerNote({ notes, setNotes }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [filter, setFilter] = useState("All");

  const visibleNotes = notes.filter(
    (note) => filter === "All" || note.pokemonId === Number(filter)
  );

  function handleChange(e) {
    const { name, value } = e.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "pokemonId" && { title: "" }),
    }));
  }

  function resetForm() {
    setDraft(emptyDraft);
    setErrors({});
    setEditingId(null);
  }

  function validate(pokemonId, title, text) {
    const found = {};
    if (!pokemonId) found.pokemonId = "Choose a Pokémon.";

    if (title.length < 3 || title.length > 30) {
      found.title = "Enter a title of 3–30 characters.";
    } else if (
      notes.some(
        (note) =>
          note.id !== editingId &&
          note.pokemonId === pokemonId &&
          note.title.toLowerCase() === title.toLowerCase()
      )
    ) {
      found.title = "This Pokémon already has a note with that title.";
    }

    if (text.length < 5 || text.length > 80) {
      found.text = "Enter a note of 5–80 characters.";
    }
    return found;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const pokemonId = Number(draft.pokemonId);
    const title = draft.title.trim();
    const text = draft.text.trim();

    const found = validate(pokemonId, title, text);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    if (editingId === null) {
      const newNote = { id: crypto.randomUUID(), pokemonId, title, text };
      setNotes((previous) => [newNote, ...previous]);
    } else {
      setNotes((previous) =>
        previous.map((note) =>
          note.id === editingId ? { ...note, pokemonId, title, text } : note
        )
      );
    }
    resetForm();
  }

  function startEdit(note) {
    setDraft({ pokemonId: String(note.pokemonId), title: note.title, text: note.text });
    setErrors({});
    setEditingId(note.id);
    setDeletingId(null);
  }

  function deleteNote(id) {
    setNotes((previous) => previous.filter((note) => note.id !== id));
    setDeletingId(null);
    if (id === editingId) resetForm();
  }

  function errorProps(name) {
    return {
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    };
  }

  function errorMessage(name) {
    return (
      errors[name] && (
        <p id={`${name}-error`} role="alert" className="text-sm text-red-700">
          {errors[name]}
        </p>
      )
    );
  }

  const titleLength = draft.title.trim().length;
  const textLength = draft.text.trim().length;

  return (
    <section className="trainer-note w-full space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 text-left">Pokémon Trainer Notebook</h2>

      <form
        onSubmit={handleSubmit}
        onReset={(e) => {
          e.preventDefault();
          resetForm();
        }}
        className="w-full space-y-3 text-left"
      >
        <div>
          <label htmlFor="note-pokemon" className="block">Pokémon:</label>
          <select id="note-pokemon" name="pokemonId" value={draft.pokemonId}
            onChange={handleChange} className={fieldClass} {...errorProps("pokemonId")}>
            <option value="">Choose a Pokémon</option>
            {pokemonOptions.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {errorMessage("pokemonId")}
        </div>

        <div>
          <label htmlFor="note-title" className="block">Title:</label>
          <input id="note-title" name="title" value={draft.title}
            onChange={handleChange} className={fieldClass} {...errorProps("title")} />
          <p className={`text-sm ${titleLength > 30 ? "text-red-700" : "text-gray-600"}`}>
            {titleLength} / 30 characters
          </p>
          {errorMessage("title")}
        </div>

        <div>
          <label htmlFor="note-text" className="block">Note:</label>
          <textarea id="note-text" name="text" value={draft.text}
            onChange={handleChange} className={fieldClass} {...errorProps("text")} />
          <p className={`text-sm ${textLength > 80 ? "text-red-700" : "text-gray-600"}`}>
            {textLength} / 80 characters
          </p>
          {errorMessage("text")}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button type="submit" className={`${buttonClass} bg-teal-700`}>
            {editingId === null ? "Add note" : "Save changes"}
          </button>
          <button type="reset" className={`${buttonClass} bg-red-500`}>
            {editingId === null ? "Clear" : "Cancel"}
          </button>
        </div>
      </form>
      <hr/>
      <div className="saved-note w-full space-y-3 text-left">
        <label htmlFor="note-filter" className="block">Show saved notes for:</label>
        <select id="note-filter" value={filter} className={fieldClass}
          onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Pokémon</option>
          {pokemonOptions.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <p role="status">
          Showing {visibleNotes.length} of {notes.length} note{notes.length === 1 ? "" : "s"}
        </p>

        {visibleNotes.length === 0 && (
          <p>{filter === "All" ? "No notes yet. Add your first one above." : "No notes for this Pokémon."}</p>
        )}
        {filter !== "All" && visibleNotes.length === 0 && (
          <button type="button" className={`${buttonClass} bg-black`} onClick={() => setFilter("All")}>
            Show all notes
          </button>
        )}

        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-3">
          {visibleNotes.map((note) => (
            <li key={note.id} className="space-y-2 break-words rounded-lg border-2 border-teal-800 bg-teal-100 p-3">
              <h3 className="font-semibold text-gray-900">{note.title}</h3>
              <p className="text-sm">{getName(note.pokemonId)}</p>
              <p className="text-gray-900">{note.text}</p>

              {deletingId === note.id ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span>Delete this note?</span>
                  <button type="button" className={`${buttonClass} bg-teal-700`} onClick={() => setDeletingId(null)}>
                    Keep note
                  </button>
                  <button type="button" className={`${buttonClass} bg-red-700`} onClick={() => deleteNote(note.id)}>
                    Delete note
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button type="button" className={`${buttonClass} bg-yellow-500`} onClick={() => startEdit(note)}>
                    Edit
                  </button>
                  <button type="button" className={`${buttonClass} bg-red-500`} onClick={() => setDeletingId(note.id)}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}