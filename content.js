let overlay, box, startX, startY;

(function startAreaSelection() {
  overlay = document.createElement("div");
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,.25);
    z-index: 999999;
    cursor: crosshair;
  `;
  document.body.appendChild(overlay);

  box = document.createElement("div");
  box.style.cssText = `
    position: absolute;
    border: 2px dashed #00e676;
    background: rgba(0,230,118,.2);
  `;
  overlay.appendChild(box);

  overlay.addEventListener("mousedown", (e) => {
    startX = e.clientX;
    startY = e.clientY;

    const move = (ev) => {
      box.style.left = Math.min(startX, ev.clientX) + "px";
      box.style.top = Math.min(startY, ev.clientY) + "px";
      box.style.width = Math.abs(ev.clientX - startX) + "px";
      box.style.height = Math.abs(ev.clientY - startY) + "px";
    };

    const up = () => {
      overlay.removeEventListener("mousemove", move);
      overlay.removeEventListener("mouseup", up);

      chrome.runtime.sendMessage({
        action: "capture_area",
        rect: box.getBoundingClientRect(),
        dpr: window.devicePixelRatio,
      });

      overlay.remove();
    };

    overlay.addEventListener("mousemove", move);
    overlay.addEventListener("mouseup", up);
  });
})();