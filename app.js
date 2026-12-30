const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Current year
const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Load published videos
async function loadVideos() {
  const videoList = document.getElementById("video-list");

  if (!videoList) return;

  videoList.textContent = "Loading videos...";

  const { data, error } = await db
    .from("videos")
    .select("id, title, video_url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    videoList.textContent = "Videos could not be loaded. Please try again.";
    console.error(error);
    return;
  }

  videoList.replaceChildren();

  if (!data || data.length === 0) {
    videoList.textContent = "No videos available yet.";
    return;
  }

  data.forEach((video) => {
    const item = document.createElement("div");
    item.className = "video-card";

    const heading = document.createElement("h3");
    heading.textContent = video.title;

    const player = document.createElement("video");
    player.controls = true;
    player.preload = "metadata";
    player.src = video.video_url;
    player.style.width = "100%";

    item.append(heading, player);
    videoList.appendChild(item);
  });
}

loadVideos();
