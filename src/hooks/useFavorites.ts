import { useState, useEffect, useCallback } from 'react';

const FAVORITES_KEY = 'github-explorer-favorites';

export interface FavoriteItem {
  fullName: string;
  owner: string;
  repo: string;
  addedAt: number;
}

function loadFavorites(): FavoriteItem[] {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore parse errors
  }
  return [];
}

function saveFavorites(favorites: FavoriteItem[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites());

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const addFavorite = useCallback((owner: string, repo: string) => {
    const fullName = `${owner}/${repo}`;
    setFavorites((prev) => {
      if (prev.some((f) => f.fullName === fullName)) return prev;
      return [...prev, { fullName, owner, repo, addedAt: Date.now() }];
    });
  }, []);

  const removeFavorite = useCallback((fullName: string) => {
    setFavorites((prev) => prev.filter((f) => f.fullName !== fullName));
  }, []);

  const isFavorite = useCallback(
    (fullName: string) => favorites.some((f) => f.fullName === fullName),
    [favorites]
  );

  return { favorites, addFavorite, removeFavorite, isFavorite };
}
