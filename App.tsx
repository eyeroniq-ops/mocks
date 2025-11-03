import React, { useState, useEffect, useMemo } from 'react';
import { extractColorPalette, identifyEditableAreas, generateMockup } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import ImageUploader from './components/ImageUploader';
import ImageDisplay from './components/ImageDisplay';
import Loader from './components/Loader';
import ControlPanel from './components/ControlPanel';

type AppStage = 'UPLOAD' | 'ANALYZING' | 'CUSTOMIZE' | 'GENERATING' | 'RESULT';

const App: React.FC = () => {
    // State for files and their data URLs
    const [mockupImage, setMockupImage] = useState<File | null>(null);
    const [logoImage, setLogoImage] = useState<File | null>(null);
    const [mockupImageUrl, setMockupImageUrl] = useState<string | null>(null);
    const [logoImageUrl, setLogoImageUrl] = useState<string | null>(null);
    const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

    // State for AI-generated data
    const [colorPalette, setColorPalette] = useState<string[]>([]);
    const [editableAreas, setEditableAreas] = useState<string[]>([]);
    const [colorAssignments, setColorAssignments] = useState<Record<string, string>>({});
    const [additionalInstructions, setAdditionalInstructions] = useState<string>('');


    // State for UI and workflow management
    const [appStage, setAppStage] = useState<AppStage>('UPLOAD');
    const [error, setError] = useState<string | null>(null);

    // Analyze images once both are uploaded
    useEffect(() => {
        if (mockupImage && logoImage) {
            const analyzeImages = async () => {
                setAppStage('ANALYZING');
                setError(null);
                try {
                    const mockupBase64 = await fileToBase64(mockupImage);
                    const logoBase64 = await fileToBase64(logoImage);

                    const [palette, areas] = await Promise.all([
                        extractColorPalette(logoBase64, logoImage.type),
                        identifyEditableAreas(mockupBase64, mockupImage.type)
                    ]);

                    setColorPalette(palette);
                    setEditableAreas(areas);
                    // Initialize assignments
                    const initialAssignments: Record<string, string> = {};
                    areas.forEach(area => { initialAssignments[area] = 'default'; });
                    setColorAssignments(initialAssignments);

                    setAppStage('CUSTOMIZE');
                } catch (err) {
                    const errorMessage = err instanceof Error ? err.message : 'Ocurrió un error inesperado durante el análisis.';
                    setError(errorMessage);
                    setAppStage('UPLOAD'); // Revert to upload stage on error
                }
            };
            analyzeImages();
        }
    }, [mockupImage, logoImage]);
    
    const handleMockupUpload = (file: File) => {
        setMockupImage(file);
        setMockupImageUrl(URL.createObjectURL(file));
        resetGeneratedState();
    };

    const handleLogoUpload = (file: File) => {
        setLogoImage(file);
        setLogoImageUrl(URL.createObjectURL(file));
        resetGeneratedState();
    };

    const handleGenerateClick = async () => {
        if (!mockupImage || !logoImage) return;

        setAppStage('GENERATING');
        setError(null);

        try {
            // Construct the generation prompt as a JSON object
            const colorModifications = Object.entries(colorAssignments)
                .filter(([, color]) => color !== 'default')
                .map(([area, color]) => ({ target_area: area, hex_color: color }));

            const instructionsObject = {
                task: "Apply logo and colors to a mockup image.",
                input_images: {
                    mockup: "The first image provided.",
                    logo: "The second image provided."
                },
                instructions: {
                    logo_placement: "Place the logo in a natural and prominent position on the mockup. Ensure it looks realistic and adheres to the mockup's perspective and lighting.",
                    color_modifications: colorModifications,
                    ...(additionalInstructions && { additional_notes: additionalInstructions })
                }
            };
            
            const instructionsJsonString = JSON.stringify(instructionsObject, null, 2);

            const mockupBase64 = await fileToBase64(mockupImage);
            const logoBase64 = await fileToBase64(logoImage);

            const resultBase64 = await generateMockup(mockupBase64, mockupImage.type, logoBase64, logoImage.type, instructionsJsonString);
            setGeneratedImageUrl(`data:image/png;base64,${resultBase64}`);
            setAppStage('RESULT');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ocurrió un error inesperado al generar la maqueta.';
            setError(errorMessage);
            setAppStage('CUSTOMIZE'); // Revert to customization stage on error
        }
    };
    
    const resetState = () => {
        setMockupImage(null);
        setLogoImage(null);
        setMockupImageUrl(null);
        setLogoImageUrl(null);
        setAdditionalInstructions('');
        resetGeneratedState();
        setAppStage('UPLOAD');
    };

    const resetGeneratedState = () => {
        setGeneratedImageUrl(null);
        setColorPalette([]);
        setEditableAreas([]);
        setColorAssignments({});
        setError(null);
        setAdditionalInstructions('');
        if (mockupImage && logoImage) {
            setAppStage('CUSTOMIZE');
        } else {
            setAppStage('UPLOAD');
        }
    }

    const loaderMessage = useMemo(() => {
        if (appStage === 'ANALYZING') return "Analizando tus imágenes...";
        if (appStage === 'GENERATING') return "Generando tu maqueta...";
        return "Cargando...";
    }, [appStage]);

     const loaderSubtext = useMemo(() => {
        if (appStage === 'ANALYZING') return "Extrayendo colores e identificando áreas...";
        if (appStage === 'GENERATING') return "Aplicando tu logo y esquema de colores...";
        return "Por favor, espera.";
    }, [appStage]);

    return (
        <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8">
            {(appStage === 'ANALYZING' || appStage === 'GENERATING') && <Loader message={loaderMessage} subtext={loaderSubtext} />}
            <div className="w-full max-w-6xl mx-auto flex-grow">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--accent-bright)]">
                        AI Mockups
                    </h1>
                    <p className="mt-2 text-lg text-[var(--text-main)] opacity-80 max-w-3xl mx-auto">
                       Sube una maqueta y un logo. Extraeremos los colores y te permitiremos aplicarlos al instante.
                    </p>
                </header>
                
                <main className="flex flex-col items-center">
                    {(appStage === 'UPLOAD' || appStage === 'ANALYZING') && (
                         <>
                            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 bg-black/20 backdrop-blur-sm border border-[var(--accent-dark)]/50 p-6 rounded-xl shadow-2xl">
                                <ImageUploader onImageUpload={handleMockupUpload} title="1. Sube tu Maqueta" description="PNG, JPG, WEBP"/>
                                <ImageUploader onImageUpload={handleLogoUpload} title="2. Sube tu Logo" description="Ej: el logo de tu marca"/>
                            </div>

                            {(mockupImageUrl || logoImageUrl) && (
                                <div className="w-full max-w-4xl mt-6 p-6 bg-black/20 backdrop-blur-sm border border-[var(--accent-dark)]/50 rounded-xl">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div>
                                            <h4 className="text-center text-[var(--text-main)] opacity-80 mb-2 font-semibold">Vista Previa de Maqueta</h4>
                                            {mockupImageUrl ? (
                                                <img src={mockupImageUrl} alt="Vista Previa de Maqueta" className="rounded-lg w-full h-auto object-contain max-h-48 bg-black/20 p-1" />
                                            ) : (
                                                <div className="h-48 rounded-lg bg-black/20 flex items-center justify-center text-[var(--text-main)] opacity-50">
                                                    Esperando Maqueta...
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-center text-[var(--text-main)] opacity-80 mb-2 font-semibold">Vista Previa de Logo</h4>
                                            {logoImageUrl ? (
                                                <img src={logoImageUrl} alt="Vista Previa de Logo" className="rounded-lg w-full h-auto object-contain max-h-48 bg-black/20 p-1" />
                                            ) : (
                                                <div className="h-48 rounded-lg bg-black/20 flex items-center justify-center text-[var(--text-main)] opacity-50">
                                                    Esperando Logo...
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                         </>
                    )}

                    {(appStage === 'CUSTOMIZE' || appStage === 'GENERATING' || appStage === 'RESULT') && (
                        <ControlPanel
                            colorPalette={colorPalette}
                            editableAreas={editableAreas}
                            colorAssignments={colorAssignments}
                            onAssignmentChange={setColorAssignments}
                            onGenerate={handleGenerateClick}
                            onReset={resetState}
                            mockupUrl={mockupImageUrl!}
                            logoUrl={logoImageUrl!}
                            isGenerating={appStage === 'GENERATING'}
                            additionalInstructions={additionalInstructions}
                            onInstructionsChange={setAdditionalInstructions}
                        />
                    )}

                    {error && (
                        <div className="mt-6 bg-[var(--accent-dark)]/20 border border-[var(--accent-dark)] text-[var(--text-main)] px-4 py-3 rounded-lg relative w-full max-w-4xl" role="alert">
                            <strong className="font-bold">Error: </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}
                    
                    {(appStage === 'RESULT') && (
                        <ImageDisplay originalImageUrl={mockupImageUrl} generatedImageUrl={generatedImageUrl} />
                    )}
                </main>
            </div>
            <footer className="text-center p-4 text-[var(--text-main)] opacity-60">
                © 2025 eyeroniq ®
            </footer>
        </div>
    );
};

export default App;