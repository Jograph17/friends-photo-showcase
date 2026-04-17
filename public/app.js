const gallery = document.getElementById("gallery");
const template = document.getElementById("photo-card-template");
const socketStatus = document.getElementById("socket-status");
const viewerCount = document.getElementById("viewer-count");

async function loadGallery() {
  const response = await fetch("/api/photos");
  const photos = await response.json();

  renderGallery(photos);
}

function renderGallery(photos) {
  gallery.innerHTML = "";

  photos.forEach((photo, index) => {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector(".photo-card");
    const image = fragment.querySelector(".photo-image");
    const name = fragment.querySelector(".photo-name");
    const caption = fragment.querySelector(".photo-caption");

    card.style.animationDelay = `${index * 120}ms`;
    image.src = photo.imageUrl;
    image.alt = photo.caption ? `${photo.name}. ${photo.caption}` : photo.name;
    name.textContent = photo.name;
    caption.textContent = photo.caption;

    gallery.appendChild(fragment);
  });
}

function connectWebSocket() {
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const socket = new WebSocket(`${protocol}://${window.location.host}`);

  socket.addEventListener("open", () => {
    socketStatus.textContent = "Live connection active";
  });

  socket.addEventListener("close", () => {
    socketStatus.textContent = "Disconnected";
    setTimeout(connectWebSocket, 1500);
  });

  socket.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "presence") {
      viewerCount.textContent = `Viewers online: ${data.count}`;
      return;
    }

    if (data.type === "gallery-updated") {
      renderGallery(data.photos);
    }
  });
}

loadGallery().catch(() => {
  gallery.innerHTML =
    "<p>Couldn't load the gallery yet. Check /public/gallery.json.</p>";
});

connectWebSocket();
