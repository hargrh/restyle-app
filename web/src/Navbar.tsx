import { Link, useLocation } from 'react-router-dom';
import logo from './assets/ReStyle_Logo.png';
import './Navbar.css';

export default function Navbar() {
  const location = useLocation();

  // List of exact paths (or prefixes) where the navbar should be hidden.
  // Update this array to add or remove routes where you don't want the header.
  const hideOn: string[] = ['/', '/GetStarted', '/Login'];

  const shouldHide = hideOn.some((p) => {
    return location.pathname === p || location.pathname.startsWith(p + '/');
  });

  if (shouldHide) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/Home" className="logo-link">
          <img
            src={logo}
            alt="ReStyle Logo"
            className="navlogo"
          />
        </Link>

        {/* Navigation buttons */}
        <div className="nav-buttons">
          <Link to="/ReStyle" className="nav-btn">
            ReStyle
          </Link>
          <Link to="/Swipe" className="nav-btn">
            Swipe
          </Link>
          <Link to="/Explore" className="nav-btn">
            Explore
          </Link>
          <Link to="/Login" className="nav-btn">
            Sign Out
          </Link>
        </div>
      </div>
    </nav>
  );
}