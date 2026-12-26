import { Link, NavLink } from "react-router";
import banner from "../assets/banner.png";
import logo from "../assets/logo.png";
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
  const label = isDark ? "Light Theme" : "Dark Theme";

  return (
    <button type="button" onClick={toggleTheme} aria-label={label}
      className={`website-theme flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 sm:px-4 ${colors}`}>
      <span className="hidden sm:inline">{label}</span>
      <span aria-hidden="true">{isDark ? "☀" : "◐"}</span>
    </button>
  );
}

function Hero() {
  return (
    <header className="header">
      <ThemeToggle />
      <h1 className="header-title">Pokémon Training Planner</h1>
      <img src={banner} alt="Kanto Field Guide logo" className="header-banner" />
      <p className="header-description">Meet Pokémon from Kanto and other regions.</p>
    </header>
  );
}

export default function Header({ teamCount }) {
  return (
    <>
      <div className="top-bar">
        <Link to="/" className="top-logo" aria-label="Pokémon Training Planner home">
          <img src={logo} alt="" className="h-8 w-8 object-contain" />
          <span>Training Planner</span>
        </Link>
        <NavMenu teamCount={teamCount} />
      </div>
      <Hero />
    </>
  );
}
