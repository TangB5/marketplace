'use client';

import Image from 'next/image';
import { X, Upload, Star } from 'lucide-react';
import { UploadedImage } from '@/hooks/useImageUpload';

interface ImageUploadProps {
    images: UploadedImage[];
    error: string | null;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemove: (id: string) => void;
    onSetPrimary: (id: string) => void;
}

export const ImageUpload = ({
                                images,
                                error,
                                onDrop,
                                onFileChange,
                                onRemove,
                                onSetPrimary,
                            }: ImageUploadProps) => {
    return (
        <div className="space-y-4">
            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                    💡 Vous pouvez ajouter jusqu'à 10 images. Glissez-déposez ou cliquez pour sélectionner.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {/* Upload Area */}
            <div
                onDrop={onDrop}
                onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer"
            >
                <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={onFileChange}
                    className="hidden"
                    id="image-input"
                />

                <label htmlFor="image-input" className="cursor-pointer flex flex-col items-center">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-gray-600 font-semibold">
            Glissez vos images ici
          </span>
                    <span className="text-gray-500 text-sm">
            ou cliquez pour parcourir
          </span>
                </label>
            </div>

            {/* Images Grid */}
            {images.length > 0 && (
                <div className="space-y-2">
                    <h3 className="font-semibold text-gray-700">
                        Images ({images.length}/10)
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {images.map((image) => (
                            <div
                                key={image.id}
                                className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-50"
                            >
                                {/* Image */}
                                <div className="relative w-full h-32">
                                    <Image
                                        src={image.preview}
                                        alt="Product"
                                        fill
                                        className="object-cover"
                                        sizes="150px"
                                    />
                                </div>

                                {/* Badge Primary */}
                                {image.isPrimary && (
                                    <div className="absolute top-1 left-1 bg-blue-600 text-white px-2 py-1 rounded text-xs font-bold">
                                        Principale
                                    </div>
                                )}

                                {/* Buttons */}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    {!image.isPrimary && (
                                        <button
                                            onClick={() => onSetPrimary(image.id)}
                                            className="bg-white text-gray-700 p-2 rounded hover:bg-gray-100 transition-colors"
                                            title="Définir comme principale"
                                        >
                                            <Star size={18} />
                                        </button>
                                    )}

                                    <button
                                        onClick={() => onRemove(image.id)}
                                        className="bg-red-600 text-white p-2 rounded hover:bg-red-700 transition-colors"
                                        title="Supprimer"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                {/* File Name */}
                                <div className="p-2 bg-gray-100 text-xs text-gray-600 truncate">
                                    {image.file.name}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {images.length === 0 && !error && (
                <div className="text-center py-6 text-gray-500">
                    <p className="text-sm">Aucune image pour le moment</p>
                </div>
            )}
        </div>
    );
};