import { createContext, useContext, type ReactNode } from 'react';
import { useFavorites, type FavoriteItem } from '../hooks/useFavorites';

interface FavoritesContextValue {
  favorites: FavoriteItem[];
  addFavorite: (owner: string, repo: string) => void;
  removeFavorite: (fullName: string) => void;
  isFavorite: (fullName: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const value = useFavorites();
  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavoritesContext() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavoritesContext must be used within FavoritesProvider');
  }
  return ctx;
}
