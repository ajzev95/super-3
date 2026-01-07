document.addEventListener("DOMContentLoaded", () => {
  const btnCapture = document.getElementById("btn-capture");
  const btnColor = document.getElementById("btn-color");
  const btnCache = document.getElementById("btn-cache");
  const colorList = document.getElementById("color-list");
  const btnClearHistory = document.getElementById("btn-clear-history");

  function showStatus(icon, text, error = false) {
    const box = document.getElementById("status-message");
    document.getElementById("status-icon").textContent = icon;
    document.getElementById("status-text").textContent = text;

    box.className = "status visible" + (error ? " error" : "");
    setTimeout(() => (box.className = "status hidden"), 2000);
  }

  // 📸 CAPTURA
  btnCapture.addEventListener("click", (e) => {
    // SHIFT = área
    if (e.shiftKey) {
      chrome.runtime.sendMessage({ action: "start_area_capture" });
      window.close();
      return;
    }

    chrome.runtime.sendMessage({ action: "capture_screen" }, (res) => {
      res?.success
        ? showStatus("✔️", "Captura guardada")
        : showStatus("❌", "Error", true);
    });
  });

  // 🎨 COLOR
  btnColor.addEventListener("click", async () => {
    if (!window.EyeDropper) return;

    const picker = new EyeDropper();
    try {
      const res = await picker.open();
      await navigator.clipboard.writeText(res.sRGBHex);

      chrome.storage.local.get({ colors: [] }, (data) => {
        const colors = [res.sRGBHex, ...data.colors].slice(0, 10);
        chrome.storage.local.set({ colors });
        loadColors();
      });

      showStatus("🎨", "Color copiado");
    } catch {}
  });

  function loadColors() {
    chrome.storage.local.get({ colors: [] }, (data) => {
      colorList.innerHTML = "";

      if (data.colors.length === 0) {
        btnClearHistory.style.display = "none";
        return;
      }

      btnClearHistory.style.display = "block";

      data.colors.forEach((c) => {
        const li = document.createElement("li");
        li.innerHTML = `<div class="color-box" style="background:${c}"></div>${c}`;
        colorList.appendChild(li);
      });
    });
  }

  loadColors();

  btnClearHistory.addEventListener("click", () => {
    chrome.storage.local.remove("colors", loadColors);
  });

  // 🧹 CACHÉ
  btnCache.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "clear_cache" }, () => {
      showStatus("🧹", "Caché limpia");
    });
  });
});