import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VideosOperationResponse } from "@google/genai";
import ImageUploader from '../components/ImageUploader';
import { UploadedFile, AppFeature, HistoryItem } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ResultDisplay from '../components/ResultDisplay';
import ApiKeySelector from '../components/ApiKeySelector'; // Re-introduced ApiKeySelector
import * as geminiService from '../services/geminiService';
import * as historyService from '../services/historyService';

type AspectRatio = "16:9" | "9:16";

interface VideoGeneratorProps {
    reusedInputs: any | null;
    onReuseConsumed: () => void;
}

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ reusedInputs, onReuseConsumed }) => {
    const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [status, setStatus] = useState<'idle' | 'generating' | 'polling' | 'success' | 'error'>('idle');
    const [statusMessage, setStatusMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [resultUrl, setResultUrl] = useState<string | null>(null);
    const [isKeySelected, setIsKeySelected] = useState(false); // Added state for API key

    const pollIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (reusedInputs) {
            setPrompt(reusedInputs.prompt || '');
            setAspectRatio(reusedInputs.aspectRatio || '16:9');
            onReuseConsumed();
        }
    }, [reusedInputs, onReuseConsumed]);

    const stopPolling = useCallback(() => {
        if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
        }
    }, []);
    
    useEffect(() => {
        return () => stopPolling();
    }, [stopPolling]);

    const handleGeneration = async (operation: VideosOperationResponse) => {
        setStatus('polling');
        setStatusMessage('Video generation started. Polling for results... this may take several minutes.');

        pollIntervalRef.current = window.setInterval(async () => {
            try {
                const updatedOperation = await geminiService.pollVideoOperation(operation);
                if (updatedOperation.done) {
                    stopPolling();
                    const uri = updatedOperation.response?.generatedVideos?.[0]?.video?.uri;
                    if (uri) {
                        const videoBlob = await geminiService.fetchVideoBlob(uri);
                        const videoUrl = URL.createObjectURL(videoBlob);
                        setResultUrl(videoUrl);
                        setStatus('success');
                        setStatusMessage('Video generation complete!');

                        // Save to history
                         const historyItem: HistoryItem = {
                            id: Date.now().toString(),
                            type: AppFeature.VideoGenerator,
                            timestamp: Date.now(),
                            inputs: { prompt, aspectRatio, uploadedFile: uploadedFile || undefined },
                            output: { videoUrl },
                        };
                        historyService.addHistoryItem(historyItem);

                    } else {
                        throw new Error('Video generation finished but no video URI was found.');
                    }
                }
            } catch (err) {
                stopPolling();
                setError('An error occurred while polling for the video. Please try again.');
                setStatus('error');
                console.error(err);
            }
        }, 10000); // Poll every 10 seconds
    };

    const handleGenerate = async () => {
        if (!prompt) {
            setError('Please provide a prompt for the video.');
            return;
        }
        setError(null);
        setResultUrl(null);
        setStatus('generating');
        setStatusMessage('Initializing video generation...');

        try {
            const operation = await geminiService.generateVideo(
                prompt,
                aspectRatio,
                uploadedFile ? { base64: uploadedFile.base64, mimeType: uploadedFile.mimeType } : undefined
            );
            await handleGeneration(operation);
        } catch (err) {
            const error = err as Error;
            // Specific check for the API key error
            if (error.message.includes("NOT_FOUND")) {
                 setError("Failed to generate video. This may be due to an invalid API key. Please select a valid key and try again.");
            } else {
                setError('Failed to start video generation. Please try again.');
            }
            setStatus('error');
            console.error(err);
        }
    };
    
    const isLoading = status === 'generating' || status === 'polling';

    return (
        <div className="space-y-6">
            <ApiKeySelector onKeySelected={() => setIsKeySelected(true)}>
                <div className="bg-gray-800 rounded-lg p-6">
                    <h2 className="text-2xl font-bold mb-4">Video Generator (VEO)</h2>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-400">Create a cinematic video from a text prompt and an optional starting image.</p>
                        
                        <ImageUploader onFileUpload={setUploadedFile} />

                        <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">
                                Video Prompt
                            </label>
                            <textarea
                                id="prompt"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., 'A neon hologram of a cat driving at top speed', 'A close-up shot of a cosmetic product with water droplets'"
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                rows={3}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
                            <div className="flex space-x-4">
                                {(['16:9', '9:16'] as AspectRatio[]).map(ratio => (
                                    <button
                                        key={ratio}
                                        onClick={() => setAspectRatio(ratio)}
                                        className={`px-4 py-2 rounded-lg transition-colors ${aspectRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                                    >
                                        {ratio} ({ratio === '16:9' ? 'Landscape' : 'Portrait'})
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || !prompt || !isKeySelected}
                            className="w-full flex justify-center items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <LoadingSpinner /> : <><ion-icon name="film-outline" class="mr-2 text-xl"></ion-icon>Generate Video</>}
                        </button>

                        {isLoading && <p className="text-center text-indigo-300 animate-pulse">{statusMessage}</p>}
                        {error && <p className="text-red-400 text-center">{error}</p>}
                    </div>
                </div>
            </ApiKeySelector>
             {resultUrl && (
                <ResultDisplay
                    title="Generated Video"
                    videoUrl={resultUrl}
                />
            )}
        </div>
    );
};

export default VideoGenerator;