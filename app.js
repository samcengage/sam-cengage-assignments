const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

const videoGrid = document.getElementById("video-grid");
const searchInput = document.getElementById("video-search");
const categoryButtons = [...document.querySelectorAll(".category-button")];
let allVideos = [];
let selectedCategory = "All";

function renderVideos() {
  if (!videoGrid) return;
  const term = (searchInput?.value || "").trim().toLowerCase();
  const filtered = allVideos.filter(video => {
    const category = video.category || "Excel";
    const matchesCategory = selectedCategory === "All" || category === selectedCategory;
    const matchesSearch = `${video.title} ${category}`.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  videoGrid.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const heading = document.createElement("h3");
    heading.textContent = allVideos.length ? "No matching videos found" : "Videos will appear here";
    const paragraph = document.createElement("p");
    paragraph.textContent = allVideos.length ? "Try another search or category." : "We are adding assignment solution videos. Check back soon!";
    empty.append(heading, paragraph);
    videoGrid.appendChild(empty);
    return;
  }

  filtered.forEach(video => {
    const card = document.createElement("article");
    card.className = "video-card";
    const player = document.createElement("video");
    player.controls = true;
    player.preload = "metadata";
    player.playsInline = true;
    player.src = video.video_url;
    const category = document.createElement("span");
    category.className = "video-category";
    category.textContent = video.category || "Excel";
    const heading = document.createElement("h3");
    heading.textContent = video.title;
    const link = document.createElement("a");
    link.className = "button primary video-watch-link";
    link.textContent = "Watch Video Page";
    link.href = "video.html?id=" + encodeURIComponent(video.id);
    card.append(player, category, heading, link);
    videoGrid.appendChild(card);
  });
}

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    categoryButtons.forEach(item => item.classList.toggle("active", item === button));
    renderVideos();
  });
});
searchInput?.addEventListener("input", renderVideos);

async function loadVideos() {
  if (!videoGrid) return;
  videoGrid.textContent = "Loading videos...";
  const { data, error } = await db.from("videos")
    .select("id, title, video_url, category, created_at")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Supabase error:", error);
    videoGrid.textContent = "Unable to load videos. Please try again later.";
    return;
  }
  allVideos = data || [];
  renderVideos();
}
loadVideos();
