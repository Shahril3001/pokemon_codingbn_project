import { useState } from 'react'
import { Link } from 'react-router'
import PokemonDetails from './PokemonDetail.jsx'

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

const minLevel = 1
const maxLevel = 5

function PokemonCard({ pokemon, selected, isCaptain, isWaiting, teamLocked, teamFull, onTeamToggle, noteCount, layout }) {
  const [showDetails, setShowDetails] = useState(false)
  const [level, setLevel] = useState(minLevel)

  function toggleDetails() {
    setShowDetails(previous => !previous)
  }

  function minusLevel() {
    setLevel(previous => Math.max(minLevel, previous - 1))
  }

  function addLevel() {
    setLevel(previous => Math.min(maxLevel, previous + 1))
  }

  function resetLevel() {
    setLevel(minLevel)
  }

  const types = pokemon.type.split('/')
  const list = layout === 'list'
  const cardColor = selected
    ? 'border-teal-700 bg-teal-50 ring-4 ring-teal-600'
    : 'border-gray-800 bg-white'

  return (
    <article className={`relative flex h-full min-w-0 flex-col items-center gap-2 rounded-lg border shadow-sm px-4 pb-4 pt-12 ${list ? 'sm:flex-row sm:flex-wrap sm:justify-between' : ''} ${cardColor}`}>
      <Link to={`/pokemon/${pokemon.id}`} className="flex flex-col items-center gap-2">
        <img src={pokemon.image} alt={pokemon.name} loading="lazy" className={`${list ? 'sm:max-w-24' : 'max-w-48'} aspect-square w-full object-contain bg-amber-50 rounded-lg`} />
        <p className="absolute top-2 left-2 py-1 text-sm text-gray-600">No. {String(pokemon.id).padStart(3, '0')}</p>
        <h3 className="text-xl font-semibold text-gray-900">{pokemon.name}</h3>
        <div className="pokemon-type flex gap-1">
          {types.map((type) => (
            <span key={type} className={`rounded-full px-3 py-1 text-sm font-medium ${badgeColors[type] ?? 'bg-gray-200 text-gray-900'}`}>
              {type}
            </span>
          ))}
        </div>
      </Link>
      <p className="text-sm font-semibold">Base stat total: {pokemon.total}</p>
      <p className={selected ? 'font-bold text-emerald-800' : ''}>
        {selected ? 'On your team' : isWaiting ? 'Waiting to join' : 'Not selected'}
      </p>
      {isCaptain && (
        <p className="rounded-full bg-yellow-200 px-3 text-sm font-semibold text-yellow-900">★ Captain</p>
      )}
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
          {showDetails ? 'Hide details ▴' : 'Show details ▾'}
        </button>
      </div>
      {showDetails && (
        <div className="w-full space-y-2 border-t border-gray-300 pt-2">
          <p className="text-sm text-gray-700 text-justify">{pokemon.description}</p>
          <PokemonDetails id={pokemon.id} />
          <hr className='text-gray-600'/>
          <p className="text-gray-900 text-sm font-semibold">Training level: {level} / {maxLevel}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={minusLevel} disabled={level === minLevel} className="px-4 py-2 bg-black rounded-lg text-white disabled:bg-gray-400 disabled:cursor-not-allowed">
              −1
            </button>
            <button
              type="button"
              onClick={addLevel}
              disabled={level === maxLevel}
              className="px-4 py-2 bg-black rounded-lg text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              +1
            </button>
            <button type="button" onClick={resetLevel} className="text-base px-4 py-2 mr-4 ml-4 bg-red-500 rounded-lg text-white">
              Reset level ⟲
            </button>
          </div>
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