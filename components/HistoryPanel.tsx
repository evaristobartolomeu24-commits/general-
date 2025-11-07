
import React from 'react';
import { HistoryItem, AppFeature } from '../types';

interface HistoryPanelProps {
    history: HistoryItem[];
    onReuse: (item: HistoryItem) => void;
    onClear: () => void;
}

// Helper object to map feature types to their display names and icons
const featureDetails: { [key in AppFeature]?: { icon: string; name: string } } = {
    [AppFeature.ImageEditor]: { icon: 'image-outline', name: 'Image Edit' },
    [AppFeature.VideoGenerator]: { icon: 'film-outline', name: 'Video' },
    [AppFeature.SceneGenerator]: { icon: 'color-wand-outline', name: 'Scene' },
    [AppFeature.Copywriter]: { icon: 'document-text-outline', name: 'Copy' },
};

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onReuse, onClear }) => {
    // Don't render the component if there is no history to show.
    if (history.length === 0) {
        return null;
    }

    // Helper function to generate a preview thumbnail based on the output type.
    const getPreview = (item: HistoryItem) => {
        if (item.output.imageUrl) {
            return <img src={item.output.imageUrl} alt="Preview" className="w-16 h-16 object-cover rounded-md bg-gray-700" />;
        }
        if (item.output.videoUrl) {
            return (
                <div className="w-16 h-16 rounded-md bg-gray-700 flex items-center justify-center">
                    <ion-icon name="film" class="text-3xl text-gray-400"></ion-icon>
                </div>
            );
        }
        if (item.output.text) {
             return (
                <div className="w-16 h-16 rounded-md bg-gray-700 flex items-center justify-center p-2">
                    <ion-icon name="document-text" class="text-3xl text-gray-400"></ion-icon>
                </div>
            );
        }
        return (
             <div className="w-16 h-16 rounded-md bg-gray-700 flex items-center justify-center">
                <ion-icon name="sparkles" class="text-3xl text-gray-400"></ion-icon>
            </div>
        );
    };

    return (
        <div className="bg-gray-800 rounded-lg p-6 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-indigo-400">Creation History</h3>
                <button 
                    onClick={onClear} 
                    className="text-sm text-gray-400 hover:text-red-400 transition-colors"
                    aria-label="Clear all history"
                >
                    Clear All
                </button>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {history.map(item => (
                    <div key={item.id} className="bg-gray-900 p-3 rounded-lg flex items-start gap-4">
                        <div className="flex-shrink-0">
                           {getPreview(item)}
                        </div>
                        <div className="flex-grow min-w-0">
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <ion-icon name={featureDetails[item.type]?.icon || 'help-outline'}></ion-icon>
                                <span>{featureDetails[item.type]?.name || 'Creation'}</span>
                                <span className="text-xs">· {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-sm text-gray-200 truncate mt-1" title={item.inputs.prompt || 'View details'}>
                                {item.inputs.prompt || Object.values(item.inputs).join(', ')}
                            </p>
                             <button onClick={() => onReuse(item)} className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 mt-2 transition-colors">
                                REUSE INPUTS
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HistoryPanel;
