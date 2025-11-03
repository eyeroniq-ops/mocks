import React, { useState, useCallback } from 'react';

interface ImageUploaderProps {
    onImageUpload: (file: File) => void;
    title: string;
    description: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, title, description }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onImageUpload(e.target.files[0]);
        }
    };

    const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onImageUpload(e.dataTransfer.files[0]);
        }
    }, [onImageUpload]);

    const inputId = `file-upload-${title.replace(/\s+/g, '-').toLowerCase()}`;

    return (
        <div
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`w-full p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all duration-300 ${isDragging ? 'border-[var(--accent-bright)] bg-[var(--accent-dark)]/10 scale-105' : 'border-[var(--accent-dark)]/50 hover:border-[var(--accent-bright)] hover:bg-[var(--accent-dark)]/5'}`}
        >
            <input
                type="file"
                id={inputId}
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
            />
            <label htmlFor={inputId} className="flex flex-col items-center justify-center cursor-pointer">
                 <h3 className="text-lg font-semibold text-[var(--text-main)] mb-2">{title}</h3>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--text-main)] opacity-60 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-[var(--text-main)] opacity-80 text-sm">
                    <span className="font-semibold text-[var(--accent-bright)]">Haz clic para subir</span> o arrastra y suelta
                </p>
                <p className="text-xs text-[var(--text-main)] opacity-60 mt-1">{description}</p>
            </label>
        </div>
    );
};

export default ImageUploader;