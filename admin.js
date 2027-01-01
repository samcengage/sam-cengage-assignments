
const CLOUD_NAME = "w3ze5ezl";
const UPLOAD_PRESET = "sam_video_upload";

const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const uploadSection = document.getElementById("upload-section");
const loginStatus = document.getElementById("login-status");
const form = document.getElementById("upload-form");
const list = document.getElementById("admin-list");
const status = document.getElementById("upload-status");
const logoutButton = document.getElementById("logout-button");
const categorySelect = document.getElementById("video-category");
const moduleSelect = document.getElementById("video-module");

function showLogin() {
  loginSection.hidden = false;
  uploadSection.hidden = true;
}

function showAdmin() {
  loginSection.hidden = true;
  uploadSection.hidden = false;
  loadVideos();
}

function updateModuleOptions() {
  const category = categorySelect.value;
  const isProject = category === "Capstone Projects";
  const prefix = isProject ? "Project" : "Module";

  moduleSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = category
    ? `Select ${isProject ? "project" : "module"}`
    : "Select subject first";

  moduleSelect.appendChild(placeholder);

  for (let i = 1; i <= 30; i++) {
    const option = document.createElement("option");
    option.value = `${prefix} ${i}`;
    option.textContent = `${prefix} ${i}`;
    moduleSelect.appendChild(option);
  }
}

categorySelect.addEventListener("change", updateModuleOptions);
updateModuleOptions();

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  loginStatus.textContent = "Logging in…";

  const email = document.getElementById("admin-email").value.trim();
  const password = document.getElementById("admin-password").value;

  try {
    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      loginStatus.textContent = "Login failed: " + error.message;
      return;
    }

    loginStatus.textContent = "";
    showAdmin();

  } catch (error) {
    loginStatus.textContent = "Login error: " + error.message;
  }
});

logoutButton.addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    status.textContent = error.message;
    return;
  }

  showLogin();
});

async function checkLogin() {
  const { data, error } = await db.auth.getSession();

  if (error || !data.session) {
    showLogin();
  } else {
    showAdmin();
  }
}

checkLogin();

async function loadVideos() {
  list.textContent = "Loading videos…";

  const { data, error } = await db.from("videos")
    .select("id, title, video_url, thumbnail_url, category, series, module, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Could not load videos: " + error.message;
    return;
  }

  list.replaceChildren();

  if (!data?.length) {
    list.textContent = "No videos uploaded yet.";
    return;
  }

  data.forEach(video => {
    const item = document.createElement("div");
    item.className = "admin-item";

    const details = document.createElement("div");

    if (video.thumbnail_url) {
      const thumbnail = document.createElement("img");
      thumbnail.src = video.thumbnail_url;
      thumbnail.alt = video.title || "Video thumbnail";
      thumbnail.style.width = "150px";
      thumbnail.style.height = "85px";
      thumbnail.style.objectFit = "cover";
      thumbnail.style.borderRadius = "8px";
      details.appendChild(thumbnail);
    }

    const heading = document.createElement("strong");
    heading.textContent = video.title || "Untitled video";

    const meta = document.createElement("div");
    meta.className = "muted";
    meta.textContent = [
      video.series,
      video.category,
      video.module
    ].filter(Boolean).join(" · ");

    details.append(heading, meta);

    const link = document.createElement("a");
    link.href = video.video_url;
    link.textContent = "Watch ↗";
    link.target = "_blank";
    link.rel = "noopener";

    item.append(details, link);
    list.appendChild(item);
  });
}

const CHUNK_SIZE = 6 * 1024 * 1024;

async function uploadVideoInChunks(file) {
  const uploadId = crypto.randomUUID();

  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`;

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

    status.textContent = `Uploading part ${chunkNumber} of ${totalChunks}…`;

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
        `Connection failed at part ${chunkNumber}. Check your internet connection.`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || `Cloudinary upload failed at part ${chunkNumber}.`
      );
    }

    if (data.done === true || data.secure_url) {
      result = data;
    }

    start = end + 1;
  }

  if (!result?.secure_url) {
    throw new Error("Cloudinary did not confirm the completed video upload.");
  }

  return result;
}

// AUTOMATIC THUMBNAIL GENERATOR
function generateThumbnail(videoUrl) {
  const videoWithoutExtension = videoUrl.replace(/\.[^/.]+$/, "");

  return videoWithoutExtension.replace(
    "/video/upload/",
    "/video/upload/so_2/"
  ) + ".jpg";
}

// VIDEO UPLOAD
form.addEventListener("submit", async event => {
  event.preventDefault();

  const title = document.getElementById("video-title").value.trim();
  const series = document.getElementById("video-series").value;
  const category = categorySelect.value;
  const module = moduleSelect.value;
  const description = document.getElementById("video-description").value.trim();
  const file = document.getElementById("video-file").files[0];

  if (!title || !series || !category || !module || !file) {
    status.textContent = "Please complete all required fields.";
    return;
  }

  if (!file.type.startsWith("video/")) {
    status.textContent = "Please select a valid video file.";
    return;
  }

  const button = form.querySelector('button[type="submit"]');

  button.disabled = true;
  button.textContent = "Uploading…";

  try {
    status.textContent = "Starting video upload…";

    const result = await uploadVideoInChunks(file);

    // Generate thumbnail automatically
    const thumbnailUrl = generateThumbnail(result.secure_url);

    status.textContent = "Video uploaded. Saving video and thumbnail…";

    const { error } = await db.from("videos").insert([{
      title,
      video_url: result.secure_url,
      thumbnail_url: thumbnailUrl,
      category,
      series,
      module,
      description
    }]);

    if (error) {
      throw new Error(
        "Cloudinary upload succeeded, but database save failed: " + error.message
      );
    }

    status.textContent = "Success! Video and thumbnail saved.";

    form.reset();
    updateModuleOptions();

    await loadVideos();

  } catch (error) {
    console.error("Upload error:", error);
    status.textContent = "Upload error: " + error.message;

  } finally {
    button.disabled = false;
    button.textContent = "Upload Video";
  }
});
