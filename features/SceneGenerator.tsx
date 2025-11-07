
import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import ResultDisplay from '../components/ResultDisplay';
import * as geminiService from '../services/geminiService';
import * as historyService from '../services/historyService';
import { AppFeature, HistoryItem } from '../types';

interface SceneGeneratorProps {
    reusedInputs: any | null;
    onReuseConsumed: () => void;
}

const SceneGenerator: React.FC<SceneGeneratorProps> = ({ reusedInputs, onReuseConsumed }) => {
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

     useEffect(() => {
        if (reusedInputs) {
            setPrompt(reusedInputs.prompt || '');
            setAspectRatio(reusedInputs.aspectRatio || '1:1');
            onReuseConsumed();
        }
    }, [reusedInputs, onReuseConsumed]);

    const handleGenerate = async () => {
        if (!prompt) {
            setError('Please provide a prompt to generate a scene.');
            return;
        }
        setError(null);
        setIsLoading(true);
        setResult(null);

        try {
            const generatedImageBase64 = await geminiService.generateScene(prompt, aspectRatio);
            const imageUrl = `data:image/jpeg;base64,${generatedImageBase64}`;
            setResult(imageUrl);

            // Save to history
             const historyItem: HistoryItem = {
                id: Date.now().toString(),
                type: AppFeature.SceneGenerator,
                timestamp: Date.now(),
                inputs: { prompt, aspectRatio },
                output: { imageUrl },
            };
            historyService.addHistoryItem(historyItem);

        } catch (err) {
            setError('Failed to generate scene. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4">Promotional Scene Generator (Imagen)</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">
                            Scene Description
                        </label>
                        <textarea
                            id="prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., 'A model with vibrant makeup in a futuristic city at night', 'A flat lay of cosmetic products on a marble surface with flowers'"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            rows={4}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
                        <div className="flex flex-wrap gap-2">
                            {['1:1', '16:9', '9:16', '4:3', '3:4'].map(ratio => (
                                <button
                                    key={ratio}
                                    onClick={() => setAspectRatio(ratio)}
                                    className={`px-4 py-2 rounded-lg transition-colors ${aspectRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                                >
                                    {ratio}
                                </button>
                            ))}
                        </div>
                    </div>


                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt}
                        className="w-full flex justify-center items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <LoadingSpinner /> : <><ion-icon name="color-wand-outline" class="mr-2 text-xl"></ion-icon>Generate Scene</>}
                    </button>

                    {error && <p className="text-red-400 text-center">{error}</p>}
                </div>
            </div>

            {result && (
                <ResultDisplay
                    title="Generated Scene"
                    imageUrl={result}
                />
            )}
        </div>
    );
};

export default SceneGenerator;
