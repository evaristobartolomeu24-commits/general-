
import React, { useState, useEffect, useCallback } from 'react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
  children: React.ReactNode;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected, children }) => {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const checkApiKey = useCallback(async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      try {
        setIsChecking(true);
        const keySelected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(keySelected);
        if (keySelected) {
          onKeySelected();
        }
      } catch (error) {
        console.error("Error checking for API key:", error);
        setHasApiKey(false);
      } finally {
        setIsChecking(false);
      }
    } else {
        // Fallback for environments where aistudio is not available
        console.warn("aistudio SDK not found. Assuming API key is set via environment.");
        setHasApiKey(true);
        onKeySelected();
        setIsChecking(false);
    }
  }, [onKeySelected]);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      // Assume success to avoid race conditions and re-enable the UI
      setHasApiKey(true);
      onKeySelected();
    }
  };

  if (isChecking) {
    return (
      <div className="flex justify-center items-center p-8 bg-gray-800 rounded-lg">
        <p className="text-gray-400">Checking API key status...</p>
      </div>
    );
  }

  if (!hasApiKey) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold text-yellow-400 mb-2">Action Required</h3>
        <p className="text-gray-300 mb-4">
          Video generation with VEO requires selecting an API key. This will be used for billing purposes.
        </p>
        <p className="text-xs text-gray-500 mb-4">For more information, see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-300">billing documentation</a>.</p>
        <button
          onClick={handleSelectKey}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
        >
          Select API Key
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

export default ApiKeySelector;
