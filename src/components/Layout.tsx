import { Link, Outlet } from 'react-router-dom';
import './Layout.css';

export function Layout() {
  return (
    <div className="layout">
      <nav className="nav">
        <Link to="/" className="nav-logo">
          GitHub Explorer
        </Link>
        <Link to="/favorites" className="nav-link">
          Favorites
        </Link>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
