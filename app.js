

  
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

// Load videos
async function loadVideos() {
  const videoGrid = document.getElementById("video-grid");

  if (!videoGrid) return;

  videoGrid.textContent = "Loading videos...";

  const { data, error } = await db
    .from("videos")
    .select("id, title, video_url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase error:", error);
    videoGrid.textContent =
      "Unable to load videos. Please try again later.";
    return;
  }

  videoGrid.replaceChildren();

  if (!data || data.length === 0) {
    const message = document.createElement("div");
    message.className = "empty-state";

    const heading = document.createElement("h3");
    heading.textContent = "Videos will appear here";

    const paragraph = document.createElement("p");
    paragraph.textContent =
      "We are adding assignment solution videos. Check back soon!";

    message.append(heading, paragraph);
    videoGrid.appendChild(message);
    return;
  }

  data.forEach((video) => {
    const card = document.createElement("article");
    card.className = "video-card";

    const player = document.createElement("video");
    player.controls = true;
    player.preload = "metadata";
    player.playsInline = true;
    player.src = video.video_url;

    const heading = document.createElement("h3");
    heading.textContent = video.title;

    const watchLink = document.createElement("a");
    watchLink.className = "button primary";
    watchLink.textContent = "Watch Video Page";
    watchLink.href =
      "video.html?id=" + encodeURIComponent(video.id);

    watchLink.style.margin = "0 14px 16px";

    card.append(player, heading, watchLink);
    videoGrid.appendChild(card);
  });
}

loadVideos();

    


