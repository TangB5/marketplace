import axios, { AxiosInstance, AxiosError } from "axios";

// ============================
//  CONFIG GENERALE SECURISEE
// ============================

// URL API protégée
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

// Token JWT stocké en mémoire → anti-XSS
let accessToken: string | null = null;

/** Définit le token JWT en mémoire (pas dans un cookie) */
export const setAccessToken = (token: string | null) => {
    accessToken = token;
};

declare module "axios" {
    export interface InternalAxiosRequestConfig {
        _retry?: boolean;
    }
}

// ============================
//  CLIENT AXIOS SECURISE
// ============================

const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,

    // NECESSAIRE POUR UTILISER LES COOKIES HTTPONLY
    withCredentials: true,

    headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest", // anti-CSRF
    },
    validateStatus: (status) => status >= 200 && status < 500,
});


// ============================
//  INTERCEPTEUR DE REQUETE
// ============================

apiClient.interceptors.request.use(
    (config) => {
        // Ajout du JWT **uniquement si existe en mémoire**
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        // En-tête anti-CSRF (serveur doit vérifier)
        const csrfToken = document.cookie
            .split("; ")
            .find((row) => row.startsWith("csrf="))
            ?.split("=")[1];

        if (csrfToken) {
            config.headers["X-CSRF-Token"] = csrfToken;
        }

        // Nettoyage anti-SSRF
        if (config.url && config.url.startsWith("http")) {
            throw new Error("Absolute URLs not allowed (SSRF protection)");
        }

        return config;
    },
    (error) => Promise.reject(error)
);


// ============================
//  INTERCEPTEUR DE REPONSE
// ============================

apiClient.interceptors.response.use(
    async (response) => {
        // Si 401 → token expiré → essayer refresh token via cookie httpOnly
        if (response.status === 401 && !response.config._retry) {
            response.config._retry = true;

            try {
                const refresh = await axios.get(`${API_BASE_URL}/auth/refresh`, {
                    withCredentials: true,
                });

                if (refresh.data?.accessToken) {
                    setAccessToken(refresh.data.accessToken);

                    // rejouer requête initiale
                    response.config.headers.Authorization = `Bearer ${refresh.data.accessToken}`;
                    return apiClient(response.config);
                }
            } catch {
                // Si refresh échoue → logout sécurisé
                setAccessToken(null);
                window.location.href = "/connexion";
            }
        }

        return response;
    },

    (error: AxiosError) => {
        // Log sécurisé sans fuite d'information (OWASP A09)
        console.warn("API Error:", {
            status: error.response?.status,
            url: error.config?.url,
        });

        return Promise.reject(error);
    }
);

export default apiClient;
