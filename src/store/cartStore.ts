import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Product } from '@/types';

interface CartStore {
    items: CartItem[];
    userId: string | null; // Nouvel champ

    // Actions
    addItem: (product: Product, quantity: number, variants?: any[]) => void;
    removeItem: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    setUserId: (userId: string | null) => void;

    // Getters
    getSubtotal: () => number;
    getShippingCost: () => number;
    getTaxAmount: () => number;
    getTotal: () => number;
    getItemCount: () => number;
    getItems: () => CartItem[];
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            userId: null,

            // SET USER ID (appelé lors de la connexion/déconnexion)
            setUserId: (userId: string | null) => {
                set({ userId });
                // Si déconnexion, vide le panier
                if (!userId) {
                    set({ items: [] });
                }
            },

            // ADD ITEM
            addItem: (product: Product, quantity: number, variants?: any[]) => {
                set((state) => {
                    // Cherche si le produit existe déjà
                    const existingItem = state.items.find(
                        (item) => item.productId === product._id
                    );

                    if (existingItem) {
                        // Augmente la quantité
                        return {
                            items: state.items.map((item) =>
                                item.productId === product._id
                                    ? { ...item, quantity: item.quantity + quantity }
                                    : item
                            ),
                        };
                    }

                    // Ajoute un nouvel article
                    return {
                        items: [
                            ...state.items,
                            {
                                productId: product._id,
                                product,
                                quantity,
                                selectedVariants: variants || [],
                            },
                        ],
                    };
                });
            },

            // REMOVE ITEM
            removeItem: (productId: string) => {
                set((state) => ({
                    items: state.items.filter((item) => item.productId !== productId),
                }));
            },

            // UPDATE QUANTITY
            updateQuantity: (productId: string, quantity: number) => {
                if (quantity <= 0) {
                    get().removeItem(productId);
                    return;
                }

                set((state) => ({
                    items: state.items.map((item) =>
                        item.productId === productId ? { ...item, quantity } : item
                    ),
                }));
            },

            // CLEAR CART
            clearCart: () => {
                set({ items: [] });
            },

            // GET SUBTOTAL
            getSubtotal: () => {
                return get().items.reduce((total, item) => {
                    if (!item.product) return total;
                    const price = item.product.discountPrice || item.product.price;
                    return total + price * item.quantity;
                }, 0);
            },

            // GET SHIPPING COST
            getShippingCost: () => {
                return get().items.length > 0 ? 5 : 0; // 5€ par défaut
            },

            // GET TAX AMOUNT (20% TVA)
            getTaxAmount: () => {
                return Math.round(get().getSubtotal() * 0.2 * 100) / 100;
            },

            // GET TOTAL
            getTotal: () => {
                return (
                    get().getSubtotal() +
                    get().getShippingCost() +
                    get().getTaxAmount()
                );
            },

            // GET ITEM COUNT
            getItemCount: () => {
                return get().items.reduce((count, item) => count + item.quantity, 0);
            },

            // GET ITEMS
            getItems: () => get().items,
        }),
        {
            name: `cart-storage`, // Le localStorage sera différent par user
        }
    )
);