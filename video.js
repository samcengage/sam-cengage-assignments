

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
    status.textContent = "Video ID is missing.";
    return;
  }

  status.textContent = "Loading video...";

  try {
    const { data, error } = await db
      .from("videos")
      .select("id, title, video_url, category")
      .eq("id", videoId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("Video not found in database.");
    }

    titleElement.textContent = data.title;
    description.textContent =
      (data.category || "Excel") + " assignment video — watch " + data.title + " on SAM Cengage Assignments.";

    player.src = data.video_url;
    player.load();

    player.onerror = () => {
      status.textContent =
        "Video could not play. Please check the video URL.";
    };

    status.textContent = "";

    document.title =
      data.title + " | SAM Cengage Assignments";

  } catch (error) {
    console.error("Video loading error:", error);

    titleElement.textContent = "Unable to load video";
    status.textContent = error.message;
  }
}

loadVideo();
