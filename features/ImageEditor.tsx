
import React, { useState, useEffect } from 'react';
import ImageUploader from '../components/ImageUploader';
import { UploadedFile, AppFeature, HistoryItem } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ResultDisplay from '../components/ResultDisplay';
import * as geminiService from '../services/geminiService';
import * as historyService from '../services/historyService';

interface ImageEditorProps {
    reusedInputs: any | null;
    onReuseConsumed: () => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ reusedInputs, onReuseConsumed }) => {
    const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

     useEffect(() => {
        if (reusedInputs) {
            setPrompt(reusedInputs.prompt || '');
            // NOTE: We cannot reuse the image file itself, only the text inputs.
            onReuseConsumed();
        }
    }, [reusedInputs, onReuseConsumed]);

    const handleGenerate = async () => {
        if (!uploadedFile || !prompt) {
            setError('Please upload an image and provide an editing prompt.');
            return;
        }
        setError(null);
        setIsLoading(true);
        setResult(null);

        try {
            const generatedImageBase64 = await geminiService.editImage(uploadedFile.base64, uploadedFile.mimeType, prompt);
            const imageUrl = `data:image/png;base64,${generatedImageBase64}`;
            setResult(imageUrl);

            // Save to history
            const historyItem: HistoryItem = {
                id: Date.now().toString(),
                type: AppFeature.ImageEditor,
                timestamp: Date.now(),
                inputs: { prompt, uploadedFile },
                output: { imageUrl },
            };
            historyService.addHistoryItem(historyItem);

        } catch (err) {
            setError('Failed to edit image. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4">Image Editor</h2>
                <div className="space-y-4">
                    <ImageUploader onFileUpload={setUploadedFile} />

                    <div>
                        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">
                            Editing Prompt
                        </label>
                        <textarea
                            id="prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., 'Add a retro filter', 'Remove the person in the background', 'Make the colors more vibrant'"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            rows={3}
                        />
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !uploadedFile || !prompt}
                        className="w-full flex justify-center items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <LoadingSpinner /> : <><ion-icon name="color-wand-outline" class="mr-2 text-xl"></ion-icon>Generate Edited Image</>}
                    </button>

                    {error && <p className="text-red-400 text-center">{error}</p>}
                </div>
            </div>

            {result && (
                <ResultDisplay
                    title="Edited Image"
                    imageUrl={result}
                />
            )}
        </div>
    );
};

export default ImageEditor;
