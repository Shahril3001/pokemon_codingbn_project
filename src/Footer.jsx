import { Link } from 'react-router'

function Footer() {
  return (
    <footer className="footer">
      <p>
        Copyright
        <a href="https://pokeapi.co/" target="_blank" rel="noreferrer"
          className="text-amber-400 pl-1 hover:underline">
          PokéAPI
        </a>
        {' '}Nintendo, 2026 | Made by
        <Link to="/" className="text-amber-400 pl-1 hover:underline">
          Shahril CodingBN
        </Link>
      </p>
    </footer>
  )
}
export default Footer