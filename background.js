chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  // 📸 PANTALLA COMPLETA
  if (req.action === "capture_screen") {
    chrome.tabs.captureVisibleTab(null, { format: "png" }, (url) => {
      if (!url) return sendResponse({ success: false });

      chrome.downloads.download(
        {
          url,
          filename: `captura_${Date.now()}.png`,
          saveAs: false,
        },
        () => sendResponse({ success: true })
      );
    });
    return true;
  }

  // 🔲 INICIAR ÁREA
  if (req.action === "start_area_capture") {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab?.id) return;

      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"],
      });
    });
  }

  // 🔲 CAPTURA ÁREA
  if (req.action === "capture_area") {
    chrome.tabs.captureVisibleTab(
      sender.tab.windowId,
      { format: "png" },
      (url) => {
        const img = new Image();
        img.onload = async () => {
          const dpr = req.dpr || 1;

          const canvas = new OffscreenCanvas(
            req.rect.width * dpr,
            req.rect.height * dpr
          );

          const ctx = canvas.getContext("2d");
          ctx.drawImage(
            img,
            req.rect.x * dpr,
            req.rect.y * dpr,
            req.rect.width * dpr,
            req.rect.height * dpr,
            0,
            0,
            req.rect.width * dpr,
            req.rect.height * dpr
          );

          const blob = await canvas.convertToBlob();
          chrome.downloads.download({
            url: URL.createObjectURL(blob),
            filename: `area_${Date.now()}.png`,
            saveAs: false,
          });
        };

        img.src = url;
      }
    );
  }

  // 🧹 CACHÉ
  if (req.action === "clear_cache") {
    chrome.browsingData.removeCache({}, () => sendResponse({ success: true }));
    return true;
  }
});