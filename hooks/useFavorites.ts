import { useCallback, useEffect, useState } from 'react';

export interface FavoriteProduct {
  code: string;
  product_name?: string;
  brands?: string;
  image_front_url?: string;
  image_url?: string;
}

let globalFavorites: FavoriteProduct[] = [];
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

export function useFavorites() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const trigger = () => setTick(n => n + 1);
    listeners.add(trigger);
    return () => { listeners.delete(trigger); };
  }, []);

  const favorites = globalFavorites;

  const isFavorite = useCallback((code: string) => {
    return globalFavorites.some(f => f.code === code);
  }, [tick]);

  const toggleFavorite = useCallback((product: FavoriteProduct) => {
    if (globalFavorites.some(f => f.code === product.code)) {
      globalFavorites = globalFavorites.filter(f => f.code !== product.code);
    } else {
      globalFavorites = [product, ...globalFavorites];
    }
    notifyListeners();
  }, []);

  return { favorites, isFavorite, toggleFavorite, tick };
}
