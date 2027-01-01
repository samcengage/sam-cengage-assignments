
const SUPABASE_URL = "https://usruhjpcxacoqezbcull.supabase.co";
const SUPABASE_KEY = "sb_publishable_vhcLThTm2b2i3Kmo6CCGfA_y_2baUpQ";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const titleElement = document.getElementById("video-title");
const player = document.getElementById("video-player");
const descriptionElement = document.getElementById("video-description");
const status = document.getElementById("watch-status");

document.getElementById("year").textContent =
  new Date().getFullYear();

function setMeta(name, content) {
  let element = document.querySelector(`meta[name="${name}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("name", name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setProperty(property, content) {
  let element = document.querySelector(
    `meta[property="${property}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setStructuredData(video) {
  let schema = document.getElementById("video-schema");

  if (!schema) {
    schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.id = "video-schema";
    document.head.appendChild(schema);
  }

  const pageUrl = window.location.href;
  const videoUrl = video.video_url;

  const videoData = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": video.title,
    "description": video.description ||
      `${video.category || "Assignment"} solution video on SAM Cengage Assignments.`,
    "thumbnailUrl": video.thumbnail_url || "",
    "contentUrl": videoUrl,
    "embedUrl": pageUrl,
    "url": pageUrl,
    "publisher": {
      "@type": "Organization",
      "name": "SAM Cengage Assignments",
      "url": "https://samcengage.github.io/sam-cengage-assignments/"
    }
  };

  schema.textContent = JSON.stringify(videoData);
}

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
      .select("*")
      .eq("id", videoId)
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error("Video not found.");

    const videoTitle = data.title || "Assignment Video";

    const videoDescription = data.description ||
      `${data.category || "Assignment"} solution video — watch ${videoTitle} on SAM Cengage Assignments.`;

    titleElement.textContent = videoTitle;
    descriptionElement.textContent = videoDescription;

    player.src = data.video_url;
    player.load();

    document.title = `${videoTitle} | SAM Cengage Assignments`;

    setMeta("description", videoDescription);
    setMeta("robots", "index, follow");

    setProperty("og:type", "video.other");
    setProperty("og:title", videoTitle);
    setProperty("og:description", videoDescription);
    setProperty("og:url", window.location.href);

    if (data.thumbnail_url) {
      setProperty("og:image", data.thumbnail_url);
    }

    setStructuredData(data);

    player.onerror = () => {
      status.textContent =
        "Video could not play. Please check the video URL.";
    };

    status.textContent = "";

  } catch (error) {
    console.error("Video loading error:", error);
    titleElement.textContent = "Unable to load video";
    status.textContent = error.message;
  }
}

loadVideo();
