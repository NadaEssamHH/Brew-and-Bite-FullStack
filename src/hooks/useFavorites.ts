import { useEffect, useState } from 'react';

const FAVORITES_STORAGE_KEY = 'brew_and_bite_favorites';

const readFavorites = (): string[] => {
  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

export const useFavorites = () => {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavorites);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds(current =>
      current.includes(id) ? current.filter(favoriteId => favoriteId !== id) : [...current, id]
    );
  };

  return { favoriteIds, toggleFavorite };
};
