# Pokémon Training Planner

Planning a Pokémon team? This is web app helps you browse Pokémon, build a team, compare two of them side by side, test your memory with a quiz, and keep your own trainer notes.

**Live site:** https://pokemon-codingbn-project-vbr4.vercel.app/
**Github Project:** https://github.com/Shahril3001/pokemon_codingbn_project
**Latest Github Hash:** 31db806cbb6d2dd3351fb9cb3a1e3cff198d1dd5


## What you can do

- **Browse Pokémon.** Search by name or number, filter by type, sort by number, name, total base stats or a single stat, and switch between grid and list views.
- **Save favourites.** Tap the heart on a card, then show only your favourites.
- **See the details.** Each Pokémon has its own page with stats, abilities, type matchups and its evolution chain.
- **Build a team.** Pick up to 6 Pokémon, choose a captain, change their order by dragging or with the Move buttons, and see where your team is strong or weak.
- **Compare two Pokémon.** Put them next to each other and get a simple verdict based on their types and base stats.
- **Play a quiz.** Guess the Pokémon from its silhouette over 8 rounds. Choose Easy (no timer), Medium (15 seconds) or Hard (7 seconds), with trickier choices on the last two. Each level has its own top 10.
- **Write notes.** Save, edit and delete your own training notes for any Pokémon in the roster.
- **Choose your look.** Switch between light and dark themes, on a phone or a computer.


## How to run it

You’ll need [Node.js](https://nodejs.org) (a recent LTS version is best).

1. Download or clone the project, then open its folder in your terminal.
2. Install everything the app needs:

   ```bash
   npm install
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open the address shown in your terminal (usually http://localhost:5173).


## Pages

| Address | What you’ll find there |
| --- | --- |
| `/` | You able to browse, search and filter Pokémon |
| `/team` | You able to assign your Pokémon team and its strengths and weaknesses |
| `/compare` | A side-by-side comparison of two Pokémon |
| `/quiz` | Play The “Who’s that Pokémon?” game and leaderboard |
| `/notes` | You able to manage your trainer notebook |
| `/guide` | A short guide to choosing your first partner |
| `/pokemon/:id` | Details for one Pokémon, by number or name (for example `/pokemon/25` or `/pokemon/pikachu`) |

If you visit an address that doesn’t exist, the app lets you know and points you back to the home page.


## Where the data comes from

- **[PokéAPI](https://pokeapi.co)** provides the live types, stats, abilities and evolution details.
- **A local roster** inside the project holds the list of all the Pokémon the app works with.
- **A classroom sample** of 25 Pokémon steps in if the live list can’t load. You can also switch to it yourself on the home page. Sorting by a single stat needs the live data.


## What gets saved

Your team, favourites, notes, quiz scores and theme choice are saved in your own browser. There’s no account to create. This also means they won’t follow you to another device, and clearing your browser data will remove them.


## References

- [How to create a wave background using CSS](https://www.geeksforgeeks.org/css/how-to-create-wave-background-using-css/) (GeeksforGeeks)
- [How to create a scroll-to-top button in React](https://www.geeksforgeeks.org/reactjs/how-to-create-a-scroll-to-top-button-in-react-js/) (GeeksforGeeks)
- [CSS box shadow examples](https://getcssscan.com/css-box-shadow-examples) (CSS Scan)
- [PokéAPI](https://pokeapi.co/)
- [Dark mode](https://tailwindcss.com/docs/dark-mode) (Tailwind CSS documentation)
- [How to build a quiz app using React](https://www.freecodecamp.org/news/how-to-build-a-quiz-app-using-react/) (freeCodeCamp)
- [Silhouette fade-ins](https://css-tricks.com/silhouette-fadeins/) (CSS-Tricks)
- [CSS wave animation](https://unused-css.com/blog/css-wave-animation/) (UnusedCSS)


## Credits

- Made by Shahril CodingBN Cohort 4. Pokémon data and official artwork: PokéAPI. Pokémon is a trademark of Nintendo, Creatures and GAME FREAK, and this is an unofficial fan project.
- Fonts: Oxanium through Fontsource. Icons: Lucide and Hugeicons.


## Submitted By
Name: Shahril Radziman
Date: 26/12/2026 
CodingBN Cohort 4