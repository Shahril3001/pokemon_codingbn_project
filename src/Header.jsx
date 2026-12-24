import { NavLink } from "react-router";
import logo from "../assets/banner.png";
import { TEAM_LIMIT } from "./useTeam.jsx";

function Header({ teamCount }) {
  const links = [
    ["/", "Browse Pokémon"],
    ["/team", `Pokémon Team (${teamCount}/${TEAM_LIMIT})`],
    ["/notes", "Pokémon Note"],
    ["/guide", "Pokémon Guide"],
  ];

  return (
    <header className="header">
      <h1 className="header-title">Pokémon Training Planner</h1>
      <img src={logo} alt="Kanto Field Guide logo" className="header-banner" />
      <p className="header-description">
        Meet Pokémon from Kanto and other regions.
      </p>
      <nav className="nav-menu">
        {links.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `inline-block underline hover:shadow-lg px-4 py-2 rounded-lg ${isActive ? "bg-red-600" : "bg-black"}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Header;