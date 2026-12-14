import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Menu, X, Plus } from 'lucide-react';

export const Logo = () => (
  <Link to="/" className="logo" aria-label="FindIt home">
    <span className="logo-mark"><Search size={18} strokeWidth={3} /></span>
    FindIt
  </Link>
);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/items" onClick={close}>All items</NavLink>
          <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>
          <Link to="/report" className="btn btn-primary btn-sm" onClick={close}><Plus size={16} /> Report item</Link>
        </nav>
        <button className="menu-btn" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
