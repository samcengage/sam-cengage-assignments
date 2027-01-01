
   

const CLOUD_NAME = "w3ze5ezl";
const UPLOAD_PRESET = "sam_video_upload";

const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const uploadSection = document.getElementById("upload-section");
const loginStatus = document.getElementById("login-status");

const form = document.getElementById("upload-form");
const list = document.getElementById("admin-list");
const status = document.getElementById("upload-status");
const logoutButton = document.getElementById("logout-button");

function showLogin() {
  loginSection.hidden = false;
  uploadSection.hidden = true;
}

function showAdmin() {
  loginSection.hidden = true;
  uploadSection.hidden = false;
  loadVideos();
}

// Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginStatus.textContent = "Logging in...";

  const email = document.getElementById("admin-email").value.trim();
  const password = document.getElementById("admin-password").value;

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
});

// Logout
logoutButton.addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    status.textContent = error.message;
    return;
  }

  showLogin();
});

// Check existing login
db.auth.getSession().then(({ data }) => {
  if (data.session) {
    showAdmin();
  } else {
    showLogin();
  }
});

// Load videos from Supabase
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

    heading.textContent = `${video.title} (${video.category || "Excel"})`;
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

// Upload video
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = document.getElementById("video-title").value.trim();
  const file = document.getElementById("video-file").files[0];
  const category = document.getElementById("video-category").value;

  if (!title || !file || !category) {
    status.textContent = "Enter title and select a video.";
    return;
  }

  if (!file.type.startsWith("video/")) {
    status.textContent = "Please select a valid video.";
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Uploading...";
  status.textContent = "Uploading video to Cloudinary...";

  try {
    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append("upload_preset", UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
      {
        method: "POST",
        body: uploadData
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error?.message || "Cloudinary upload failed");
    }

    status.textContent = "Video uploaded. Saving to database...";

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
        "Video reached Cloudinary, but database save failed: " +
        error.message
      );
    }

    status.textContent = "Video uploaded and published successfully!";

    form.reset();
    await loadVideos();

  } catch (error) {
    status.textContent = "Upload error: " + error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Upload Video";
  }
});
   
 
     
      

