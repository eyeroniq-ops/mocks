import React from 'react';

interface ImageDisplayProps {
    originalImageUrl: string | null;
    generatedImageUrl: string | null;
}

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const ImageDisplay: React.FC<ImageDisplayProps> = ({ originalImageUrl, generatedImageUrl }) => {
    if (!originalImageUrl && !generatedImageUrl) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full mt-8">
            {originalImageUrl && (
                <div>
                    <h3 className="text-lg font-semibold text-center mb-4 text-[var(--text-main)]">Maqueta Original</h3>
                    <div className="bg-black/20 rounded-lg overflow-hidden shadow-lg">
                        <img src={originalImageUrl} alt="Maqueta Original" className="w-full h-auto object-contain max-h-[60vh]" />
                    </div>
                </div>
            )}
            
            {originalImageUrl && (
                 <div>
                    <h3 className="text-lg font-semibold text-center mb-4 text-[var(--text-main)]">Resultado Generado</h3>
                    <div className="bg-black/20 rounded-lg overflow-hidden shadow-lg h-full min-h-[300px] flex items-center justify-center relative">
                        {generatedImageUrl ? (
                            <>
                                <img src={generatedImageUrl} alt="Maqueta Generada" className="w-full h-auto object-contain max-h-[60vh]" />
                                <a
                                    href={generatedImageUrl}
                                    download="generated-mockup.png"
                                    className="absolute bottom-4 right-4 bg-[var(--accent-dark)] hover:bg-[var(--accent-bright)] text-[var(--text-main)] font-bold py-2 px-4 rounded-full transition-all transform hover:scale-105 shadow-lg flex items-center"
                                    aria-label="Descargar maqueta generada"
                                >
                                    <DownloadIcon />
                                    Descargar
                                </a>
                            </>
                        ) : (
                            <div className="text-[var(--text-main)] opacity-50 p-4 text-center">Tu maqueta generada aparecerá aquí.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageDisplay;