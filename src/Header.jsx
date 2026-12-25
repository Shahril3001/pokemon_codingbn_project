import { Link, NavLink } from "react-router";
import logo from "../assets/banner.png";
import { TEAM_LIMIT } from "./components/ui/useTeam.jsx";
import useTheme from "./components/useTheme.js";

const NAV_MENUS = [
  { to: "/", label: "Field Guide" },
  { to: "/team", label: "Team", showCount: true },
  { to: "/compare", label: "Compare" },
  { to: "/quiz", label: "Quiz" },
  { to: "/notes", label: "Notebook" },
  { to: "/guide", label: "Guide" },
];

const linkClass = ({ isActive }) =>
  `rounded-lg px-4 py-2 ${isActive ? "font-semibold text-black bg-amber-300" : "bg-black"}`;

function NavMenu({ teamCount }) {
  return (
    <nav className="nav-menu" aria-label="Main">
      {NAV_MENUS.map(({ to, label, showCount }) => (
        <NavLink key={to} to={to} className={linkClass}>
          {showCount ? `${label} (${teamCount}/${TEAM_LIMIT})` : label}
        </NavLink>
      ))}
    </nav>
  );
}

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  const colors = isDark
    ? "bg-black text-white"
    : "bg-white text-black hover:text-black! border-2 border-gray-800";

  return (
    <button type="button" onClick={toggleTheme} className={`website-theme rounded-lg px-4 py-2 ${colors}`}>
      {isDark ? "Light Theme ☀" : "Dark Theme ◐"}
    </button>
  );
}

function Hero() {
  return (
    <header className="header">
      <ThemeToggle />
      <h1 className="header-title">Pokémon Training Planner</h1>
      <img src={logo} alt="Kanto Field Guide logo" className="header-banner" />
      <p className="header-description">Meet Pokémon from Kanto and other regions.</p>
    </header>
  );
}

export default function Header({ teamCount }) {
  return (
    <>
      <div className="top-bar">
        <Link to="/" className="top-logo" aria-label="Pokémon Training Planner home">
          {/* Placeholder: swap these two spans for your own logo <img> */}
          <span className="top-logo-mark" aria-hidden="true">PTP</span>
          <span>Training Planner</span>
        </Link>
        <NavMenu teamCount={teamCount} />
      </div>
      <Hero />
    </>
  );
}
