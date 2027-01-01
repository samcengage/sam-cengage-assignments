
const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

const videoGrid = document.getElementById("video-grid");
const searchInput = document.getElementById("video-search");
const seriesFilter = document.getElementById("series-filter");
const moduleFilters = document.getElementById("module-filters");
const categoryButtons = [...document.querySelectorAll(".category-button")];
const seriesButtons = [...document.querySelectorAll("[data-series]")];
const subjectButtons = [...document.querySelectorAll("[data-category]")];
const showAllButton = document.getElementById("show-all");
const libraryTitle = document.getElementById("library-title");
const librarySubtitle = document.getElementById("library-subtitle");

let allVideos = [];
let selectedCategory = "All";
let selectedModule = "All";

function setCategory(category) {
  selectedCategory = category;
  selectedModule = "All";

  categoryButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === category
    );
  });

  if (libraryTitle) {
    libraryTitle.textContent =
      category === "All"
        ? "Latest Assignment Videos"
        : `${category} Assignment Videos`;
  }

  if (librarySubtitle) {
    librarySubtitle.textContent =
      category === "All"
        ? "Recently added lessons from the video library."
        : `Choose a module to explore ${category} videos.`;
  }

  renderVideos();

  document.getElementById("latest")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function renderModuleFilters(videos) {
  if (!moduleFilters) return;

  moduleFilters.replaceChildren();

  const modules = [...new Set(
    videos
      .filter(video =>
        selectedCategory === "All" ||
        (video.category || "Excel") === selectedCategory
      )
      .map(video => video.module)
      .filter(Boolean)
  )];

  modules.sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  if (!modules.length) return;

  const allButton = document.createElement("button");
  allButton.type = "button";
  allButton.className =
    `module-button${selectedModule === "All" ? " active" : ""}`;
  allButton.textContent = "All modules";

  allButton.addEventListener("click", () => {
    selectedModule = "All";
    renderVideos();
  });

  moduleFilters.appendChild(allButton);

  modules.forEach(moduleName => {
    const button = document.createElement("button");

    button.type = "button";
    button.className =
      `module-button${selectedModule === moduleName ? " active" : ""}`;

    button.textContent = moduleName;

    button.addEventListener("click", () => {
      selectedModule = moduleName;
      renderVideos();
    });

    moduleFilters.appendChild(button);
  });
}

function renderVideos() {
  if (!videoGrid) return;

  const term = (searchInput?.value || "").trim().toLowerCase();
  const selectedSeries = seriesFilter?.value || "All";

  const filtered = allVideos.filter(video => {
    const category = video.category || "Excel";

    const matchesCategory =
      selectedCategory === "All" ||
      category === selectedCategory;

    const matchesModule =
      selectedModule === "All" ||
      video.module === selectedModule;

    const matchesSeries =
      selectedSeries === "All" ||
      video.series === selectedSeries;

    const searchable = [
      video.title,
      video.description,
      category,
      video.series,
      video.module
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      matchesCategory &&
      matchesModule &&
      matchesSeries &&
      searchable.includes(term)
    );
  });

  renderModuleFilters(allVideos);
  videoGrid.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";

    const heading = document.createElement("h3");
    heading.textContent = allVideos.length
      ? "No matching videos found"
      : "Videos are coming soon";

    const paragraph = document.createElement("p");
    paragraph.textContent = allVideos.length
      ? "Try another subject, series, module or search term."
      : "Assignment videos will appear here after they are published.";

    empty.append(heading, paragraph);
    videoGrid.appendChild(empty);
    return;
  }

  filtered.forEach(video => {
    const card = document.createElement("article");
    card.className = "video-card";

    // Video player with uploaded thumbnail
    const player = document.createElement("video");

    player.controls = true;
    player.preload = "metadata";
    player.playsInline = true;
    player.src = video.video_url;

    if (video.thumbnail_url) {
      player.poster = video.thumbnail_url;
    }

    // Video information
    const body = document.createElement("div");
    body.className = "video-card-body";

    const meta = document.createElement("div");
    meta.className = "video-meta";

    [
      video.category || "Excel",
      video.module,
      video.series
    ]
      .filter(Boolean)
      .forEach(value => {
        const tag = document.createElement("span");
        tag.className = "video-tag";
        tag.textContent = value;
        meta.appendChild(tag);
      });

    const heading = document.createElement("h3");
    heading.textContent = video.title || "Untitled video";

    body.append(meta, heading);

    if (video.description) {
      const description = document.createElement("p");

      description.className = "video-description";
      description.textContent = video.description;

      body.appendChild(description);
    }

    const link = document.createElement("a");

    link.className = "button primary video-watch-link";
    link.textContent = "Open video ↗";
    link.href = video.video_url;
    link.target = "_blank";
    link.rel = "noopener";

    body.appendChild(link);

    card.append(player, body);
    videoGrid.appendChild(card);
  });
}

// Category buttons
categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    setCategory(button.dataset.category);
  });
});

subjectButtons.forEach(button => {
  button.addEventListener("click", () => {
    setCategory(button.dataset.category);
  });
});

// Book series buttons
seriesButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (seriesFilter) {
      seriesFilter.value = button.dataset.series;
    }

    selectedCategory = "All";
    selectedModule = "All";

    categoryButtons.forEach(item => {
      item.classList.toggle(
        "active",
        item.dataset.category === "All"
      );
    });

    if (libraryTitle) {
      libraryTitle.textContent = button.dataset.series;
    }

    if (librarySubtitle) {
      librarySubtitle.textContent = "Videos from this book series.";
    }

    renderVideos();

    document.getElementById("latest")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
});

// Search and series filter
searchInput?.addEventListener("input", renderVideos);
seriesFilter?.addEventListener("change", renderVideos);

// Show all videos
showAllButton?.addEventListener("click", () => {
  selectedCategory = "All";
  selectedModule = "All";

  if (seriesFilter) seriesFilter.value = "All";
  if (searchInput) searchInput.value = "";

  categoryButtons.forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.category === "All"
    );
  });

  if (libraryTitle) {
    libraryTitle.textContent = "Latest Assignment Videos";
  }

  if (librarySubtitle) {
    librarySubtitle.textContent =
      "Recently added lessons from the video library.";
  }

  renderVideos();
});

// Load videos from Supabase
async function loadVideos() {
  if (!videoGrid) return;

  videoGrid.textContent = "Loading assignment videos…";

  const { data, error } = await db
    .from("videos")
    .select(`
      id,
      title,
      video_url,
      thumbnail_url,
      category,
      series,
      module,
      description,
      created_at
    `)
    .order("created_at", {
      ascending: false
    });

  if (error) {
    console.error("Supabase error:", error);

    videoGrid.textContent =
      "Unable to load videos. Please refresh and try again.";

    return;
  }

  allVideos = data || [];
  renderVideos();
}

loadVideos();
