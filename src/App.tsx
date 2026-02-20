import { useMemo, useState } from 'react';
import AcademicPlatform from './AcademicPlatform';
import SidePanel from './SidePanel';

type AppMode = 'academic' | 'screenshot';

const MODE_QUERY_KEY = 'mode';
const MODE_STORAGE_KEY = 'appMode';

function getInitialMode(): AppMode {
  const params = new URLSearchParams(window.location.search);
  const modeFromUrl = params.get(MODE_QUERY_KEY);
  if (modeFromUrl === 'academic' || modeFromUrl === 'screenshot') {
    return modeFromUrl;
  }

  const storedMode = window.localStorage.getItem(MODE_STORAGE_KEY);
  if (storedMode === 'academic' || storedMode === 'screenshot') {
    return storedMode;
  }

  return 'academic';
}

function App() {
  const [mode, setMode] = useState<AppMode>(() => getInitialMode());

  const hasChromeExtensionApis = useMemo(
    () => typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.sidePanel,
    []
  );

  const handleModeChange = (nextMode: AppMode) => {
    setMode(nextMode);
    window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);

    const url = new URL(window.location.href);
    url.searchParams.set(MODE_QUERY_KEY, nextMode);
    window.history.replaceState({}, '', url.toString());
  };

  const showScreenshotUnsupported = mode === 'screenshot' && !hasChromeExtensionApis;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 pt-4">
        <div className="rounded-xl border-2 border-blue-500 bg-white p-3 text-slate-900 mb-3">
          <p className="text-sm font-bold">✅ App loaded successfully</p>
          <p className="text-xs text-slate-600">If you see this banner, rendering works. Use the mode buttons below.</p>
        </div>
        <div className="border border-slate-300 rounded-xl bg-white p-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">App Mode</p>
            <p className="text-xs text-slate-600">Switch anytime between Academic and AI Screenshot flows.</p>
          </div>

          <div className="inline-flex rounded-lg border border-gray-700 overflow-hidden">
            <button
              type="button"
              onClick={() => handleModeChange('academic')}
              className={`px-3 py-1.5 text-sm ${
                mode === 'academic' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Academic
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('screenshot')}
              className={`px-3 py-1.5 text-sm border-l border-slate-300 ${
                mode === 'screenshot' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              AI Screenshot
            </button>
          </div>
        </div>
      </div>

      {mode === 'academic' ? <AcademicPlatform /> : null}

      {mode === 'screenshot' && hasChromeExtensionApis ? (
        <SidePanel />
      ) : null}

      {showScreenshotUnsupported ? (
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="border border-yellow-400 rounded-xl bg-yellow-50 p-4 text-yellow-900 text-sm">
            AI Screenshot mode requires Chrome extension APIs. Open this build as an unpacked extension side panel,
            or use Academic mode in a normal browser tab.
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
