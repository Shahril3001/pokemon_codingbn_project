import { useState } from 'react'
import { Link } from 'react-router'
import PokemonDetails from './PokemonDetail.jsx'
import TypeBadge from "./components/ui/TypeBadge.jsx";

function PokemonCard({ pokemon, selected, isCaptain, isWaiting, teamLocked, teamFull, onTeamToggle, noteCount, layout, favourite, onFavourite, statText }) {
  const [showDetails, setShowDetails] = useState(false)
  function toggleDetails() {
    setShowDetails(previous => !previous)
  }

  const types = pokemon.type.split('/')
  const list = layout === 'list'
  const cardColor = selected
    ? 'border-teal-700 bg-teal-50 ring-4 ring-teal-600'
    : 'border-gray-800 bg-white'

  return (
    <article className={`relative flex h-full min-w-0 flex-col items-center gap-2 rounded-lg border shadow-sm px-4 pb-4 pt-12 ${list ? 'sm:flex-row sm:flex-wrap sm:justify-between' : ''} ${cardColor}`}>
      <button type="button" aria-pressed={favourite} aria-label={`Favourite ${pokemon.name}`}
        onClick={() => onFavourite(pokemon.id)}
        className={`absolute top-2 right-2 h-9 w-9 rounded-full text-white ${favourite ? 'bg-pink-600' : 'bg-slate-700'}`}>
        {favourite ? '♥' : '♡'}
      </button>
      <Link to={`/pokemon/${pokemon.id}`} className="flex flex-col items-center gap-2">
        <img src={pokemon.image} alt={pokemon.name} loading="lazy" className={`${list ? 'sm:max-w-24' : 'max-w-48'} aspect-square w-full object-contain bg-amber-50 rounded-lg`} />
        <p className="absolute top-2 left-2 py-1 text-sm text-gray-600">No. {String(pokemon.id).padStart(3, '0')}</p>
        <h3 className="text-xl font-semibold text-gray-900">{pokemon.name}</h3>
        <div className="flex flex-wrap justify-center gap-1">
          {types.map((type) => (
            <TypeBadge key={type} type={type} />
          ))}
        </div>
      </Link>
      <p className={selected ? 'font-bold text-emerald-800' : ''}>
        {selected ? 'On your team' : isWaiting ? 'Waiting to join' : 'Not selected'}
      </p>
      {isCaptain && (
        <p className="rounded-full bg-yellow-200 px-3 text-sm font-semibold text-yellow-900">★ Captain</p>
      )}
      {statText && <p className="font-semibold">{statText}</p>}
      <p className="text-sm">Field notes: {noteCount}</p>
      {teamFull && !selected && <p className="text-sm text-red-500">Your team is full. Remove a member to add this one.</p>}
      <div className="card-button-grid grid grid-cols-2 gap-2 w-full">
        <button
          type="button"
          aria-pressed={selected}
          disabled={teamLocked || (teamFull && !selected)}
          onClick={() => onTeamToggle(pokemon.id)}
          className={`px-4 py-2 rounded-lg text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:opacity-40 ${selected ? 'bg-red-500 ' : 'bg-yellow-500'}`}
        >
          {selected ? 'Remove from team ×' : 'Add to team ✓'}
        </button>

        <button
          type="button"
          aria-expanded={showDetails}
          onClick={toggleDetails}
          className={`px-4 py-2 rounded-lg text-white ${showDetails ? 'bg-gray-700' : 'bg-black'}`}
        >
          {showDetails ? 'Hide summary ▴' : 'Show summary ▾'}
        </button>
      </div>
      {showDetails && (
        <div className="w-full space-y-2 border-t border-gray-300 pt-2">
          <PokemonDetails id={pokemon.id} compact />
        </div>
      )}

      <Link
        to={`/pokemon/${pokemon.id}`}
        aria-label={`See detail for ${pokemon.name}`}
        className="btn mt-auto block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-sm text-white"
      >
        See detail ⓘ
      </Link>
    </article>
  )
}

export default PokemonCard