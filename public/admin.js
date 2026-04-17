const form = document.getElementById("upload-form");
const message = document.getElementById("form-message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "Uploading...";

  try {
    const formData = new FormData(form);
    const response = await fetch("/api/photos", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Upload failed.");
    }

    form.reset();
    message.textContent = "Photo uploaded. Open the gallery page to see it.";
  } catch (error) {
    message.textContent = error.message;
  }
});
