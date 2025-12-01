/**
 * Formate un nombre en FCFA (XAF)
 * @param price - Le prix à formater
 * @returns Le prix formaté (ex: "12 500 FCFA")
 */
export const formatPrice = (price: number): string => {
    // On utilise fr-FR puis on ajoute "FCFA"
    const formatted = new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);

    return `${formatted} FCFA`;
};

/**
 * Formate une date de manière lisible
 * @param date - La date à formater
 * @returns La date formatée
 */
export const formatDate = (date: string | Date): string => {
    const d = new Date(date);
    return new Intl.DateTimeFormat('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(d);
};

/**
 * Formate un nombre avec séparateurs de milliers
 * @param num - Le nombre à formater
 * @returns Le nombre formaté
 */
export const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('fr-FR').format(num);
};

/**
 * Tronque une chaîne à une longueur donnée
 * @param str - La chaîne à tronquer
 * @param maxLength - La longueur maximale
 * @returns La chaîne tronquée avec "..."
 */
export const truncateText = (str: string, maxLength: number = 50): string => {
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
};

/**
 * Crée un slug à partir d'une chaîne
 * @param str - La chaîne à convertir
 * @returns Le slug
 */
export const createSlug = (str: string): string => {
    return str
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
};
