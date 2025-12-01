import { useState, useCallback } from 'react';

export interface UploadedImage {
    id: string;
    url: string;
    file: File;
    isPrimary: boolean;
    preview: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const useImageUpload = () => {
    const [images, setImages] = useState<UploadedImage[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Valide un fichier image
     */
    const validateFile = useCallback((file: File): string | null => {
        if (!ALLOWED_TYPES.includes(file.type)) {
            return 'Format non supporté. Utilisez JPG, PNG ou WebP.';
        }

        if (file.size > MAX_FILE_SIZE) {
            return 'L\'image est trop volumineuse. Maximum 5MB.';
        }

        return null;
    }, []);

    /**
     * Ajoute une image
     */
    const addImage = useCallback(
        (file: File) => {
            const validationError = validateFile(file);
            if (validationError) {
                setError(validationError);
                return false;
            }

            const reader = new FileReader();

            reader.onload = (e) => {
                const preview = e.target?.result as string;
                const newImage: UploadedImage = {
                    id: `img-${Date.now()}`,
                    url: preview,
                    file,
                    isPrimary: images.length === 0, // La première est primary
                    preview,
                };

                setImages((prev) => [...prev, newImage]);
                setError(null);
            };

            reader.onerror = () => {
                setError('Erreur lors de la lecture du fichier');
            };

            reader.readAsDataURL(file);
            return true;
        },
        [images.length, validateFile]
    );

    /**
     * Supprime une image
     */
    const removeImage = useCallback((id: string) => {
        setImages((prev) => {
            const filtered = prev.filter((img) => img.id !== id);

            // Si on a supprimé l'image primary, la première devient primary
            if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
                filtered[0].isPrimary = true;
            }

            return filtered;
        });
    }, []);

    /**
     * Définit une image comme primary
     */
    const setPrimaryImage = useCallback((id: string) => {
        setImages((prev) =>
            prev.map((img) => ({
                ...img,
                isPrimary: img.id === id,
            }))
        );
    }, []);

    /**
     * Gère le drop d'images
     */
    const handleDrop = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();

            const files = Array.from(e.dataTransfer.files);
            files.forEach((file) => addImage(file));
        },
        [addImage]
    );

    /**
     * Gère le changement d'input file
     */
    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(e.target.files || []);
            files.forEach((file) => addImage(file));

            // Reset input
            e.target.value = '';
        },
        [addImage]
    );

    /**
     * Récupère les données pour l'API
     */
    const getImagesData = useCallback(() => {
        return images.map((img) => ({
            url: img.preview, // En production, upload sur un serveur d'images
            alt: `Product image`,
            isPrimary: img.isPrimary,
        }));
    }, [images]);

    /**
     * Récupère les fichiers pour upload
     */
    const getImageFiles = useCallback(() => {
        return images.map((img) => img.file);
    }, [images]);

    return {
        images,
        isUploading,
        error,
        setError,
        addImage,
        removeImage,
        setPrimaryImage,
        handleDrop,
        handleFileChange,
        getImagesData,
        getImageFiles,
    };
};