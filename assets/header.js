// Keep the last good count if the public API is unavailable or rate limited.
const link = document.querySelector('.btn-github');
const count = link.querySelector('[data-stars]');
const starLabel = link.getAttribute('aria-label');
const repo = new URL(link.href).pathname;
const cacheKey = 'stars:' + repo;
function showStars(value) {
  count.textContent = value.toLocaleString('en-US', { notation: value >= 1000 ? 'compact' : 'standard', maximumFractionDigits: 1 });
  link.setAttribute('aria-label', starLabel.replace(/\d+/, String(value)));
}
async function updateStars() {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    if (Number.isSafeInteger(saved?.value) && saved.value >= 0) {
      showStars(saved.value);
      if (Date.now() - saved.time < 15 * 60 * 1000) return;
    }
  } catch {}
  try {
    const response = await fetch('https://api.github.com/repos' + repo, {
      referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return;
    const { stargazers_count: value } = await response.json();
    if (!Number.isSafeInteger(value) || value < 0) return;
    showStars(value);
    localStorage.setItem(cacheKey, JSON.stringify({ value, time: Date.now() }));
  } catch { /* The static count or the previous reading remains visible. */ }
}
updateStars();
