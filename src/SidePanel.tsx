import { useState, useEffect } from 'react';

function SidePanel() {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="w-full h-screen bg-white dark:bg-gray-900 p-4">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            AI Screenshot Assistant
          </h1>
        </div>

        {/* Screenshot Preview */}
        <div className="mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              Loading screenshot...
            </div>
          ) : screenshot ? (
            <img 
              src={screenshot} 
              alt="Captured screenshot" 
              className="w-full h-auto rounded border border-gray-300"
            />
          ) : (
            <div className="text-center py-8 text-gray-500">
              No screenshot available
            </div>
          )}
        </div>

        {/* Placeholder for future features */}
        <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Quick actions and AI response will appear here...
          </p>
        </div>
      </div>
    </div>
  );
}

export default SidePanel;