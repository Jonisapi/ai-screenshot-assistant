// Background service worker for Chrome extension
chrome.action.onClicked.addListener(async (tab) => {
    if (!tab.id) return;
  
    try {
      // Open the side panel FIRST (must be immediate response to user gesture)
      await chrome.sidePanel.open({ windowId: tab.windowId });
  
      // Then capture the screenshot
      const screenshotUrl = await chrome.tabs.captureVisibleTab(
        { format: 'png' }
      );
  
      // Store screenshot in session storage
      await chrome.storage.session.set({ 
        screenshot: screenshotUrl,
        timestamp: Date.now()
      });
  
      console.log('Screenshot captured successfully');
    } catch (error) {
      console.error('Error capturing screenshot:', error);
    }
  });