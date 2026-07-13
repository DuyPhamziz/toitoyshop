import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Favorites Store - Isolated wishlist state
 * Only favorite-related components will re-render
 */
export const useFavoritesStore = create(
  persist(
    (set, get) => ({
      favorites: [],

      // Add to favorites
      addToFavorites: (product) => {
        const { favorites } = get();
        if (!favorites.find((fav) => fav.id === product.id)) {
          set({ favorites: [...favorites, product] });
          return true;
        }
        return false;
      },

      // Remove from favorites
      removeFromFavorites: (productId) => {
        set({
          favorites: get().favorites.filter((fav) => fav.id !== productId),
        });
      },

      // Check if product is favorite
      isFavorite: (productId) => {
        return get().favorites.some((fav) => fav.id === productId);
      },

      // Clear all favorites
      clearFavorites: () => set({ favorites: [] }),

      get favoritesCount() {
        return get().favorites.length;
      },
    }),
    {
      name: 'favorites-storage',
      partialize: (state) => ({ favorites: state.favorites }),
    }
  )
);
