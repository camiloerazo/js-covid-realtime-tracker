let covidChart = null; // so we can destroy it before redrawing

export default function renderGlobalCovidChart(data) {
    const ctx = document.getElementById("GlobalChart").getContext("2d");

    // Destroy previous chart to avoid duplicates
    if (covidChart) covidChart.destroy();

    covidChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Cases", "Deaths", "Recovered", "Active"],
            datasets: [{
                label: "Global COVID Stats",
                data: [
                    data.cases,
                    data.deaths,
                    data.recovered,
                    data.active
                ],
                backgroundColor: [
                    "rgba(54, 162, 235, 0.5)",   // Cases
                    "rgba(255, 99, 132, 0.5)",   // Deaths
                    "rgba(75, 192, 192, 0.5)",   // Recovered
                    "rgba(255, 206, 86, 0.5)"    // Active
                ],
                borderColor: [
                    "rgba(54, 162, 235, 1)",
                    "rgba(255, 99, 132, 1)",
                    "rgba(75, 192, 192, 1)",
                    "rgba(255, 206, 86, 1)"
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}
