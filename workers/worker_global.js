// worker_global.js

onmessage = function () {

    console.log("inside first worker")
    // Fetch global COVID stats
    fetch("https://disease.sh/v3/covid-19/all", {
        method: "GET",
        headers: {
            "accept": "application/json"
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Failed to fetch global data");
        }
        return response.json();
    })
    .then(data => {
        postMessage({ ok: true, data: data });
    })
    .catch(err => {
        postMessage({ ok: false, error: err.message });
    });
};
