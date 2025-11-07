
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import TabButton from './components/TabButton';
import HistoryPanel from './components/HistoryPanel';
import ImageEditor from './features/ImageEditor';
import VideoGenerator from './features/VideoGenerator';
import Copywriter from './features/Copywriter';
import SceneGenerator from './features/SceneGenerator';
import ChatBot from './features/ChatBot';
import { AppFeature, HistoryItem } from './types';
import * as historyService from './services/historyService';


const App: React.FC = () => {
    const [activeFeature, setActiveFeature] = useState<AppFeature>(AppFeature.ImageEditor);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [reusedInputs, setReusedInputs] = useState<any>(null);

    const loadHistory = useCallback(() => {
        setHistory(historyService.getHistory());
    }, []);

    useEffect(() => {
        loadHistory();
        window.addEventListener('historyUpdated', loadHistory);
        return () => {
            window.removeEventListener('historyUpdated', loadHistory);
        };
    }, [loadHistory]);

    const handleReuse = (item: HistoryItem) => {
        setActiveFeature(item.type);
        setReusedInputs(item.inputs);
    };
    
    const onReuseConsumed = () => {
        setReusedInputs(null);
    };

    const handleClearHistory = () => {
        historyService.clearHistory();
    };

    const renderFeature = useCallback(() => {
        const props = { reusedInputs, onReuseConsumed };
        switch (activeFeature) {
            case AppFeature.ImageEditor:
                return <ImageEditor {...props} />;
            case AppFeature.VideoGenerator:
                return <VideoGenerator {...props} />;
            case AppFeature.Copywriter:
                return <Copywriter {...props} />;
            case AppFeature.SceneGenerator:
                return <SceneGenerator {...props} />;
            case AppFeature.ChatBot:
                return <ChatBot />;
            default:
                return <ImageEditor {...props} />;
        }
    }, [activeFeature, reusedInputs]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row md:space-x-8">
                    {/* Left Column: Controls & History */}
                    <div className="w-full md:w-5/12 lg:w-4/12 flex-shrink-0">
                         <div className="sticky top-8 space-y-6">
                            <div className="bg-gray-800 rounded-lg p-6">
                                <h2 className="text-xl font-bold mb-4 text-indigo-400">Tools</h2>
                                <div className="space-y-2">
                                    <TabButton
                                        icon="image-outline"
                                        label="Image Editor"
                                        isActive={activeFeature === AppFeature.ImageEditor}
                                        onClick={() => setActiveFeature(AppFeature.ImageEditor)}
                                    />
                                    <TabButton
                                        icon="film-outline"
                                        label="Video Generator"
                                        isActive={activeFeature === AppFeature.VideoGenerator}
                                        onClick={() => setActiveFeature(AppFeature.VideoGenerator)}
                                    />
                                    <TabButton
                                        icon="color-wand-outline"
                                        label="Scene Generator"
                                        isActive={activeFeature === AppFeature.SceneGenerator}
                                        onClick={() => setActiveFeature(AppFeature.SceneGenerator)}
                                    />
                                    <TabButton
                                        icon="document-text-outline"
                                        label="Copywriter"
                                        isActive={activeFeature === AppFeature.Copywriter}
                                        onClick={() => setActiveFeature(AppFeature.Copywriter)}
                                    />
                                    <TabButton
                                        icon="chatbubbles-outline"
                                        label="AI Chat Assistant"
                                        isActive={activeFeature === AppFeature.ChatBot}
                                        onClick={() => setActiveFeature(AppFeature.ChatBot)}
                                    />
                                </div>
                            </div>
                            <HistoryPanel history={history} onReuse={handleReuse} onClear={handleClearHistory} />
                        </div>
                    </div>

                    {/* Right Column: Feature Content */}
                    <div className="w-full md:w-7/12 lg:w-8/12 mt-8 md:mt-0">
                        {renderFeature()}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
