self.onmessage = async (event) => {

    console.log("second worker called")

    const { type, country } = event.data;

    if (type !== "loadCountry") return;

    try {
        const url = `https://disease.sh/v3/covid-19/countries/${country}`;

        const response = await fetch(url);
        if (!response.ok) {
            self.postMessage({
                ok: false,
                error: `HTTP ${response.status}: Could not fetch country data`
            });
            return;
        }

        const data = await response.json();

        self.postMessage({
            ok: true,
            data
        });

    } catch (err) {
        self.postMessage({
            ok: false,
            error: err.message
        });
    }
};
