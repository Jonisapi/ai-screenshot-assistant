import { useState, useEffect } from 'react';
import QuickActions from './QuickActions';
import CustomInput from './CustomInput';
import ResponseDisplay from './ResponseDisplay';

function SidePanel() {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [response, setResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    // Load screenshot from Chrome storage
    const loadScreenshot = async () => {
      try {
        const result = await chrome.storage.session.get(['screenshot']);
        if (result.screenshot) {
          setScreenshot(result.screenshot as string);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error loading screenshot:', error);
        setLoading(false);
      }
    };

    loadScreenshot();

    // Listen for storage changes and reload screenshot
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.screenshot) {
        setScreenshot(changes.screenshot.newValue as string);
      }
    };

    chrome.storage.session.onChanged.addListener(handleStorageChange);

    // Cleanup listener on unmount
    return () => {
      chrome.storage.session.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const handleQuestionSubmit = async (prompt: string) => {
    if (!screenshot) return;

    setAiLoading(true);
    setResponse(null);

    // TODO: In Stage 4, we'll integrate GPT-4 Vision API here
    // For now, just simulate a response
    setTimeout(() => {
      setResponse(`[Demo Response]\n\nYou asked: "${prompt}"\n\nThis is a placeholder response. In Stage 4, we'll integrate the actual GPT-4 Vision API to analyze your screenshot and provide real AI-powered answers.`);
      setAiLoading(false);
    }, 1500);
  };

  return (
    <div className="w-full h-screen bg-white dark:bg-gray-900 p-4 flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          AI Screenshot Assistant
        </h1>
      </div>

      {/* Screenshot Preview */}
      <div className="mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-3 flex-shrink-0">
        {loading ? (
          <div className="text-center py-8 text-gray-500">
            Loading screenshot...
          </div>
        ) : screenshot ? (
          <img 
            src={screenshot} 
            alt="Captured screenshot" 
            className="w-full h-auto rounded border border-gray-300 max-h-48 object-contain"
          />
        ) : (
          <div className="text-center py-8 text-gray-500">
            No screenshot available
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {screenshot && (
        <>
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quick actions:
            </label>
            <QuickActions 
              onActionClick={handleQuestionSubmit}
              disabled={aiLoading}
            />
          </div>

          {/* Custom Input */}
          <CustomInput 
            onSend={handleQuestionSubmit}
            disabled={aiLoading}
          />
        </>
      )}

      {/* Response Display */}
      <ResponseDisplay 
        response={response}
        loading={aiLoading}
      />
    </div>
  );
}

export default SidePanel;