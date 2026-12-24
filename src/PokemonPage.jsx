import { Link, useLocation, useParams } from 'react-router'
import PokemonDetails from './PokemonDetail.jsx'
import { roster } from './pokemonData.js'

const stepClass = 'rounded-lg bg-black px-4 py-2 text-center text-white'
const pathTo = (p) => `/pokemon/${p.id}`

export default function PokemonPage({ teamIds, pendingId, onTeamToggle }) {
  const { id } = useParams()
  const { state } = useLocation()
  const fromTeam = state?.from === '/team'
  const pokemon = roster.find(
    (p) => String(p.id) === id || p.name.toLowerCase() === id.toLowerCase()
  )

  if (!pokemon) {
    return (
      <div className="detail">
        <Link to="/" className="detail-back">Back to Browse Pokémon</Link>
        <h2 className="text-3xl font-bold text-gray-900">Pokémon not found</h2>
        <p>Nothing in the roster matches “{id}”.</p>
      </div>
    )
  }

  const selected = teamIds.includes(pokemon.id)
  const index = roster.findIndex((p) => p.id === pokemon.id)
  const previous = roster[index - 1]
  const next = roster[index + 1]

  return (
    <section className="team-detail w-full space-y-6">
      <div className="detail">
        <h2 className="text-3xl font-bold text-gray-900">{pokemon.name}</h2>
        <div className="detail-card relative space-y-3">
          <p className="absolute top-2 left-2 py-1">No. {String(pokemon.id).padStart(3, '0')}</p>
          <img src={pokemon.image} alt={pokemon.name} className="mx-auto mt-6 aspect-square w-full max-w-64 object-contain" />
          <p className="text-base text-gray-700 text-center">{pokemon.description}</p>
          <PokemonDetails id={pokemon.id} showBadges showSource />
          <button
            type="button"
            disabled={pendingId !== null}
            onClick={() => onTeamToggle(pokemon.id)}
            className={`w-full rounded-lg px-4 py-2 text-white disabled:opacity-40 ${selected ? 'bg-red-500 ' : 'bg-yellow-500'}`}
          >
            {selected ? 'Remove from team ×' : 'Select to team ✓'}
          </button>
          {fromTeam && (
            <Link to="/team" className="btn block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-white">
              Back to team ↵
            </Link>
          )}
        </div>
        <nav className="grid grid-cols-2 gap-2 mt-5" aria-label="Other Pokémon">
            {previous && (
              <Link to={pathTo(previous)} state={state} aria-label={`Previous Pokémon: ${previous.name}`} className={`btn col-start-1 ${stepClass} bg-gray-900`}>
                ❮ Previous: {previous.name}
              </Link>
            )}
            {next && (
              <Link to={pathTo(next)} state={state} aria-label={`Next Pokémon: ${next.name}`} className={`btn col-start-2 ${stepClass} bg-slate-700`}>
                Next: {next.name} ❯
              </Link>
            )}
          </nav>
          <Link to="/" className="btn block w-full rounded-lg bg-teal-700 px-4 py-2 text-center text-white mt-5">
            Back to Browse Pokémon ↵
          </Link>
      </div>
    </section>
  )
}