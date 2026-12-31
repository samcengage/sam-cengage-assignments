
const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const titleElement = document.getElementById("video-title");
const player = document.getElementById("video-player");
const description = document.getElementById("video-description");
const status = document.getElementById("watch-status");

document.getElementById("year").textContent =
  new Date().getFullYear();

async function loadVideo() {
  const params = new URLSearchParams(window.location.search);
  const videoId = params.get("id");

  if (!videoId) {
    titleElement.textContent = "Video not found";
    status.textContent = "No video ID was provided.";
    return;
  }

  status.textContent = "Loading video...";

  const { data, error } = await db
    .from("videos")
    .select("id, title, video_url, created_at")
    .eq("id", videoId)
    .maybeSingle();

  if (error || !data) {
    titleElement.textContent = "Video not found";
    status.textContent = "Unable to find this video.";
    return;
  }

  titleElement.textContent = data.title;

  player.src = data.video_url;

  player.setAttribute("aria-label", data.title);

  description.textContent =
    "Watch " + data.title +
    " on SAM Cengage Assignments.";

  document.title = data.title + " | SAM Cengage Assignments";

  status.textContent = "";

  // Add basic social sharing information
  const ogTitle = document.querySelector(
    'meta[property="og:title"]'
  );

  if (ogTitle) {
    ogTitle.setAttribute("content", data.title);
  }

  // Add canonical URL
  let canonical = document.querySelector('link[rel="canonical"]');

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }

  canonical.href = window.location.href;
}

loadVideo();
