// dashboard.js
import store from "./src/store.js";
import  setUser  from "./src/features/auth/authSlice.js";
import loginService from "./api/auth/LoginService.js";
import { setGlobalData, setGlobalError } from "./src/features/auth/globalSlice.js";
import renderGlobalCovidChart from "./globalChart.js";
import {CovidAPI} from "./facade/covidFacade.js"
import {removeCountry} from "./src/features/auth/watchlistSlice.js";

import { ActivePercentageStrategy } from "./strategy/ActivePercentageStrategy.js";
import { HighestCasesStrategy } from "./strategy/HighestCasesStrategy.js";
import { AnalysisContext } from "./strategy/AnalysisContext.js";




store.subscribe(() => {
  console.log("Redux changed → re-rendering watchlist");
  renderWatchlist();
});

store.subscribe(() => {
  renderContinents();
});

CovidAPI.getContinentStats();

console.log(store.getState().auth);

// We load users

async function loadUsers() {
    const result = await loginService.fetchUsers();

    if (!result.ok) {
        console.error("Error fetching users:", result.message);
        return;
    }

    const users = result.data.data; // the array inside "data"
    const container = document.getElementById("usersList");

    users.forEach(user => {
        const card = document.createElement("div");
        card.style.border = "1px solid #ccc";
        card.style.padding = "12px";
        card.style.borderRadius = "8px";
        card.style.display = "flex";
        card.style.flexDirection = "column";
        card.style.alignItems = "center";
        card.style.background = "#f8f8f8";

        card.innerHTML = `
            <img src="${user.avatar}" alt="${user.first_name}" 
                 style="width: 80px; height: 80px; border-radius: 50%; margin-bottom: 10px;">
            <h3 style="margin: 4px 0;">${user.first_name} ${user.last_name}</h3>
            <p style="margin: 4px 0; color: #555;">${user.email}</p>
        `;

        container.appendChild(card);
    });
}

loadUsers();

// First worker
CovidAPI.getGlobalStats();

// Second worker

//CovidAPI.getCountryStats("Colombia");



/* -------------------------------------------------------
   4) WATCHLIST LOGIC (UI ONLY FOR NOW)
--------------------------------------------------------*/

// DOM references
const watchlistBody = document.getElementById("watchlist-body");
const addCountryBtn = document.getElementById("addCountryBtn");
const countryInput = document.getElementById("country-input");

// Add country to watchlist
addCountryBtn.addEventListener("click", () => {
  const country = countryInput.value.trim();

  if (!country) return alert("Type a country name.");

  CovidAPI.getCountryStats(country);
  countryInput.value = "";

  renderWatchlist();
});


// Render watchlist table
function renderWatchlist() {
  const allCountries = store.getState().watchlist.items;

  // Clear table
  watchlistBody.innerHTML = "";

  // For each country in Redux:
  Object.keys(allCountries).forEach(country => {
    const data = allCountries[country];

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${country}</td>
      
      <td><img src="${data?.countryInfo?.flag || ""}" width="40"/></td>
      <td>${data?.cases ?? "loading..."}</td>
      <td>${data?.todayCases ?? "loading..."}</td>
      <td>${data?.deaths ?? "loading..."}</td>
      <td>${data?.recovered ?? "loading..."}</td>
      <td>${data?.active ?? "loading..."}</td>
      <td>${data?.population ?? "loading..."}</td>

      <td><button data-country="${country}" class="remove-btn">Remove</button></td>
    `;

    watchlistBody.appendChild(row);
  });

  // Remove button logic
  document.querySelectorAll(".remove-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      store.dispatch(removeCountry(btn.dataset.country));
    });
  });
}



/* -------------------------------------------------------
   5) GLOBAL STATS + HISTORICAL DATA (PLACEHOLDERS)
--------------------------------------------------------*/

function renderContinents() {
  const state = store.getState();
  const continents = state.continents.items;   // ← FIXED
  const updated = state.continents.lastUpdated;

  const tbody = document.getElementById("continents-body");
  const updatedText = document.getElementById("continents-updated");

  // Empty table
  tbody.innerHTML = "";

  // If still loading
  if (state.continents.loading) {
    tbody.innerHTML = `<tr><td colspan="7">Loading...</td></tr>`;
    return;
  }

  // If error
  if (state.continents.error) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:red;">${state.continents.error}</td></tr>`;
    return;
  }

  // Render rows
  continents.forEach(c => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${c.continent}</td>
      <td>${c.cases?.toLocaleString()}</td>
      <td>${c.todayCases?.toLocaleString()}</td>
      <td>${c.deaths?.toLocaleString()}</td>
      <td>${c.recovered?.toLocaleString()}</td>
      <td>${c.active?.toLocaleString()}</td>
      <td>${c.population?.toLocaleString()}</td>
    `;

    tbody.appendChild(row);
  });

  // Update "last updated"
  if (updated) {
    updatedText.innerHTML = `Last update: ${new Date(updated).toLocaleTimeString()} <span style="color:green;">●</span>`;
  }
}

// Strategy -------------------------------------------------
let analysisChart = null;

document.getElementById("btnStrategy1").onclick = () => {
  runMyStrategy("activePercentage");
};

document.getElementById("btnStrategy2").onclick = () => {
  runMyStrategy("highestCases");
};

const context = new AnalysisContext(null);

export function runMyStrategy(strategyName) {
  let strategy = null;

  switch (strategyName) {
    case "activePercentage":
      strategy = new ActivePercentageStrategy();
      break;

    case "highestCases":
      strategy = new HighestCasesStrategy();
      break;

    default:
      console.error("Unknown strategy:", strategyName);
      return;
  }

  context.setStrategy(strategy);

  const state = store.getState();


  const result = context.execute(state.continents.items);

  // Normalize result into chart-friendly format
  const chartData = prepareForChart(strategyName, result);

  renderAnalysisChart(chartData);
  renderRaw(result);

  document.getElementById("analysis-status").textContent =
    "Showing strategy: " + strategyName;
}
function prepareForChart(name, result) {
  if (!result) return [];

  // Strategy 1 → ActivePercentageStrategy
  if (name === "activePercentage") {
    return result.map(item => ({
      label: item.continent,
      value: item.activePercentage
    }));
  }

  // Strategy 2 → HighestCasesStrategy
  if (name === "highestCases") {
    return [
      {
        label: result.continent,
        value: result.cases
      }
    ];
  }

  return [];
}

function renderAnalysisChart(result) {
  if (!result) return;

  const ctx = document.getElementById("analysisChart").getContext("2d");

  if (analysisChart) analysisChart.destroy();

  const labels = result.map(r => r.label || r.continent);
  const values = result.map(r => r.value);

  analysisChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Analysis Output",
          data: values,
          borderWidth: 2
        }
      ]
    },
    options: {
      plugins: {
        legend: { display: false }
      }
    }
  });
}

function renderRaw(result) {
  const raw = document.getElementById("analysisRaw");
  raw.style.display = "block";
  raw.textContent = JSON.stringify(result, null, 2);
}

console.log("Dashboard initialized.");
