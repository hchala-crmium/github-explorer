import { Link } from 'react-router-dom';
import { useFavoritesContext } from '../context/FavoritesContext';
import './FavoritesPage.css';

export function FavoritesPage() {
  const { favorites } = useFavoritesContext();

  if (favorites.length === 0) {
    return (
      <div className="favorites-page">
        <h1>Favorites</h1>
        <p className="favorites-empty">
          No favorites yet. Add repos from user or repo pages using the ★ button.
        </p>
        <Link to="/" className="favorites-link">Search users</Link>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <h1>Favorites</h1>
      <ul className="favorites-list">
        {favorites.map((fav) => (
          <li key={fav.fullName}>
            <Link to={`/repo/${fav.owner}/${fav.repo}`} className="favorite-item">
              {fav.fullName}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
