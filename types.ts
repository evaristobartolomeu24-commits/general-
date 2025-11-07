export interface UploadedFile {
    base64: string;
    mimeType: string;
    name: string;
}

export enum AppFeature {
    ImageEditor = 'ImageEditor',
    VideoGenerator = 'VideoGenerator',
    Copywriter = 'Copywriter',
    SceneGenerator = 'SceneGenerator',
    ChatBot = 'ChatBot',
}

export interface ChatMessage {
    sender: 'user' | 'model';
    text: string;
}

export interface HistoryItem {
    id: string;
    type: AppFeature;
    timestamp: number;
    inputs: {
        prompt?: string;
        brandKit?: string;
        aspectRatio?: string;
        uploadedFile?: UploadedFile;
    };
    output: {
        text?: string;
        imageUrl?: string;
        videoUrl?: string;
    };
}


// Window interface extension for aistudio
declare global {
    // FIX: Use a named interface for 'aistudio' to resolve declaration merging conflicts.
    // This ensures that if another declaration for window.aistudio exists using a named type 'AIStudio',
    // our declaration is compatible.
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        // FIX: Made 'aistudio' optional to resolve the modifier conflict error. The property is checked for existence before use, so it can be undefined.
        aistudio?: AIStudio;
    }
}
