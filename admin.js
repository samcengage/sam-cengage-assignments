
   
   
  const form = document.getElementById("upload-form");
const list = document.getElementById("admin-list");

const CLOUD_NAME = "w3ze5ezl";
const UPLOAD_PRESET = "sam_video_upload";

if (form && list) {
  const status = document.createElement("p");
  status.id = "upload-status";
  form.appendChild(status);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = document.getElementById("video-title").value.trim();
    const file = document.getElementById("video-file").files[0];

    if (!title || !file) {
      status.textContent = "Enter title and select video.";
      return;
    }

    if (!file.type.startsWith("video/")) {
      status.textContent = "Please select a video file.";
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      status.textContent = "Maximum file size is 500 MB.";
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Uploading...";
    status.textContent = "Please wait, uploading video...";

    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
        { method: "POST", body: data }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || "Upload failed");
      }

      const item = document.createElement("div");
      const name = document.createElement("p");
      const link = document.createElement("a");

      item.className = "admin-item";
      name.textContent = title;
      link.href = result.secure_url;
      link.textContent = "Watch uploaded video";
      link.target = "_blank";
      link.rel = "noopener";

      item.append(name, link);
      list.prepend(item);

      status.textContent = "Video uploaded successfully!";
      form.reset();

    } catch (error) {
      status.textContent = "Upload error: " + error.message;
    } finally {
      button.disabled = false;
      button.textContent = "Add video preview";
    }
  });
}



4. Neeche Commit changes dabayein.
