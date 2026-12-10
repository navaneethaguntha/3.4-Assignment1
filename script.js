const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");

function setLoading(isLoading) {
  if (isLoading) {
    statusEl.textContent = "Searching…";
    resultsEl.innerHTML = `
      <div class="skeleton-card"></div>
      <div class="skeleton-card"></div>
      <div class="skeleton-card"></div>
    `;
  } else {
    resultsEl.innerHTML = "";
  }
}

function renderResults(items, query) {
  statusEl.textContent = `Showing ${items.length} results for "${query}".`;
  resultsEl.innerHTML = items
    .map((item) => {
      const title = item.title.replace(/^File:/, "");
      const imgUrl = item.imageinfo?.[0]?.thumburl || item.imageinfo?.[0]?.url;
      if (!imgUrl) return "";

      return `
        <article class="result-card fade-in">
          <img src="${imgUrl}" alt="${title}" loading="lazy" />
          <p>${title}</p>
        </article>
      `;
    })
    .join("");
}

async function searchImages(query) {
  const endpoint =
    "https://commons.wikimedia.org/w/api.php" +
    `?action=query&generator=search&gsrsearch=${encodeURIComponent("File:" + query)}` +
    "&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*";

  setLoading(true);

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    const items = pages.filter((page) => page.imageinfo && page.imageinfo.length > 0);

    setLoading(false);

    if (items.length === 0) {
      statusEl.textContent = "No results for that word. Try another search.";
      return;
    }

    renderResults(items, query);
  } catch (error) {
    setLoading(false);
    statusEl.textContent = "Something went wrong. Please try again.";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;
  searchImages(query);
});