document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("meme-form");
  const display = document.getElementById("meme-display");
  const historyList = document.getElementById("history-list");

  const topText = document.getElementById("top-text");
  const bottomText = document.getElementById("bottom-text");
  const imageUrl = document.getElementById("image-url");
  const fontStyle = document.getElementById("font-style");
  const textColor = document.getElementById("text-color");
  const textSize = document.getElementById("text-size");
  const clearBtn = document.getElementById("clear-btn");

  // File input
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  form.appendChild(fileInput);

  let currentImage = null;

  function clearDisplay() {
    display.innerHTML = "";
  }

  function loadImage(src, cb) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => cb(img);
    img.src = src;
  }

  function drawMeme(img) {
    currentImage = img;

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 800 / img.width);
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = textColor.value;
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.font = `${textSize.value}px ${fontStyle.value}`;

    if (topText.value) {
      ctx.strokeText(
        topText.value.toUpperCase(),
        canvas.width / 2,
        textSize.value
      );
      ctx.fillText(
        topText.value.toUpperCase(),
        canvas.width / 2,
        textSize.value
      );
    }

    if (bottomText.value) {
      ctx.strokeText(
        bottomText.value.toUpperCase(),
        canvas.width / 2,
        canvas.height - 10
      );
      ctx.fillText(
        bottomText.value.toUpperCase(),
        canvas.width / 2,
        canvas.height - 10
      );
    }

    clearDisplay();
    display.appendChild(canvas);

    // Download
    const download = document.createElement("a");
    download.textContent = "Download Meme";
    download.href = canvas.toDataURL();
    download.download = "meme.png";
    display.appendChild(download);

    addToHistory(canvas);
  }

  function addToHistory(canvas) {
    const img = document.createElement("img");
    img.src = canvas.toDataURL();
    img.onclick = () => loadImage(img.src, drawMeme);
    historyList.prepend(img);
  }

  // Live preview
  [topText, bottomText, fontStyle, textColor, textSize].forEach((el) =>
    el.addEventListener("input", () => {
      if (currentImage) drawMeme(currentImage);
    })
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = () => loadImage(reader.result, drawMeme);
      reader.readAsDataURL(fileInput.files[0]);
    } else if (imageUrl.value) {
      loadImage(imageUrl.value, drawMeme);
    } else {
      display.textContent = "Upload an image or enter a URL.";
    }
  });

  clearBtn.addEventListener("click", () => {
    clearDisplay();
    form.reset();
    currentImage = null;
  });
});
