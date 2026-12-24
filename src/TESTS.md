# React - Hands-on Challenge Session 50

**How I ran these:** I run this Pokemon website, host locally through Firefox browser on 23 December 2026.

**Who owns the team:** `useTeam()` is called only once, in `App.jsx`. `TeamSummary` and `PokemonCard` just receive props.

| # | What I did | What happened |
|---|------------|---------------|
| 1 | Added Bulbasaur, Charmander and Squirtle | The team showed 3 of 3, in the order I added them |
| 2 | Filtered by Normal, tried to add Eevee, then cancelled | All three were offered for replacement, the other team buttons were disabled, the filters still worked and the original three stayed |
| 3 | Made Charmander captain, then Bulbasaur | Only Bulbasaur was marked as captain, both in the summary and on its card |
| 4 | Added Eevee and replaced Bulbasaur with it | Eevee took slot 1, the team stayed at 3 and the captain was cleared |
| 5 | Made Squirtle captain, filtered by Fire and reloaded | Eevee, Charmander and Squirtle were still in order, with Squirtle as captain |
| 6 | Removed Squirtle, cleared the team and reloaded | The captain was cleared and the team stayed empty |
| 7 | Saved broken JSON, reloaded and added Pikachu | The app opened with an empty team and Pikachu was added normally |
| 8 | Saved IDs 7,7,9999,1,4,25 with 25 as captain, then reloaded | The team became 7, 1, 4 and the captain was cleared |
| + | Moved Squirtle down, made it captain and reloaded | Both the new order and the captain were kept |
| + | Started a replacement, then reloaded | The pending choice was gone and the team hadn't changed |
| + | Searched, opened the API details and added a trainer note | Everything worked (using a stand-in for the API) |

## The three demonstrations

- **Cancelling a replacement (case 2):** the saved team stayed as `[1,4,7]`.
- **Confirming a replacement (case 4):** the saved team changed from `[1,4,7]` to `[133,4,7]`.
- **Restoring after a reload (case 5):** `{"ids":[133,4,7],"captainId":7}` came back exactly as it was saved.