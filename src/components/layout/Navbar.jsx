import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CrosshairIcon, MenuIcon, SearchIcon, CloseIcon } from '../ui/Icons.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/skins', label: 'Skins' },
  { to: '/cases', label: 'Cases' },
  { to: '/agents', label: 'Agents' },
  { to: '/news', label: 'News' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  // Quick search: jumps to the skins page with the query pre-filled
  function handleSearch(event) {
    event.preventDefault();
    const q = search.trim();
    if (!q) return;
    navigate(`/skins?q=${encodeURIComponent(q)}`);
    setSearch('');
    setMenuOpen(false);
  }

  const linkClass = ({ isActive }) =>
    `block px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.08em] transition-colors md:py-6 md:border-b-[3px] ${
      isActive
        ? 'text-text md:border-accent'
        : 'text-muted hover:text-text md:border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[#0e1115]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 px-4 sm:px-8 lg:px-14">
        <Link to="/" className="flex items-center gap-2.5 py-4 font-display text-xl font-bold tracking-wide">
          <CrosshairIcon className="h-7 w-7 text-accent" />
          ARMORY<span className="text-accent">.CS2</span>
        </Link>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="ml-auto flex h-11 w-11 items-center justify-center border border-line md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>

        <div
          className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-4 pb-4 md:flex md:w-auto md:flex-1 md:flex-row md:items-center md:pb-0`}
        >
          <ul className="flex flex-col md:flex-row">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className={linkClass} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSearch} className="md:ml-auto md:w-72" role="search">
            <label className="flex h-11 items-center gap-2.5 border border-line bg-panel px-3.5 focus-within:border-accent">
              <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
              <span className="sr-only">Search skins</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Asiimov, Fade, Howl…"
                className="min-w-0 flex-1 bg-transparent text-sm text-text placeholder:text-muted focus:outline-none"
              />
            </label>
          </form>
        </div>
      </nav>
    </header>
  );
}
