
// Chunked Cloudinary upload for large videos
const CHUNK_SIZE = 6 * 1024 * 1024; // 6 MB

async function uploadVideoInChunks(file) {
  const uploadId = crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now() + "-" + Math.random().toString(36).slice(2);

  const url =
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`;

  let start = 0;
  let result = null;
  let chunkNumber = 0;
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

  while (start < file.size) {
    const end = Math.min(start + CHUNK_SIZE, file.size) - 1;
    const chunk = file.slice(start, end + 1);

    const uploadData = new FormData();
    uploadData.append("file", chunk, file.name);
    uploadData.append("upload_preset", UPLOAD_PRESET);

    chunkNumber++;

    status.textContent =
      `Uploading part ${chunkNumber} of ${totalChunks}...`;

    let response;

    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "X-Unique-Upload-Id": uploadId,
          "Content-Range": `bytes ${start}-${end}/${file.size}`
        },
        body: uploadData
      });
    } catch (error) {
      throw new Error(
        `Network failed at part ${chunkNumber}. Check internet and try again.`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || `Cloudinary error at part ${chunkNumber}`
      );
    }

    if (data.done === true || end === file.size - 1) {
      result = data;
    }

    start = end + 1;
  }

  if (!result || !result.secure_url) {
    throw new Error("Cloudinary did not return a completed video URL.");
  }

  return result;
}

// Upload video
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = document.getElementById("video-title").value.trim();
  const file = document.getElementById("video-file").files[0];
  const category = document.getElementById("video-category").value;

  if (!title || !file || !category) {
    status.textContent = "Enter title and select a video category.";
    return;
  }

  if (!file.type.startsWith("video/")) {
    status.textContent = "Please select a valid video.";
    return;
  }

  const button = form.querySelector('button[type="submit"]');

  button.disabled = true;
  button.textContent = "Uploading...";

  try {
    status.textContent = "Starting video upload...";

    const result = await uploadVideoInChunks(file);

    status.textContent = "Video uploaded. Saving to database...";

    const { error } = await db
      .from("videos")
      .insert([{
        title: title,
        video_url: result.secure_url,
        category: category
      }]);

    if (error) {
      throw new Error(
        "Video uploaded to Cloudinary, but database save failed: " +
        error.message
      );
    }

    status.textContent =
      "Success! Video uploaded and published.";

    form.reset();
    await loadVideos();

  } catch (error) {
    status.textContent = "Upload error: " + error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Upload Video";
  }
});

   



  
 
     
      

