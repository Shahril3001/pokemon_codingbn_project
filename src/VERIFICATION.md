# Checkpoint 02: verification note

**How it was checked:** automated tests in jsdom on 24 December 2026, with a stand-in for PokéAPI. GoToTop and the banner image were placeholders. The production build succeeded. Not yet checked by hand in a real browser.

**Route order:** `/`, `/team`, `/notes`, `/guide`, `/pokemon/:id`, `*`

**Shared team state:** `useTeam()` is called once, in `App.jsx`. Pages receive it as props. It is saved in localStorage.

| # | Case | Result |
|---|------|--------|
| 1 | Select Charmander and Squirtle, open /team | Pass: both shown, count 2 |
| 2 | Open Squirtle from /team, Back to team | Pass: /pokemon/7, then /team with both members (also after Next and Previous) |
| 3 | Remove Charmander, open roster | Pass: count 1, Charmander unselected |
| 4 | Search "squ", visit Team, browser Back | Pass: search kept |
| 5 | Open /pokemon/7 directly | Partial: loads and Back to roster works; reload was simulated by remounting. A new tab does NOT start with its own empty team, because the team is saved in localStorage |
| 6 | First and last records | Pass: #1 has no Previous, #1025 has no Next |
| 7 | Unknown Pokémon and /help | Pass with /pokemon/9999: different messages, routes back, no API request. /pokemon/999 is Gimmighoul, so it correctly opens |
| 8 | Remove the last member | Pass: count 0, empty-state link goes to / |
