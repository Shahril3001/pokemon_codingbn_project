import { useEffect, useState } from 'react'
import { roster } from './pokemon.js'
import { classroomSample } from './classroomSample.js'

const URL = 'https://graphql.pokeapi.co/v1beta2'
const QUERY = `{ pokemon(where: { id: { _lte: 1025 } }, order_by: { id: asc }) {
  id
  pokemontypes(order_by: { slot: asc }) { type { name } }
  pokemonstats(order_by: { stat_id: asc }) { base_stat }
} }`

const localById = new Map(roster.map((p) => [p.id, p]))
const capital = (word) => word[0].toUpperCase() + word.slice(1)
let cache = null

async function fetchLive() {
  const response = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY }),
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error('Request failed')
  const list = (await response.json()).data?.pokemon
  if (!list?.length) throw new Error('No data')
  return list.filter((p) => localById.has(p.id)).map((p) => ({
    ...localById.get(p.id),
    type: p.pokemontypes.map((t) => capital(t.type.name)).join('/'),
    stats: p.pokemonstats.map((s) => s.base_stat),
    total: p.pokemonstats.reduce((sum, s) => sum + s.base_stat, 0),
  }))
}

export default function useCatalogue(useSample) {
  const [live, setLive] = useState(cache)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (useSample || cache) return
    let ignore = false
    fetchLive()
      .then((list) => { cache = list; if (!ignore) setLive(list) })
      .catch(() => { if (!ignore) setFailed(true) })
    return () => { ignore = true }
  }, [useSample, attempt])

  function retry() {
    setFailed(false)
    setAttempt((n) => n + 1)
  }

  if (useSample) return { list: classroomSample, loading: false, failed: false, retry }
  if (failed) return { list: classroomSample, loading: false, failed, retry }
  return { list: live ?? [], loading: !live, failed, retry }
}
