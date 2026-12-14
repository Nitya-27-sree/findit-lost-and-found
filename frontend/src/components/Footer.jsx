import { Link } from 'react-router-dom';
import { Logo } from './Navbar.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Logo />
          <p className="muted">Helping people and their belongings find each other again.</p>
        </div>
        <div className="footer-links">
          <Link to="/items">Browse items</Link>
          <Link to="/report?type=Lost">Report lost</Link>
          <Link to="/report?type=Found">Report found</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>
      </div>
      <div className="container footer-copy">© {new Date().getFullYear()} FindIt. Built as a MERN assessment project.</div>
    </footer>
  );
}
