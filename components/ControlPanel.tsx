import React from 'react';

interface ControlPanelProps {
    colorPalette: string[];
    editableAreas: string[];
    colorAssignments: Record<string, string>;
    onAssignmentChange: (newAssignments: Record<string, string>) => void;
    onGenerate: () => void;
    onReset: () => void;
    mockupUrl: string;
    logoUrl: string;
    isGenerating: boolean;
    additionalInstructions: string;
    onInstructionsChange: (text: string) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
    colorPalette,
    editableAreas,
    colorAssignments,
    onAssignmentChange,
    onGenerate,
    onReset,
    mockupUrl,
    logoUrl,
    isGenerating,
    additionalInstructions,
    onInstructionsChange
}) => {

    const handleColorChange = (area: string, color: string) => {
        onAssignmentChange({
            ...colorAssignments,
            [area]: color,
        });
    };

    return (
        <div className="w-full max-w-4xl bg-black/20 backdrop-blur-sm border border-[var(--accent-dark)]/50 p-6 rounded-xl shadow-2xl flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Previews */}
                <div className="md:col-span-1 flex flex-col gap-4">
                    <h3 className="text-lg font-semibold text-[var(--text-main)] border-b border-[var(--accent-dark)]/50 pb-2">Tus Imágenes</h3>
                    <div className="relative group">
                        <img src={mockupUrl} alt="Vista Previa de Maqueta" className="rounded-lg w-full object-contain"/>
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                            <span className="text-white font-bold">Maqueta</span>
                        </div>
                    </div>
                     <div className="relative group">
                        <img src={logoUrl} alt="Vista Previa de Logo" className="rounded-lg w-full object-contain bg-black/20 p-2"/>
                         <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                            <span className="text-white font-bold">Logo</span>
                        </div>
                    </div>
                </div>

                {/* Customization */}
                <div className="md:col-span-2 flex flex-col gap-6">
                    <div>
                        <h3 className="text-lg font-semibold text-[var(--text-main)] border-b border-[var(--accent-dark)]/50 pb-2 mb-3">1. Paleta de Colores del Logo</h3>
                        <div className="flex flex-wrap gap-3">
                            {colorPalette.length > 0 ? colorPalette.map(color => (
                                <div key={color} className="flex items-center gap-2 bg-[var(--bg-main)] rounded-full pr-3">
                                    <div className="w-8 h-8 rounded-full border-2 border-[var(--accent-dark)]/50" style={{ backgroundColor: color }} />
                                    <span className="text-sm font-mono text-[var(--text-main)] opacity-80">{color.toUpperCase()}</span>
                                </div>
                            )) : <p className="text-[var(--text-main)] opacity-60 text-sm">No se pudo extraer la paleta.</p>}
                        </div>
                    </div>
                    <div>
                         <h3 className="text-lg font-semibold text-[var(--text-main)] border-b border-[var(--accent-dark)]/50 pb-2 mb-3">2. Aplica Colores a la Maqueta</h3>
                         <div className="space-y-4">
                            {editableAreas.length > 0 ? editableAreas.map(area => (
                                <div key={area} className="grid grid-cols-3 items-center">
                                    <label htmlFor={`select-${area}`} className="capitalize text-[var(--text-main)] col-span-1">{area}</label>
                                    <select 
                                        id={`select-${area}`}
                                        value={colorAssignments[area]} 
                                        onChange={(e) => handleColorChange(area, e.target.value)}
                                        className="col-span-2 w-full p-2 bg-[var(--bg-main)] border border-[var(--accent-dark)]/80 rounded-lg focus:ring-2 focus:ring-[var(--accent-bright)] focus:border-[var(--accent-bright)] transition text-[var(--text-main)]"
                                    >
                                        <option value="default">No Cambiar</option>
                                        {colorPalette.map(color => (
                                            <option key={color} value={color}>{color.toUpperCase()}</option>
                                        ))}
                                    </select>
                                </div>
                            )) : <p className="text-[var(--text-main)] opacity-60 text-sm">No se pudieron identificar áreas personalizables.</p>}
                         </div>
                    </div>
                     <div>
                        <h3 className="text-lg font-semibold text-[var(--text-main)] border-b border-[var(--accent-dark)]/50 pb-2 mb-3">3. Detalles Opcionales</h3>
                        <textarea
                            value={additionalInstructions}
                            onChange={(e) => onInstructionsChange(e.target.value)}
                            placeholder="Ej: 'Coloca el logo en la manga izquierda', 'Haz que el fondo sea un paisaje urbano nocturno'"
                            className="w-full p-2 bg-[var(--bg-main)] border border-[var(--accent-dark)]/80 rounded-lg focus:ring-2 focus:ring-[var(--accent-bright)] focus:border-[var(--accent-bright)] transition text-[var(--text-main)] h-24 resize-y"
                            aria-label="Detalles opcionales para la generación de maquetas"
                        />
                    </div>
                </div>
            </div>
            
            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-[var(--accent-dark)]/50">
                <button
                    onClick={onReset}
                    className="w-full sm:w-auto bg-black/30 text-[var(--text-main)] font-bold py-3 px-6 rounded-lg hover:bg-black/50 disabled:bg-black/10 transition-colors"
                >
                    Empezar de Nuevo
                </button>
                 <button
                    onClick={onGenerate}
                    disabled={isGenerating}
                    className="flex-grow bg-[var(--accent-dark)] text-[var(--text-main)] font-bold py-3 px-6 rounded-lg hover:bg-[var(--accent-bright)] disabled:bg-[var(--accent-dark)]/50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center transform hover:scale-105 disabled:scale-100"
                >
                    ✨ Generar Maqueta
                </button>
            </div>
        </div>
    );
};

export default ControlPanel;