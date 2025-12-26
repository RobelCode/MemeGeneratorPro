// meme.js (short + accepts URL or local file)
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("meme-form");
  const topEl = document.getElementById("top-text");
  const bottomEl = document.getElementById("bottom-text");
  const urlEl = document.getElementById("image-url");
  const display = document.getElementById("meme-display");
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.style.marginTop = "8px";
  form.appendChild(fileInput);

  function clear() { display.innerHTML = ""; }

  function makeImageFromFile(file, cb) {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => cb(img);
      img.src = fr.result;
    };
    fr.onerror = () => cb(null);
    fr.readAsDataURL(file);
  }

  function makeImageFromUrl(url, cb) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => cb(img);
    img.onerror = () => cb(null);
    img.src = url;
  }

  function draw(img, topText, bottomText) {
    const maxW = 800;
    const scale = Math.min(1, maxW / img.width);
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);

    const fontBase = Math.max(20, Math.floor(w / 10));
    ctx.textAlign = "center";
    ctx.lineJoin = "round";

    function drawTextBlock(text, y, fromBottom=false) {
      if (!text) return;
      text = text.toUpperCase();
      ctx.font = `${fontBase}px Impact, Arial Black, sans-serif`;
      const lines = [];
      const words = text.split(/\s+/);
      let cur = "";
      for (const word of words) {
        const test = cur ? cur + " " + word : word;
        if (ctx.measureText(test).width > w - 20 && cur) { lines.push(cur); cur = word; }
        else cur = test;
      }
      if (cur) lines.push(cur);
      const lineH = fontBase * 1.05;
      let startY = y;
      if (fromBottom) startY = y - (lines.length - 1) * lineH;
      ctx.fillStyle = "white";
      ctx.strokeStyle = "black";
      ctx.lineWidth = Math.max(2, Math.floor(fontBase / 12));
      for (let i=0;i<lines.length;i++){
        const yy = startY + i * lineH;
        ctx.strokeText(lines[i], w/2, yy);
        ctx.fillText(lines[i], w/2, yy);
      }
    }

    drawTextBlock(topText, fontBase + 6, false);
    drawTextBlock(bottomText, h - 6, true);

    clear();
    display.appendChild(canvas);

    const a = document.createElement("a");
    a.textContent = "Download Meme";
    a.href = canvas.toDataURL("image/png");
    a.download = "meme.png";
    a.style.display = "inline-block";
    a.style.marginTop = "8px";
    a.style.padding = "8px 12px";
    a.style.background = "#49c7c5";
    a.style.color = "white";
    a.style.borderRadius = "6px";
    display.appendChild(a);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clear();
    const top = topEl.value.trim();
    const bottom = bottomEl.value.trim();
    const file = fileInput.files[0];
    const url = urlEl.value.trim();

    if (file) {
      makeImageFromFile(file, img => {
        if (!img) { display.textContent = "Failed to load file."; return; }
        draw(img, top, bottom);
      });
    } else if (url) {
      makeImageFromUrl(url, img => {
        if (!img) { display.textContent = "Failed to load URL. Try again by choosing in file"; return; }
        draw(img, top, bottom);
      });
    } else {
      display.textContent = "Where is the image?";
    }
  });
});
