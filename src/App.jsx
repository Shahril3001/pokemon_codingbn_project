import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router'
import PokemonPage from './PokemonPage.jsx'
import Header from './Header.jsx'
import PokemonCard from './PokemonCard.jsx'
import Footer from './Footer.jsx'
import Section from './Section.jsx'
import TrainerNote from './TrainerNote.jsx'
import GoToTop from "./components/GoToTop";
import { roster, groups } from './pokemonData.js'
import { filterRoster } from './filterRoster.js'
import { sortRoster } from './sortRoster.js'
import useTeam, { TEAM_LIMIT } from "./useTeam.jsx";
import TeamSummary from "./TeamSummary.jsx";

const getTypes = (pokemon) => pokemon.type.split('/')

const types = [...new Set(roster.flatMap(getTypes))]

const gridClass = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-4'

const NOTES_KEY = 'pokedex-notes-v1'

function readNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTES_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function App() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All')
  const [sortBy, setSortBy] = useState('number')
  const {
    teamIds, captainId, pendingId,
    toggleMember, removeMember, makeCaptain, moveMember, clearTeam,
    confirmReplace, cancelReplace,
  } = useTeam()

  const navigate = useNavigate()
  const { pathname } = useLocation()
  const mainRef = useRef(null)

  // After changing page, show the new content instead of the old scroll position.
  useEffect(() => {
    if (pathname !== '/') mainRef.current?.scrollIntoView()
  }, [pathname])

  // A full team needs a replacement choice, which lives on the team page.
  function handleTeamToggle(id) {
    if (!teamIds.includes(id) && teamIds.length >= TEAM_LIMIT) navigate('/team')
    toggleMember(id)
  }

  // Look members up in the full roster, in the order they were chosen.
  const findPokemon = (id) => roster.find((pokemon) => pokemon.id === id)
  const teamMembers = teamIds.map(findPokemon)
  const waiting = pendingId === null ? null : findPokemon(pendingId)
  const [notes, setNotes] = useState(readNotes)

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
    } catch {
      // Storage is full or blocked: notes last until the page closes.
    }
  }, [notes])

  const filtered = filterRoster(roster, query, type)

  const sorted = sortRoster(filtered, sortBy)

  function clearFilters() {
    setQuery('')
    setType('All')
    setSortBy('number')
  }

  return (
    <div className="app">
      <div className="page">
        <Header teamCount={teamIds.length} />
          <main className="main" ref={mainRef}>
            {waiting && pathname !== '/team' && (
              <p role="status" className="mb-4 font-semibold">
                {waiting.name} is waiting to join. <Link to="/team" className="underline">Choose who to replace</Link>
              </p>
            )}
            <Routes>
              <Route path="/" element={
                <>
                  <form
                    id="pokémon-search"
                    onSubmit={(e) => e.preventDefault()}
                    onReset={(e) => {
                      e.preventDefault()
                      clearFilters()
                    }}
                  >
                    <div className="searchForm grid grid-cols-1 items-center gap-4 md:grid-cols-2">
                      <label htmlFor="search-pokemon-name" className="text-white">
                        Search Pokémon:
                        <input
                          id="search-pokemon-name"
                          value={query}
                          className="bg-white text-black border border-gray-300"
                          placeholder="Search by name"
                          onChange={(e) => setQuery(e.target.value)}
                        />
                      </label>
                      <label htmlFor="search-pokemon-type" className="text-white">
                        Type:
                        <select
                          id="search-pokemon-type"
                          value={type}
                          className="bg-white text-black border border-gray-300"
                          onChange={(e) => setType(e.target.value)}
                        >
                          <option value="All">All types</option>
                          {types.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                      <label htmlFor="search-pokemon-sort" className="text-white">
                        Sort by:
                        <select
                          id="search-pokemon-sort"
                          value={sortBy}
                          className="bg-white text-black border border-gray-300"
                          onChange={(e) => setSortBy(e.target.value)}
                        >
                          <option value="number">Pokédex number</option>
                          <option value="nameAZ">Name A–Z</option>
                          <option value="nameZA">Name Z–A</option>
                        </select>
                      </label>
                      <button type="reset" className="w-full md:w-auto md:justify-self-end px-4 py-2 bg-red-500 rounded-lg  text-white">Clear filters</button>
                    </div>
                  </form>
                  <div id="kanto-starters">
                    <p role="status" className='font-semibold'>- Showing {sorted.length} of {roster.length} Pokémon -</p>

                    {sorted.length === 0 && <p className="py-6 text-xl">Oops! No Pokémon match these filters.</p>}

                    {groups.map((group) => {
                      const members = sorted.filter((pokemon) => pokemon.group === group)
                      if (members.length === 0) return null

                      return (
                        <Section key={group} title={group}>
                          <div className={gridClass}>
                            {members.map((pokemon) => (
                              <PokemonCard
                                key={pokemon.id}
                                pokemon={pokemon}
                                selected={teamIds.includes(pokemon.id)}
                                isCaptain={pokemon.id === captainId}
                                isWaiting={pokemon.id === pendingId}
                                teamLocked={pendingId !== null}
                                onTeamToggle={handleTeamToggle}
                                noteCount={notes.filter((note) => note.pokemonId === pokemon.id).length}
                              />
                            ))}
                          </div>
                        </Section>
                      )
                    })}
                  </div>
                </>
              } />
              <Route path="/team" element={
                  <div id="pokemon-teamsummary">
                    <TeamSummary
                      members={teamMembers}
                      captainId={captainId}
                      waiting={waiting}
                      onRemove={removeMember}
                      onMakeCaptain={makeCaptain}
                      onMove={moveMember}
                      onClear={clearTeam}
                      onReplace={confirmReplace}
                      onCancel={cancelReplace}
                    />
                  </div>
              } />
              <Route path="/notes" element={
                  <div id="pokemon-trainernote">
                    <TrainerNote notes={notes} setNotes={setNotes} />
                  </div>
              } />
              <Route path="/guide" element={
                  <div id="pokemon-guide" className="guide">
                    <Section title="Trainer’s Guide">
                      <p>Choosing your first Pokémon? Pick a partner you’ll enjoy training.</p>
                      <ul className="list-disc space-y-2 pl-5 text-left">
                        <li>Bulbasaur is a gentle start, with an advantage in the first two Gyms.</li>
                        <li>Charmander is more of a challenge early on, so train it patiently.</li>
                        <li>Squirtle is a sturdy all-rounder that does well against Rock types.</li>
                      </ul>
                    </Section>
                  </div>
              } />
              <Route path="/pokemon/:id" element={
                <PokemonPage teamIds={teamIds} pendingId={pendingId} onTeamToggle={handleTeamToggle} />
              } />
              <Route path="*" element={<p>Page not found. <Link to="/" className="underline">Go to Browse Pokémon</Link></p>} />
            </Routes>
            <GoToTop />
          </main>
        <Footer />
      </div>
    </div>
  )
}

export default App