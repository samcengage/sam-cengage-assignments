

const CLOUD_NAME = "w3ze5ezl";
const UPLOAD_PRESET = "sam_video_upload";

const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// HTML elements
const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const uploadSection = document.getElementById("upload-section");
const loginStatus = document.getElementById("login-status");

const form = document.getElementById("upload-form");
const list = document.getElementById("admin-list");
const status = document.getElementById("upload-status");
const logoutButton = document.getElementById("logout-button");

// Check HTML elements
if (
  !loginForm || !loginSection || !uploadSection ||
  !form || !list || !status || !logoutButton
) {
  console.error("Admin HTML elements are missing.");
}

// Show login
function showLogin() {
  loginSection.hidden = false;
  uploadSection.hidden = true;
}

// Show admin
function showAdmin() {
  loginSection.hidden = true;
  uploadSection.hidden = false;
  loadVideos();
}

// LOGIN
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginStatus.textContent = "Logging in...";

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

// LOGOUT
logoutButton.addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    status.textContent = error.message;
    return;
  }

  showLogin();
});

// CHECK EXISTING LOGIN
async function checkLogin() {
  const { data, error } = await db.auth.getSession();

  if (error) {
    showLogin();
    return;
  }

  if (data.session) {
    showAdmin();
  } else {
    showLogin();
  }
}

checkLogin();

// LOAD VIDEOS
async function loadVideos() {
  list.textContent = "Loading videos...";

  const { data, error } = await db
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Could not load videos: " + error.message;
    return;
  }

  list.replaceChildren();

  data.forEach((video) => {
    const item = document.createElement("div");
    const heading = document.createElement("h3");
    const link = document.createElement("a");

    heading.textContent =
      `${video.title} (${video.category || "Excel"})`;

    link.href = video.video_url;
    link.textContent = "Watch video";
    link.target = "_blank";
    link.rel = "noopener";

    item.append(heading, link);
    list.appendChild(item);
  });

  if (data.length === 0) {
    list.textContent = "No videos uploaded yet.";
  }
}

// CHUNK SIZE: 6 MB
const CHUNK_SIZE = 6 * 1024 * 1024;

// CLOUDINARY LARGE VIDEO UPLOAD
async function uploadVideoInChunks(file) {

  const uploadId = crypto.randomUUID();

  const url =
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`;

  let start = 0;
  let result = null;
  let chunkNumber = 0;

  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

  while (start < file.size) {

    const end = Math.min(
      start + CHUNK_SIZE,
      file.size
    ) - 1;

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
          "Content-Range":
            `bytes ${start}-${end}/${file.size}`
        },

        body: uploadData
      });

    } catch (error) {

      throw new Error(
        `Connection failed at part ${chunkNumber}. Check your internet connection.`
      );

    }

    let data;

    try {
      data = await response.json();
    } catch (error) {
      throw new Error("Invalid response from Cloudinary.");
    }

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
        `Cloudinary upload failed at part ${chunkNumber}.`
      );
    }

    if (data.done === true) {
      result = data;
    }

    start = end + 1;
  }

  if (!result || !result.secure_url) {
    throw new Error(
      "Cloudinary did not confirm the completed video upload."
    );
  }

  return result;
}

// UPLOAD VIDEO
form.addEventListener("submit", async (event) => {

  event.preventDefault();

  const title =
    document.getElementById("video-title").value.trim();

  const file =
    document.getElementById("video-file").files[0];

  const category =
    document.getElementById("video-category").value;

  if (!title || !file || !category) {
    status.textContent =
      "Please enter title and select video and category.";
    return;
  }

  if (!file.type.startsWith("video/")) {
    status.textContent = "Please select a valid video.";
    return;
  }

  const button =
    form.querySelector('button[type="submit"]');

  button.disabled = true;
  button.textContent = "Uploading...";

  try {

    status.textContent = "Starting video upload...";

    const result = await uploadVideoInChunks(file);

    status.textContent =
      "Video uploaded! Saving to database...";

    const { error } = await db
      .from("videos")
      .insert([
        {
          title: title,
          video_url: result.secure_url,
          category: category
        }
      ]);

    if (error) {
      throw new Error(
        "Cloudinary upload successful, but database save failed: " +
        error.message
      );
    }

    status.textContent =
      "Success! Video uploaded and published.";

    form.reset();

    await loadVideos();

  } catch (error) {

    console.error("Upload error:", error);

    status.textContent =
      "Upload error: " + error.message;

  } finally {

    button.disabled = false;
    button.textContent = "Upload Video";

  }

});

  
    
  
 
     
      

