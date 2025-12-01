import axios, { AxiosInstance, AxiosError } from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Instance axios configurée
 */
const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

/**
 * Intercepteur de requête
 * Ajoute le token JWT à chaque requête
 */
apiClient.interceptors.request.use(
    (config) => {
        const token = Cookies.get('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Intercepteur de réponse
 * Gère les erreurs d'authentification
 */
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        // Si 401 Unauthorized, redirige vers login
        if (error.response?.status === 401) {
            Cookies.remove('token');
            window.location.href = '/connexion';
        }

        return Promise.reject(error);
    }
);

export default apiClient;