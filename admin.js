
const CLOUD_NAME = "w3ze5ezl";
const UPLOAD_PRESET = "sam_video_upload";

const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginSection = document.getElementById("login-section");
const uploadSection = document.getElementById("upload-section");
const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const uploadForm = document.getElementById("upload-form");
const uploadStatus = document.getElementById("upload-status");
const adminList = document.getElementById("admin-list");

const thumbnailInput = document.getElementById("video-thumbnail");
const thumbnailPreview = document.getElementById("thumbnail-preview");
const categoryInput = document.getElementById("video-category");
const moduleInput = document.getElementById("video-module");

const CHUNK_SIZE = 6 * 1024 * 1024;
const MAX_VIDEO_SIZE = 500 * 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function showAdmin() {
  loginSection.hidden = true;
  uploadSection.hidden = false;
  loadVideos();
}

function showLogin() {
  loginSection.hidden = false;
  uploadSection.hidden = true;
}

// Generate module/project options
function updateModules() {
  const category = categoryInput.value;
  const label = category === "Capstone Projects"
    ? "Project"
    : "Module";

  moduleInput.innerHTML =
    '<option value="">Select module</option>';

  for (let i = 1; i <= 30; i++) {
    const option = document.createElement("option");
    const number = String(i).padStart(2, "0");

    option.value = `${label} ${number}`;
    option.textContent = `${label} ${number}`;

    moduleInput.appendChild(option);
  }
}

categoryInput.addEventListener("change", updateModules);

// Thumbnail preview
thumbnailInput.addEventListener("change", () => {
  const file = thumbnailInput.files[0];

  if (!file) {
    thumbnailPreview.hidden = true;
    return;
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    alert("Please select JPG, PNG or WebP image.");
    thumbnailInput.value = "";
    thumbnailPreview.hidden = true;
    return;
  }

  if (file.size > MAX_IMAGE_SIZE) {
    alert("Thumbnail must be smaller than 10 MB.");
    thumbnailInput.value = "";
    thumbnailPreview.hidden = true;
    return;
  }

  thumbnailPreview.src = URL.createObjectURL(file);
  thumbnailPreview.hidden = false;
});

// Admin login
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  loginStatus.textContent = "Logging in...";

  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginStatus.textContent = error.message;
    return;
  }

  loginStatus.textContent = "Login successful!";
  showAdmin();
});

// Logout
document.getElementById("logout-button")
  .addEventListener("click", async () => {
    await db.auth.signOut();
    showLogin();
  });

// Upload thumbnail to Cloudinary
async function uploadThumbnail(file) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error?.message || "Thumbnail upload failed.");
  }

  return result.secure_url;
}

// Upload large video in chunks
async function uploadVideo(file) {
  const uploadId = crypto.randomUUID();
  const totalSize = file.size;

  let start = 0;
  let result = null;

  while (start < totalSize) {
    const end = Math.min(
      start + CHUNK_SIZE,
      totalSize
    );

    const chunk = file.slice(start, end);
    const formData = new FormData();

    formData.append("file", chunk);
    formData.append("upload_preset", UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
      {
        method: "POST",
        headers: {
          "X-Unique-Upload-Id": uploadId,
          "Content-Range": `bytes ${start}-${end - 1}/${totalSize}`
        },
        body: formData
      }
    );

    result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error?.message || "Video upload failed."
      );
    }

    start = end;

    const progress = Math.round(
      (start / totalSize) * 100
    );

    uploadStatus.textContent =
      `Uploading video: ${progress}%`;
  }

  return result.secure_url;
}

// Upload form
uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = document.getElementById("video-title").value.trim();
  const series = document.getElementById("video-series").value;
  const category = categoryInput.value;
  const module = moduleInput.value;
  const description = document.getElementById("video-description").value.trim();

  const thumbnailFile = thumbnailInput.files[0];
  const videoFile = document.getElementById("video-file").files[0];

  if (!thumbnailFile || !videoFile) {
    uploadStatus.textContent =
      "Please select both thumbnail and video.";
    return;
  }

  if (videoFile.size > MAX_VIDEO_SIZE) {
    uploadStatus.textContent =
      "Video must be smaller than 500 MB.";
    return;
  }

  if (thumbnailFile.size > MAX_IMAGE_SIZE) {
    uploadStatus.textContent =
      "Thumbnail must be smaller than 10 MB.";
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(thumbnailFile.type)) {
    uploadStatus.textContent =
      "Only JPG, PNG and WebP thumbnails are supported.";
    return;
  }

  if (!videoFile.type.startsWith("video/")) {
    uploadStatus.textContent =
      "Please select a valid video file.";
    return;
  }

  const { data: sessionData } = await db.auth.getSession();

  if (!sessionData.session) {
    uploadStatus.textContent =
      "Please login again.";
    showLogin();
    return;
  }

  const submitButton = uploadForm.querySelector(
    'button[type="submit"]'
  );

  submitButton.disabled = true;

  try {
    uploadStatus.textContent = "Uploading thumbnail...";

    const thumbnailUrl = await uploadThumbnail(thumbnailFile);

    uploadStatus.textContent = "Thumbnail uploaded. Starting video...";

    const videoUrl = await uploadVideo(videoFile);

    uploadStatus.textContent = "Saving video information...";

    const { error } = await db
      .from("videos")
      .insert([{
        title,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        category,
        series,
        module,
        description
      }]);

    if (error) {
      throw error;
    }

    uploadStatus.textContent =
      "Success! Video and thumbnail uploaded.";

    uploadForm.reset();
    thumbnailPreview.hidden = true;
    moduleInput.innerHTML =
      '<option value="">Select module</option>';

    await loadVideos();

  } catch (error) {
    console.error(error);

    uploadStatus.textContent =
      "Upload issue: " + error.message;

  } finally {
    submitButton.disabled = false;
  }
});

// Load uploaded videos
async function loadVideos() {
  adminList.textContent = "Loading videos...";

  const { data, error } = await db
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    adminList.textContent = error.message;
    return;
  }

  if (!data || data.length === 0) {
    adminList.textContent = "No videos uploaded yet.";
    return;
  }

  adminList.innerHTML = data.map(video => `
    <div class="admin-video-item">
      ${video.thumbnail_url ? `
        <img
          src="${escapeHTML(video.thumbnail_url)}"
          alt="Video thumbnail"
          style="width:180px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;"
        >
      ` : ""}

      <h3>${escapeHTML(video.title)}</h3>

      <p>
        ${escapeHTML(video.series || "")} |
        ${escapeHTML(video.category || "")} |
        ${escapeHTML(video.module || "")}
      </p>

      <a href="${escapeHTML(video.video_url)}" target="_blank" rel="noopener">
        Watch Video ↗
      </a>
    </div>
  `).join("");
}

// Escape database text before displaying HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Check existing login session
async function checkLogin() {
  const { data } = await db.auth.getSession();

  if (data.session) {
    showAdmin();
  } else {
    showLogin();
  }
}

checkLogin();
