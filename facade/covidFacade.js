import store from "../src/store.js";
import renderGlobalCovidChart from "../globalChart.js";
import { setGlobalData, setGlobalError } from "../src/features/auth/globalSlice.js";
import { addOrUpdateCountry,removeCountry,clearWatchlist} from "../src/features/auth/watchlistSlice.js";
import { setContinents, setContinentsError } from "../src/features/auth/continentsSlice.js";



class CovidFacade {
    constructor() {
        this.workerGlobal = new Worker("../workers/worker_global.js");
        this.workerCountry = new Worker("../workers/worker_country.js");
        this.workerContinent = new Worker("../workers/worker_continent.js");
        
        this.workerCountry.onmessage = (event) => {
        if (!event.data.ok) {
            console.error("Worker error:", event.data.error);
            return;
        }

        const data = event.data.data;
        const realCountry = data.country;

        store.dispatch(addOrUpdateCountry({
            country: realCountry,
            data
        }));

        console.log("Updated watchlist:", store.getState().watchlist.items);
    };

    this.workerContinent.onmessage = (event) => {
            if (!event.data.ok) {
                console.error("Continent worker error:", event.data.error);
                store.dispatch(setContinentsError(event.data.error));
                return;
            }

            const continents = event.data.data;

            // This is the entire array returned by the API
            store.dispatch(setContinents(continents));

            console.log("Continents updated:", continents);
        };
    
    }

    getGlobalStats() {
        console.log("inide getglobalstats")
        this.workerGlobal.onmessage = (event) => {
            if (!event.data.ok) {
        console.error("Worker error:", event.data.error);
        store.dispatch(setGlobalError(event.data.error))
        return;
    }

    console.log("Global COVID data:", event.data.data);

    // You can update UI here (total cases, total deaths, etc.)
    const div = document.getElementById("covidGlobalStats");

    div.innerHTML = `
        <h2>Global COVID Statistics</h2>
        <p><strong>Cases:</strong> ${event.data.data.cases}</p>
        <p><strong>Deaths:</strong> ${event.data.data.deaths}</p>
        <p><strong>Recovered:</strong> ${event.data.data.recovered}</p>
        <p><strong>Active:</strong> ${event.data.data.active}</p>
        <p><strong>Critical:</strong> ${event.data.data.critical}</p>
        <p><strong>Today Cases:</strong> ${event.data.data.todayCases}</p>
        <p><strong>Today Deaths:</strong> ${event.data.data.todayDeaths}</p>
        <p><strong>Today Recovered:</strong> ${event.data.data.todayRecovered}</p>
        <p><strong>Tests:</strong> ${event.data.data.tests}</p>
        <p><strong>Population:</strong> ${event.data.data.population}</p>
        <p><strong>Cases Per One Million:</strong> ${event.data.data.casesPerOneMillion}</p>
        <p><strong>Deaths Per One Million:</strong> ${event.data.data.deathsPerOneMillion}</p>
        <p><strong>Recovered Per One Million:</strong> ${event.data.data.recoveredPerOneMillion}</p>
        <p><strong>Tests Per One Million:</strong> ${event.data.data.testsPerOneMillion}</p>
        <p><strong>Affected Countries:</strong> ${event.data.data.affectedCountries}</p>
        <p><strong>Updated:</strong> ${new Date(event.data.data.updated).toLocaleString()}</p>
        `;
        store.dispatch(setGlobalData(event.data.data))
        renderGlobalCovidChart(event.data.data);
        };

        this.workerGlobal.postMessage({ type: "load" });
    }
    getCountryStats(country) {
        console.log("Fetching stats for:", country);

        this.workerCountry.postMessage({
            type: "loadCountry",
            country
        });
    }

    getContinentStats() {
        this.workerContinent.postMessage({ type: "loadContinents" });
    }
}

export const CovidAPI = new CovidFacade();
