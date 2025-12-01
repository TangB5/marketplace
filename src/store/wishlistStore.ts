import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistStore {
    wishlistIds: string[];

    // Actions
    addToWishlist: (productId: string) => void;
    removeFromWishlist: (productId: string) => void;
    toggleWishlist: (productId: string) => void;
    isInWishlist: (productId: string) => boolean;
    clearWishlist: () => void;
    getWishlistIds: () => string[];
}

export const useWishlistStore = create<WishlistStore>()(
    persist(
        (set, get) => ({
            wishlistIds: [],

            // ADD TO WISHLIST
            addToWishlist: (productId: string) => {
                set((state) => {
                    if (!state.wishlistIds.includes(productId)) {
                        return { wishlistIds: [...state.wishlistIds, productId] };
                    }
                    return state;
                });
            },

            // REMOVE FROM WISHLIST
            removeFromWishlist: (productId: string) => {
                set((state) => ({
                    wishlistIds: state.wishlistIds.filter((id) => id !== productId),
                }));
            },

            // TOGGLE WISHLIST
            toggleWishlist: (productId: string) => {
                set((state) => {
                    if (state.wishlistIds.includes(productId)) {
                        return {
                            wishlistIds: state.wishlistIds.filter((id) => id !== productId),
                        };
                    }
                    return { wishlistIds: [...state.wishlistIds, productId] };
                });
            },

            // IS IN WISHLIST
            isInWishlist: (productId: string) => {
                return get().wishlistIds.includes(productId);
            },

            // CLEAR WISHLIST
            clearWishlist: () => {
                set({ wishlistIds: [] });
            },

            // GET WISHLIST IDS
            getWishlistIds: () => get().wishlistIds,
        }),
        {
            name: 'wishlist-storage',
        }
    )
);