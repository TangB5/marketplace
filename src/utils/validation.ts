/**
 * Utilitaires de validation et de sécurité
 * Basés sur OWASP Top 10
 */

/**
 * Valide et nettoie une chaîne de recherche
 * Protection contre : Injection, XSS
 */
export const validateSearchQuery = (query: string): string | null => {
    if (!query || typeof query !== 'string') {
        return null;
    }

    // Limite la longueur (protection DoS)
    if (query.length > 200) {
        return null;
    }

    // Trim et supprime les espaces multiples
    const cleaned = query.trim().replace(/\s+/g, ' ');

    // Minimum 2 caractères
    if (cleaned.length < 2) {
        return null;
    }

    // Autorise uniquement alphanumériques, espaces, tirets, points
    if (!/^[a-zA-Z0-9\s\-é.\u00C0-\u024F]+$/.test(cleaned)) {
        return null;
    }

    return cleaned;
};

/**
 * Échappe les caractères spéciaux pour HTML
 * Protection contre : XSS
 */
export const escapeHtml = (text: string): string => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};

/**
 * Valide une URL
 * Protection contre : Open Redirect, SSRF
 */
export const isValidUrl = (url: string): boolean => {
    try {
        const parsed = new URL(url);
        // Autorise uniquement http et https
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
};

/**
 * Valide une adresse email
 * Protection contre : Injection
 */
export const isValidEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email) && email.length <= 254;
};

/**
 * Valide un mot de passe fort
 * Protection contre : Weak Authentication
 */
export const isStrongPassword = (password: string): {
    isStrong: boolean;
    errors: string[];
} => {
    const errors: string[] = [];

    if (password.length < 8) {
        errors.push('Au moins 8 caractères');
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('Au moins une majuscule');
    }

    if (!/[a-z]/.test(password)) {
        errors.push('Au moins une minuscule');
    }

    if (!/[0-9]/.test(password)) {
        errors.push('Au moins un chiffre');
    }

    if (!/[!@#$%^&*]/.test(password)) {
        errors.push('Au moins un caractère spécial (!@#$%^&*)');
    }

    return {
        isStrong: errors.length === 0,
        errors,
    };
};

/**
 * Nettoie les données d'entrée utilisateur
 * Protection contre : Injection, XSS
 */
export const sanitizeInput = (input: string): string => {
    return input
        .trim()
        .replace(/[<>]/g, '') // Supprime les balises HTML
        .replace(/javascript:/gi, '') // Supprime javascript:
        .replace(/on\w+\s*=/gi, ''); // Supprime event handlers
};

/**
 * Valide les données de l'adresse
 */
export const isValidAddress = (address: {
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
}): boolean => {
    if (!address.street || !address.city || !address.postalCode || !address.country) {
        return false;
    }

    // Vérifie les longueurs
    if (address.street.length > 100 || address.city.length > 50) {
        return false;
    }

    // Code postal : 5 chiffres
    if (!/^\d{5}$/.test(address.postalCode)) {
        return false;
    }

    return true;
};

/**
 * Valide un numéro de téléphone
 */
export const isValidPhoneNumber = (phone: string): boolean => {
    // Format simplifié pour la France et internationnal
    const regex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
    return regex.test(phone.replace(/\s/g, ''));
};

/**
 * Valide un SKU de produit
 */
export const isValidSKU = (sku: string): boolean => {
    // Alphanumériques et tirets, 3-50 caractères
    return /^[A-Z0-9\-]{3,50}$/.test(sku);
};

/**
 * Valide un prix
 */
export const isValidPrice = (price: number): boolean => {
    return Number.isFinite(price) && price > 0 && price < 1000000;
};

/**
 * Valide une quantité
 */
export const isValidQuantity = (quantity: number): boolean => {
    return Number.isInteger(quantity) && quantity > 0 && quantity < 10000;
};

/**
 * Rate limiter côté client (protection supplémentaire)
 * Protection contre : DoS
 */
export class ClientRateLimiter {
    private attempts: Map<string, number[]> = new Map();
    private limit: number;
    private windowMs: number;

    constructor(limit: number = 5, windowMs: number = 60000) {
        this.limit = limit;
        this.windowMs = windowMs;
    }

    isAllowed(key: string): boolean {
        const now = Date.now();
        const attempts = this.attempts.get(key) || [];

        // Nettoie les anciennes tentatives
        const recentAttempts = attempts.filter((time) => now - time < this.windowMs);

        if (recentAttempts.length >= this.limit) {
            return false;
        }

        recentAttempts.push(now);
        this.attempts.set(key, recentAttempts);

        return true;
    }

    reset(key: string): void {
        this.attempts.delete(key);
    }
}

/**
 * Crée un nonce CSRF (pour les formulaires)
 * Protection contre : CSRF
 */
export const generateNonce = (): string => {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
};