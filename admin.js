const form = document.getElementById("upload-form");
const list = document.getElementById("admin-list");
const entries = [];
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.getElementById("video-title").value.trim();
  const file = document.getElementById("video-file").files[0];
  if (!title || !file) return;
  const url = URL.createObjectURL(file);
  entries.push({title, url});
  render();
  form.reset();
});
function render() {
  list.innerHTML = "";
  if (!entries.length) {
    list.innerHTML = '<p class="muted">No videos added yet.</p>';
    return;
  }
  entries.forEach((entry, index) => {
    const item = document.createElement("div");
    item.className = "admin-item";
    const name = document.createElement("span");
    name.textContent = entry.title;
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      URL.revokeObjectURL(entries[index].url);
      entries.splice(index, 1);
      render();
    });
    item.append(name, remove);
    list.append(item);
  });
}
