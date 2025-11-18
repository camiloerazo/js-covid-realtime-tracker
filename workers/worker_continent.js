// workers/continentsWorker.js
const ENDPOINT = "https://disease.sh/v3/covid-19/continents";

async function fetchContinents() {
  try {
    const res = await fetch(ENDPOINT);
    const data = await res.json();

    postMessage({
      ok: true,
      data
    });

  } catch (err) {
    postMessage({
      ok: false,
      error: err.message
    });
  }
}

// initial fetch
fetchContinents();

// refresh every 30 seconds
setInterval(fetchContinents, 30000);
