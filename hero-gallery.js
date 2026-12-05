async function startHeroGallery() {
  const gallery = document.getElementById("hero-gallery");
  const toggle = document.getElementById("hero-gallery-toggle");
  let current = gallery.querySelector(".hero-photo");
  let photos;

  try {
    const response = await fetch("./hero-gallery.json");
    if (!response.ok) return;
    photos = await response.json();
  } catch {
    return;
  }
  if (photos.length < 2) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let order = [];
  let preloading = false;
  let ready = null;
  let timer;

  function nextEntry() {
    if (order.length === 0) {
      order = photos.slice();
      for (let index = order.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(Math.random() * (index + 1));
        [order[index], order[swap]] = [order[swap], order[index]];
      }
      // Pop from the end and keep the current photo out of the first slot.
      if (order.at(-1).src === current.getAttribute("src")) {
        [order[0], order[order.length - 1]] = [order.at(-1), order[0]];
      }
    }
    return order.pop();
  }

  function preload() {
    if (preloading || ready) return;
    const entry = nextEntry();
    const image = new Image(entry.width, entry.height);
    image.className = "hero-photo";
    image.alt = entry.alt;
    image.style.objectPosition = entry.position;
    preloading = true;
    image.src = entry.src;
    image.decode().then(() => {
      ready = image;
    }).catch(() => {
      // Keep the displayed photo if a frame fails to load.
    }).finally(() => {
      preloading = false;
    });
  }

  function advance() {
    if (document.hidden) return;
    if (ready) {
      current.replaceWith(ready);
      current = ready;
      ready = null;
    }
    preload();
  }

  function setPlaying(playing) {
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
    if (playing) {
      preload();
      timer = setInterval(advance, 1000);
    }
    toggle.textContent = playing ? "写真を止める" : "写真を再生";
  }

  toggle.hidden = false;
  toggle.addEventListener("click", () => setPlaying(timer === undefined));
  reducedMotion.addEventListener("change", () => setPlaying(!reducedMotion.matches));
  setPlaying(!reducedMotion.matches);
}

startHeroGallery();
