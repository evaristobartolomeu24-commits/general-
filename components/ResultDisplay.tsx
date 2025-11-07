
import React from 'react';
import { GroundingChunk } from "@google/genai";

interface ResultDisplayProps {
    title: string;
    text?: string | null;
    imageUrl?: string | null;
    videoUrl?: string | null;
    groundingChunks?: GroundingChunk[];
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ title, text, imageUrl, videoUrl, groundingChunks }) => {
    return (
        <div className="bg-gray-800 rounded-lg p-6 animate-fade-in">
            <h3 className="text-xl font-bold mb-4 text-indigo-400">{title}</h3>
            {text && (
                <div className="text-gray-300 whitespace-pre-wrap bg-gray-900 p-4 rounded-md font-mono text-sm">
                    {text}
                </div>
            )}
            {imageUrl && (
                <div className="mt-4">
                    <img src={imageUrl} alt="Generated result" className="rounded-lg max-w-full h-auto mx-auto shadow-lg" />
                     <a href={imageUrl} download="stylo-studio-ai-image.png" className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors">
                        Download Image
                    </a>
                </div>
            )}
            {videoUrl && (
                 <div className="mt-4">
                    <video controls src={videoUrl} className="rounded-lg max-w-full h-auto mx-auto shadow-lg" />
                     <a href={videoUrl} download="stylo-studio-ai-video.mp4" className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors">
                        Download Video
                    </a>
                </div>
            )}
            {groundingChunks && groundingChunks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                    <h4 className="font-semibold text-gray-400 mb-2">Sources from Google Search:</h4>
                    <ul className="list-disc list-inside space-y-1">
                        {groundingChunks.map((chunk, index) => (
                           chunk.web && <li key={index}><a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">{chunk.web.title}</a></li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default ResultDisplay;
