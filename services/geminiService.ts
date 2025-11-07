
import { GoogleGenAI, GenerateContentResponse, Chat, Modality, Type, VideosOperationResponse, VideoGenerationReferenceImage, VideoGenerationReferenceType, GroundingChunk } from "@google/genai";

const getApiKey = () => {
    // In a real application, you would use a more secure way to handle API keys.
    // For this environment, we assume process.env.API_KEY is available.
    return process.env.API_KEY;
};

// IMPORTANT: Do not create the GoogleGenAI instance at the top level
// when using the VEO API key selection dialog.
// Create it just before the API call to ensure it uses the latest key.

// --- TEXT AND CHAT ---
export const getChat = (systemInstruction: string): Chat => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction,
        },
    });
};

export const generateCopy = async (brandKit: string, prompt: string, useSearch: boolean, useThinking: boolean): Promise<{ text: string, groundingChunks: GroundingChunk[] | undefined }> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const model = useThinking ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
    const systemPrompt = `You are a Senior Copywriter specialized in fashion and cosmetics. Your tone is dictated by the Brand Kit. Generate persuasive and engaging text based on the user's request.\n\nBRAND KIT:\n${brandKit}`;
    
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            systemInstruction: systemPrompt,
            ...(useThinking && { thinkingConfig: { thinkingBudget: 32768 } }),
            ...(useSearch && { tools: [{ googleSearch: {} }] }),
        },
    });

    return {
        text: response.text,
        groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks
    };
};

export const textToSpeech = async (text: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say this naturally: ${text}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
    }
    throw new Error("No audio data returned from API.");
};


// --- IMAGE ---
export const analyzeImage = async (base64Image: string, mimeType: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: 'Analyze this image from a fashion and marketing perspective. Describe the product, style, mood, and target audience. Provide suggestions for improvement.' },
                { inlineData: { mimeType, data: base64Image } },
            ],
        },
    });
    return response.text;
};

export const editImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                { inlineData: { mimeType, data: base64Image } },
                { text: `You are a professional Art Director. Edit this image based on the following instruction: "${prompt}"` },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
    }
    throw new Error("No image data returned from API.");
};

export const generateScene = async (prompt: string, aspectRatio: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `Create a photorealistic, high-fashion marketing image. Prompt: ${prompt}`,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
        },
    });

    const image = response.generatedImages?.[0]?.image?.imageBytes;
    if (image) {
        return image;
    }
    throw new Error("No image data returned from API.");
};


// --- VIDEO ---
export const generateVideo = async (prompt: string, aspectRatio: "16:9" | "9:16", image?: { base64: string; mimeType: string }): Promise<VideosOperationResponse> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    
    let imagePayload;
    if (image) {
        imagePayload = {
            imageBytes: image.base64,
            mimeType: image.mimeType,
        };
    }
    
    const operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        ...(imagePayload && { image: imagePayload }),
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio,
        }
    });
    return operation;
};

export const pollVideoOperation = async (operation: VideosOperationResponse): Promise<VideosOperationResponse> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    return await ai.operations.getVideosOperation({ operation });
};

export const fetchVideoBlob = async (uri: string): Promise<Blob> => {
    const response = await fetch(`${uri}&key=${getApiKey()}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch video: ${response.statusText}`);
    }
    return response.blob();
};