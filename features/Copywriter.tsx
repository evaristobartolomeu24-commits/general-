
import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import ResultDisplay from '../components/ResultDisplay';
import * as geminiService from '../services/geminiService';
import * as historyService from '../services/historyService';
import { GroundingChunk } from '@google/genai';
import { AppFeature, HistoryItem } from '../types';

interface CopywriterProps {
    reusedInputs: any | null;
    onReuseConsumed: () => void;
}

const Copywriter: React.FC<CopywriterProps> = ({ reusedInputs, onReuseConsumed }) => {
    const [brandKit, setBrandKit] = useState('');
    const [prompt, setPrompt] = useState('');
    const [useSearch, setUseSearch] = useState(false);
    const [useThinking, setUseThinking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isReading, setIsReading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<{ text: string, groundingChunks: GroundingChunk[] | undefined } | null>(null);
    
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    let audioSource: AudioBufferSourceNode | null = null;

     useEffect(() => {
        if (reusedInputs) {
            setPrompt(reusedInputs.prompt || '');
            setBrandKit(reusedInputs.brandKit || '');
            onReuseConsumed();
        }
    }, [reusedInputs, onReuseConsumed]);

    const handleGenerate = async () => {
        if (!prompt) {
            setError('Please provide a prompt.');
            return;
        }
        setError(null);
        setResult(null);
        setIsLoading(true);

        try {
            const generatedCopy = await geminiService.generateCopy(brandKit, prompt, useSearch, useThinking);
            setResult(generatedCopy);

            // Save to history
            const historyItem: HistoryItem = {
                id: Date.now().toString(),
                type: AppFeature.Copywriter,
                timestamp: Date.now(),
                inputs: { prompt, brandKit },
                output: { text: generatedCopy.text },
            };
            historyService.addHistoryItem(historyItem);

        } catch (err) {
            setError('Failed to generate copy. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReadAloud = async () => {
        if (!result || !result.text || isReading) return;
        
        setIsReading(true);
        setError(null);
        try {
            const base64Audio = await geminiService.textToSpeech(result.text);
            const binaryString = window.atob(base64Audio);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            const audioBuffer = await audioContext.decodeAudioData(bytes.buffer);
            audioSource = audioContext.createBufferSource();
            audioSource.buffer = audioBuffer;
            audioSource.connect(audioContext.destination);
            audioSource.onended = () => setIsReading(false);
            audioSource.start(0);

        } catch (err) {
            setError("Failed to generate audio.");
            setIsReading(false);
            console.error(err);
        }
    };


    return (
        <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4">AI Copywriter</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="brand-kit" className="block text-sm font-medium text-gray-300 mb-1">
                            Brand Kit (Tone of Voice, Keywords)
                        </label>
                        <textarea
                            id="brand-kit"
                            value={brandKit}
                            onChange={(e) => setBrandKit(e.target.value)}
                            placeholder="e.g., 'Playful and witty', 'Luxury and exclusive', 'Keywords: vegan, cruelty-free'"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            rows={3}
                        />
                    </div>
                    <div>
                        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">
                            Your Request
                        </label>
                        <textarea
                            id="prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., 'Write 3 Instagram captions for a new lipstick launch', 'Generate a product description for a silk dress'"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            rows={4}
                            required
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                        <div className="flex items-center">
                            <input id="use-search" type="checkbox" checked={useSearch} onChange={(e) => setUseSearch(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                            <label htmlFor="use-search" className="ml-2 block text-sm text-gray-300">Use Google Search for up-to-date info</label>
                        </div>
                        <div className="flex items-center">
                            <input id="use-thinking" type="checkbox" checked={useThinking} onChange={(e) => setUseThinking(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                            <label htmlFor="use-thinking" className="ml-2 block text-sm text-gray-300">Enable Thinking Mode for complex tasks</label>
                        </div>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt}
                        className="w-full flex justify-center items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <LoadingSpinner /> : <><ion-icon name="document-text-outline" class="mr-2 text-xl"></ion-icon>Generate Copy</>}
                    </button>

                    {error && <p className="text-red-400 text-center">{error}</p>}
                </div>
            </div>

            {result && (
                <div className="relative">
                    <ResultDisplay
                        title="Generated Copy"
                        text={result.text}
                        groundingChunks={result.groundingChunks}
                    />
                    <button
                        onClick={handleReadAloud}
                        disabled={isReading}
                        className="absolute top-6 right-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white p-2 rounded-full transition-colors"
                        aria-label="Read aloud"
                    >
                        {isReading ? <LoadingSpinner/> : <ion-icon name="volume-high-outline" class="text-xl"></ion-icon>}
                    </button>
                </div>
            )}
        </div>
    );
};

export default Copywriter;
