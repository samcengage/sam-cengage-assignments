

  
    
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
    message.innerHTML = `
      <div class="empty-icon">▶</div>
      <h3>Videos will appear here</h3>
      <p>We are adding assignment solution videos. Check back soon!</p>
    `;

    videoGrid.appendChild(message);
    return;
  }

  data.forEach((video) => {
    const card = document.createElement("div");
    card.className = "video-card";

    const heading = document.createElement("h3");
    heading.textContent = video.title;

    const player = document.createElement("video");
    player.controls = true;
    player.preload = "metadata";
    player.playsInline = true;
    player.src = video.video_url;
    player.style.width = "100%";

    card.appendChild(player);
    card.appendChild(heading);

    videoGrid.appendChild(card);
  });
}

loadVideos();
