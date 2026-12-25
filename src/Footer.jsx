import { Link } from 'react-router'

function Footer() {
  return (
    <footer className="footer">
      <Link to="/">
        <p>Copyright 
          <span className="text-amber-400 pl-1">
            PokéAPI Nintendo
          </span>, 2026 | Made by 
          <span className="text-amber-400 pl-1">
            Shahril CodingBN
          </span>
        </p>
      </Link>
    </footer>
  )
}
export default Footer
