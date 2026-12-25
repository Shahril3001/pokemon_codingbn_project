import { roster } from './pokemonData.js'

// Base stat totals for the 25-Pokémon classroom sample
const totals = {"1": 318, "4": 309, "7": 314, "16": 251, "25": 320, "39": 270, "52": 290, "63": 310, "66": 305, "74": 300, "81": 325, "92": 310, "95": 385, "123": 500, "131": 535, "133": 325, "143": 540, "147": 300, "150": 680, "152": 318, "197": 525, "215": 430, "282": 518, "448": 525, "700": 525}

export const classroomSample = roster
  .filter((pokemon) => totals[pokemon.id])
  .map((pokemon) => ({ ...pokemon, total: totals[pokemon.id] }))
