import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import PokemonPage from './PokemonPage.jsx'
import Header from './Header.jsx'
import PokemonCard from './PokemonCard.jsx'
import Footer from './Footer.jsx'
import Section from './Section.jsx'
import TrainerNote from './TrainerNote.jsx'
import { badgeColors } from './components/typeColors.js'
import GoToTop from "./components/ui/GoToTop.jsx";
import { roster } from './components/pokemon.js'
import useCatalogue from './components/useCatalogue.js'
import { filterRoster } from './test/filterRoster.js'
import { sortRoster } from './test/sortRoster.js'
import ComparePage from "./ComparePage.jsx";
import QuizPage from "./QuizPage.jsx";
import useFavourites from './components/useFavourites.js'
import useTeam, { TEAM_LIMIT } from "./components/useTeam.jsx";
import TeamSummary from "./TeamSummary.jsx";

const getTypes = (pokemon) => pokemon.type.split('/')

const types = [...new Set(roster.flatMap(getTypes))]

const gridClass = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-4'

const PAGE_SIZE = 12
// Order matches the stats array from useCatalogue
const STATS = { hp: 'HP', attack: 'Attack', defense: 'Defense', spatk: 'Sp. Atk', spdef: 'Sp. Def', speed: 'Speed' }
const statKeys = Object.keys(STATS)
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
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const type = types.includes(params.get('type')) ? params.get('type') : 'All'
  const sortBy = params.get('sort') ?? 'number'
  const view = params.get('view') === 'list' ? 'list' : 'grid'
  const useSample = params.get('source') === 'sample'

  function updateUrl(changes, options) {
    const next = new URLSearchParams(params)
    if (!('page' in changes)) next.delete('page')
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, options)
  }

  const setQuery = (value) => updateUrl({ q: value }, { replace: true })
  const setType = (value) => updateUrl({ type: value === 'All' ? '' : value })
  const setSortBy = (value) => updateUrl({ sort: value === 'number' ? '' : value })
  const {
    teamIds, captainId, pendingId,
    toggleMember, removeMember, makeCaptain, moveMember, placeMember, clearTeam,
    confirmReplace, cancelReplace,
  } = useTeam()

  const [favourites, toggleFavourite] = useFavourites()
  const favOnly = params.get('fav') === '1'

  const navigate = useNavigate()
  const { pathname } = useLocation()
  const mainRef = useRef(null)

  useEffect(() => {
    if (pathname !== '/') mainRef.current?.scrollIntoView()
  }, [pathname])

  useEffect(() => {
    const titles = { '/': 'Browse Pokémon', '/team': 'Pokémon Team', '/compare': 'Compare Pokémon', '/quiz': 'Quiz', '/notes': 'Pokémon Note', '/guide': 'Pokémon Guide' }
    const id = pathname.match(/^\/pokemon\/([^/]+)/)?.[1]
    const found = id && roster.find((p) => String(p.id) === id || p.name.toLowerCase() === id.toLowerCase())
    const title = titles[pathname] ?? (id ? found?.name ?? 'Pokémon not found' : 'Page not found')
    document.title = `${title} | Pokémon Training Planner`
  }, [pathname])

  function handleTeamToggle(id) {
    if (!teamIds.includes(id) && teamIds.length >= TEAM_LIMIT) navigate('/team')
    toggleMember(id)
  }

  const findPokemon = (id) => roster.find((pokemon) => pokemon.id === id)
  const teamMembers = teamIds.map(findPokemon)
  const waiting = pendingId === null ? null : findPokemon(pendingId)
  const [notes, setNotes] = useState(readNotes)

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
    } catch {
    }
  }, [notes])

  const { list, loading, failed, retry } = useCatalogue(useSample)
  const filtered = filterRoster(list, query, type).filter((p) => !favOnly || favourites.includes(p.id))

  const hasStats = Boolean(list[0]?.stats)
  const statIndex = statKeys.indexOf(sortBy)
  const statValue = (p) => (sortBy === 'total' ? p.total : p.stats?.[statIndex])
  const byStat = sortBy === 'total' || (statIndex >= 0 && hasStats)
  const sorted = byStat
    ? [...filtered].sort((a, b) => statValue(b) - statValue(a) || a.id - b.id)
    : sortRoster(filtered, statIndex >= 0 ? 'number' : sortBy)

  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(params.get('page'))) || 1))
  const shown = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const sections = []
  for (const pokemon of shown) {
    const title = sortBy === 'number' || (statIndex >= 0 && !hasStats) ? pokemon.group : 'All Pokémon'
    if (sections.at(-1)?.title !== title) sections.push({ title, members: [] })
    sections.at(-1).members.push(pokemon)
  }

  function clearFilters() {
    updateUrl({ q: '', type: '', sort: '', fav: '' })
  }

  return (
    <div className="app">
      <a href="#main-content" className="skip-link" onClick={(e) => { e.preventDefault(); mainRef.current?.focus() }}>Skip to main content</a>
      <div className="page">
        <Header teamCount={teamIds.length} />
          <main id="main-content" tabIndex={-1} className="main" ref={mainRef}>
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
                    <div className="searchForm grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label htmlFor="search-pokemon-name" className="text-white">
                        Search Pokémon:
                        <input
                          id="search-pokemon-name"
                          value={query}
                          className="bg-white text-black border border-gray-300"
                          placeholder="Search by name or number"
                          onChange={(e) => setQuery(e.target.value)}
                        />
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
                          <option value="total">Total base stats (high to low)</option>
                          {statKeys.map((key) => (
                            <option key={key} value={key} disabled={!hasStats}>{STATS[key]} (high to low)</option>
                          ))}
                        </select>
                      </label>
                  
                      <div role="group" aria-label="Type" className="border-t border-white/20 pt-3 text-left text-white md:col-span-2">
                        <p className="mb-2">Type:</p>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
                          {['All', ...types].map((t) => (
                            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}
                              className={`rounded-full px-2 py-1 text-sm font-medium ${badgeColors[t] ? `type-badge ${badgeColors[t]}` : 'bg-white text-gray-900'} ${type === t ? 'ring-4 ring-amber-400' : ''}`}>
                              {t === 'All' ? 'All types' : t}{type === t && ' ✓'}
                            </button>
                          ))}
                        </div>
                      </div>
                        
                      <button type="reset" className="w-full rounded-lg bg-red-500 px-4 py-2 text-white md:col-span-2 md:w-auto md:justify-self-end">
                        Clear filters ⟲
                      </button>
                    </div>
                  </form>
                  <div className="my-6 flex flex-wrap justify-end gap-2">
                    <button type="button" aria-pressed={favOnly}
                      onClick={() => updateUrl({ fav: favOnly ? '' : '1' })}
                      className={`rounded-lg px-4 py-2 ${favOnly ? 'bg-pink-600 text-black' : 'bg-black text-white'}`}>
                      Favourites ♥ ({favourites.length})
                    </button>
                    {['grid', 'list'].map((v) => (
                      <button key={v} type="button" aria-pressed={view === v}
                        onClick={() => updateUrl({ view: v === 'list' ? v : '', page: params.get('page') })}
                        className={`rounded-lg px-4 py-2 ${view === v ? 'bg-yellow-400 text-black' : 'bg-black text-white'}`}>
                        {v === 'grid' ? 'Grid view ⊞' : 'List view ☷'}
                      </button>
                    ))}
                    <button type="button"
                      onClick={() => updateUrl({ source: useSample ? '' : 'sample' })}
                      className={`rounded-lg bg-black px-4 py-2 text-white ${useSample ? 'bg-black' : 'bg-red-500'}`}>
                      {useSample ? 'Use live ⏵' : 'Use sample ◉'}
                    </button>
                  </div>
                  {failed && (
                    <p role="alert" className="mb-3 rounded-lg border-2 border-yellow-600 bg-yellow-100 p-3 text-yellow-900">
                      Live PokéAPI data could not load. Showing the 25-Pokémon classroom sample.{' '}
                      <button type="button" className="underline" onClick={retry}>Try live data again</button>
                    </p>
                  )}
                  <div id="kanto-starters">
                    {statIndex >= 0 && !hasStats && !loading && <p>Single-stat sorting needs live data.</p>}
                    <p role="status" className='font-semibold'>
                      {loading ? 'Loading Pokémon…' : `- Showing ${sorted.length} of ${list.length} Pokémon -`}
                    </p>

                    {loading && (
                      <div className={gridClass} aria-hidden="true">
                        {Array.from({ length: PAGE_SIZE }, (_, i) => (
                          <div key={i} className="h-72 animate-pulse rounded-lg bg-gray-300" />
                        ))}
                      </div>
                    )}

                    {!loading && sorted.length === 0 && <p className="py-6 text-xl">Oops! No Pokémon match these filters.</p>}

                    {sections.map(({ title, members }) => (
                      <Section key={`${title}-${members[0].id}`} title={title}>
                        <div className={view === 'list' ? 'grid grid-cols-1 gap-4' : gridClass}>
                          {members.map((pokemon) => (
                            <PokemonCard
                              key={pokemon.id}
                              favourite={favourites.includes(pokemon.id)}
                              onFavourite={toggleFavourite}
                              statText={byStat ? `${STATS[sortBy] ?? 'Total'}: ${statValue(pokemon)}` : ''}
                              pokemon={pokemon}
                              layout={view}
                              selected={teamIds.includes(pokemon.id)}
                              isCaptain={pokemon.id === captainId}
                              isWaiting={pokemon.id === pendingId}
                              teamLocked={pendingId !== null}
                              teamFull={teamIds.length >= TEAM_LIMIT}
                              onTeamToggle={handleTeamToggle}
                              noteCount={notes.filter((note) => note.pokemonId === pokemon.id).length}
                            />
                          ))}
                        </div>
                      </Section>
                    ))}

                    {pages > 1 && (
                      <nav aria-label="Pages" className="flex items-center justify-center gap-3">
                        <button type="button" 
                          className="rounded-lg bg-gray-900 px-4 py-2 text-white disabled:opacity-40" 
                          disabled={page === 1}
                          onClick={() => updateUrl({ page: page > 2 ? String(page - 1) : '' })}>❮ Previous</button>
                        <span>Page {page} of {pages}</span>
                        <button type="button" 
                          className="rounded-lg bg-slate-700 px-4 py-2 text-white disabled:opacity-40" 
                          disabled={page === pages}
                          onClick={() => updateUrl({ page: String(page + 1) })}>Next ❯</button>
                      </nav>
                    )}
                  </div>
                </>
              } />
              <Route path="/team" element={
                  <div id="pokemon-teamsummary">
                    <TeamSummary
                      members={teamMembers}
                      captainId={captainId}
                      waiting={waiting}
                      onToggle={toggleMember}
                      onRemove={removeMember}
                      onMakeCaptain={makeCaptain}
                      onMove={moveMember}
                      onPlace={placeMember}
                      onClear={clearTeam}
                      onReplace={confirmReplace}
                      onCancel={cancelReplace}
                    />
                  </div>
              } />
              <Route path="/compare" element={<ComparePage teamIds={teamIds} />} />
              <Route path="/quiz" element={<QuizPage />} />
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