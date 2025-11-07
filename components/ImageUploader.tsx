
import React, { useState, useCallback, useRef } from 'react';
import { UploadedFile } from '../types';
import * as geminiService from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface ImageUploaderProps {
    onFileUpload: (file: UploadedFile) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileUpload }) => {
    const [dragging, setDragging] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(async (file: File) => {
        if (!file || !file.type.startsWith('image/')) {
            setError('Please upload a valid image file.');
            return;
        }
        setError(null);
        setAnalysis(null);

        const reader = new FileReader();
        reader.onload = async (e) => {
            const base64 = (e.target?.result as string).split(',')[1];
            const fileData = { base64, mimeType: file.type, name: file.name };
            setUploadedFile(fileData);
            onFileUpload(fileData);

            // Trigger analysis
            try {
                setIsAnalyzing(true);
                const result = await geminiService.analyzeImage(base64, file.type);
                setAnalysis(result);
            } catch (err) {
                setError('Failed to analyze image.');
                console.error(err);
            } finally {
                setIsAnalyzing(false);
            }
        };
        reader.readAsDataURL(file);
    }, [onFileUpload]);

    const handleDragEvent = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDragEnter = useCallback((e: React.DragEvent) => {
        handleDragEvent(e);
        setDragging(true);
    }, [handleDragEvent]);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        handleDragEvent(e);
        setDragging(false);
    }, [handleDragEvent]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        handleDragEvent(e);
        setDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, [handleDragEvent, handleFile]);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    }, [handleFile]);
    
    const triggerFileSelect = () => fileInputRef.current?.click();

    return (
        <div className="space-y-4">
            <div
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors duration-200 ${
                    dragging ? 'border-indigo-400 bg-gray-700' : 'border-gray-600 hover:border-indigo-500'
                }`}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragEvent}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />
                <div className="flex flex-col items-center justify-center space-y-2 text-gray-400">
                    <ion-icon name="cloud-upload-outline" class="text-4xl"></ion-icon>
                    <span>Drag & drop an image here, or click to select</span>
                </div>
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            {uploadedFile && (
                <div className="bg-gray-800 p-4 rounded-lg">
                    <h3 className="font-semibold text-indigo-400 mb-2">Image Preview & Analysis</h3>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <img src={`data:${uploadedFile.mimeType};base64,${uploadedFile.base64}`} alt="Preview" className="w-full sm:w-1/3 rounded-md object-cover"/>
                        <div className="flex-1">
                            {isAnalyzing && <div className="flex items-center space-x-2"><LoadingSpinner /><p>Analyzing image...</p></div>}
                            {analysis && (
                                <div className="text-sm text-gray-300 whitespace-pre-wrap font-mono bg-gray-900 p-3 rounded-md max-h-48 overflow-y-auto">
                                    {analysis}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageUploader;
