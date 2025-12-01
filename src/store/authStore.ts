import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import apiClient from '@/lib/api/client';
import { User, AuthResponse } from '@/types';
import { useCartStore } from './cartStore';

interface AuthStore {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Actions
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
    registerSeller: (
        email: string,
        password: string,
        firstName: string,
        lastName: string,
        shopName: string
    ) => Promise<void>;
    logout: () => void;
    setUser: (user: User) => void;
    fetchMe: () => Promise<void>;
    hydrate: () => void;
}

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,

            // LOGIN
            login: async (email: string, password: string) => {
                set({ isLoading: true });
                try {
                    const response = await apiClient.post<AuthResponse>('/auth/login', {
                        email,
                        password,
                    });

                    const { data } = response.data;

                    if (data?.user && data?.token) {
                        // Sauvegarde le token dans les cookies
                        Cookies.set('token', data.token, {
                            expires: 7,
                            secure: process.env.NODE_ENV === 'production',
                            sameSite: 'strict',
                        });

                        set({
                            user: data.user,
                            token: data.token,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        // Met à jour l'userId du panier
                        useCartStore.setState({ userId: data.user.id });
                    }
                } catch (error: any) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            // REGISTER
            register: async (
                email: string,
                password: string,
                firstName: string,
                lastName: string
            ) => {
                set({ isLoading: true });
                try {
                    const response = await apiClient.post<AuthResponse>('/auth/register', {
                        email,
                        password,
                        firstName,
                        lastName,
                    });

                    const { data } = response.data;

                    if (data?.user && data?.token) {
                        Cookies.set('token', data.token, {
                            expires: 7,
                            secure: process.env.NODE_ENV === 'production',
                            sameSite: 'strict',
                        });

                        set({
                            user: data.user,
                            token: data.token,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        // Met à jour l'userId du panier
                        useCartStore.setState({ userId: data.user.id });
                    }
                } catch (error: any) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            // REGISTER SELLER
            registerSeller: async (
                email: string,
                password: string,
                firstName: string,
                lastName: string,
                shopName: string
            ) => {
                set({ isLoading: true });
                try {
                    const response = await apiClient.post<AuthResponse>('/auth/register-seller', {
                        email,
                        password,
                        firstName,
                        lastName,
                        shopName,
                    });

                    const { data } = response.data;

                    if (data?.user && data?.token) {
                        Cookies.set('token', data.token, {
                            expires: 7,
                            secure: process.env.NODE_ENV === 'production',
                            sameSite: 'strict',
                        });

                        set({
                            user: data.user,
                            token: data.token,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                        // Met à jour l'userId du panier
                        useCartStore.setState({ userId: data.user.id });
                    }
                } catch (error: any) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            // LOGOUT
            logout: () => {
                Cookies.remove('token');
                // Vide le panier
                useCartStore.setState({ items: [], userId: null });
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                });
            },

            // SET USER
            setUser: (user: User) => {
                set({ user });
            },

            // FETCH ME
            fetchMe: async () => {
                const token = Cookies.get('token');

                if (!token) {
                    set({
                        user: null,
                        token: null,
                        isAuthenticated: false,
                    });
                    return;
                }

                try {
                    const response = await apiClient.get<AuthResponse>('/auth/me');

                    if (response.data.data?.user) {
                        set({
                            user: response.data.data.user,
                            token,
                            isAuthenticated: true,
                        });
                        // Met à jour l'userId du panier
                        useCartStore.setState({ userId: response.data.data.user.id });
                    }
                } catch (error) {
                    Cookies.remove('token');
                    set({
                        user: null,
                        token: null,
                        isAuthenticated: false,
                    });
                }
            },

            // HYDRATE
            hydrate: () => {
                const token = Cookies.get('token');
                if (token) {
                    set({ token });
                    get().fetchMe();
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);