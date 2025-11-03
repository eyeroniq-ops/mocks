import { GoogleGenAI, Modality, Type } from "@google/genai";

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable is not set. The app will not function correctly.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// Extracts a color palette from the provided logo image.
export const extractColorPalette = async (base64ImageData: string, mimeType: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [{
                    inlineData: { data: base64ImageData, mimeType }
                }, {
                    text: 'Extract the 5 most prominent colors from this logo. Return them as an array of hex codes.'
                }]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        return Array.isArray(jsonResponse) ? jsonResponse : [];
    } catch (error) {
        console.error("Error extracting color palette:", error);
        throw new Error("No se pudo analizar los colores del logo.");
    }
};

// Identifies editable areas within the mockup image.
export const identifyEditableAreas = async (base64ImageData: string, mimeType: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [{
                    inlineData: { data: base64ImageData, mimeType }
                }, {
                    text: 'List the main customizable areas in this mockup image where a user might want to apply a color (e.g., "background", "t-shirt", "mug"). Return a simple array of strings.'
                }]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        return Array.isArray(jsonResponse) ? jsonResponse : [];
    } catch (error) {
        console.error("Error identifying editable areas:", error);
        throw new Error("No se pudo analizar la imagen de la maqueta.");
    }
};

// Generates the final mockup by applying the logo and color choices.
export const generateMockup = async (
    mockupBase64: string,
    mockupMimeType: string,
    logoBase64: string,
    logoMimeType: string,
    instructionsJson: string // Expects a stringified JSON object
): Promise<string> => {
    try {
        const fullPrompt = `You are a mockup generation expert. You will receive two images and a JSON object detailing the required modifications.
The first image is the mockup template.
The second image is the logo to be placed on the mockup.
Follow the instructions within the JSON object precisely to generate the final image.

JSON Instructions:
${instructionsJson}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { inlineData: { data: mockupBase64, mimeType: mockupMimeType } },
                    { inlineData: { data: logoBase64, mimeType: logoMimeType } },
                    { text: fullPrompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        if (response.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
            return response.candidates[0].content.parts[0].inlineData.data;
        }

        throw new Error("No se encontraron datos de imagen en la respuesta de la API para la generación de maquetas.");
    } catch (error) {
        console.error("Error generating mockup:", error);
        if (error instanceof Error && error.message.includes('API key not valid')) {
            throw new Error("Error de autenticación: Por favor, verifica tu clave de API.");
        }
        throw new Error("Ocurrió un error desconocido mientras se generaba la maqueta.");
    }
};