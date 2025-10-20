const directionsMap = {
    north: "north",
    south: "south",
    east: "east",
    west: "west",
    northeast: "north_east",
    northwest: "north_west",
    southwest: "south_west",
    southeast: "south_east"
};

export default class GUI {
    constructor(todayCountry, countriesList) {
        this.game = null;
        this.attempts = 0;
        this.todayCountry = todayCountry;
        this.countriesList = countriesList;

        this.countryInput = document.getElementById("country-input");
        this.guessButton = document.getElementById("guess");
    }

    createDatalist() {
        let datalist = document.querySelector("datalist");
        this.countriesList.forEach(country => {
            let option = document.createElement("option");
            option.textContent = country.name.common;
            // option.value = country.cioc;
            option.value = country.name.common;
            datalist.appendChild(option);
        });

    }

    registerEvents() {
        this.guessButton.onclick = () => this.handleGuess();
        console.log(this.todayCountry.name.common);
    }

    showMessage(message) {
        let messageField = document.getElementById("message");

        if (message === null) {
            // console.log(message);
            messageField.textContent = `Attempt ${this.attempts}/6`;
            return;
        }
        messageField.textContent = message;
    }

    handleGuess() {
        const userGuess = this.countryInput.value;
        const userGuessObj = this.findCountryByName(userGuess);

        // console.log(this.todayCountry);
        // console.log(userGuessObj)

        if (userGuessObj === undefined) {
            this.showMessage(`${userGuess} is not a valid country`);
            return;
        }

        if (userGuessObj.name.common === this.todayCountry.name.common) {
            this.showInfo(userGuessObj);
            this.showMessage("Congratulations!");
            this.endOfGame();
        } else if (this.attempts >= 5) {
            this.showMessage("Game Over");
            this.showInfo(userGuessObj);
            this.showInfo(this.todayCountry);
            this.endOfGame();
        } else {
            ++this.attempts;
            this.showMessage(null);
            this.showInfo(userGuessObj);
        }

    }

    findCountryByName(countryInput) {
        return this.countriesList.find(
            country => country.name.common.toLowerCase() === countryInput.toLowerCase()
        );
    }

    showInfo(userGuess) {
        let tbody = document.querySelector("tbody");
        let tr = tbody.insertRow();

        let name = tr.insertCell();
        let nameData = this.handleName(userGuess);
        name.textContent = nameData.name;
        name.style.backgroundColor = nameData.backgroundColor;


        let hemisphere = tr.insertCell();
        let hemisphereData = this.handleHemisphere(userGuess);
        hemisphere.textContent = hemisphereData.hemisphere;
        hemisphere.style.backgroundColor = hemisphereData.backgroundColor;

        let continent = tr.insertCell();
        let continentData = this.handleContinent(userGuess);
        continent.textContent = continentData.continent;
        continent.style.backgroundColor = continentData.backgroundColor;

        let population = tr.insertCell();
        const populationData = this.handlePopulation(userGuess);
        const span = document.createElement("span");
        span.className = "material-symbols-outlined";
        span.textContent = populationData.icon;

        population.appendChild(document.createTextNode(populationData.population + " "));
        population.appendChild(span);
        population.style.backgroundColor = populationData.backgroundColor;


        let coordinates = tr.insertCell();
        const coordinatesData = this.handleCoordinates(userGuess);
        const coordinatesSpan = document.createElement("span");
        coordinatesSpan.className = "material-symbols-outlined";
        coordinatesSpan.textContent = coordinatesData.icon;
        coordinates.appendChild(document.createTextNode(coordinatesData.coordinates + " "));
        coordinates.appendChild(coordinatesSpan);
        coordinates.style.backgroundColor = "var(--blue)";
    }

    handleName(userGuess){
        const name = userGuess.name.common;
        const todayCountryName = this.todayCountry.name.common;
        const backgroundColor = name === todayCountryName ? "var(--green)" : "var(--red)";

        return {
            name, 
            backgroundColor
        }

    }


    handleHemisphere(userGuess) {
        const lat1 = this.todayCountry.latlng[0];
        const lat2 = userGuess.latlng[0];
        const hemisphere = lat2 >= 0 ? "North" : "South";
        const todayHemisphere = lat1 >= 0 ? "North" : "South";
        // console.log(lat1);
        // console.log(lat2);
        let backgroundColor = hemisphere === todayHemisphere ? "var(--green)" : "var(--red)";

        return {
            hemisphere,
            backgroundColor
        }

    }

    handleContinent(userGuess) {
        const continent = userGuess.continents;
        const todayCountryContinent = this.todayCountry.continents;
        // console.log(typeof(continent));
        // console.log(typeof(todayCountryContinent));

        let backgroundColor = continent[0] === todayCountryContinent[0] ? "var(--green)" : "var(--red)";

        return {
            continent,
            backgroundColor
        };

    }

    handlePopulation(userGuess) {
        const population = userGuess.population;
        const todayCountryPopulation = this.todayCountry.population;
        const diff = Math.abs(todayCountryPopulation - population);
        const percent = (diff / todayCountryPopulation) * 100;
        const backgroundColor = percent <= 20 ? "var(--green)" : percent <= 40 ? "var(--yellow)" : "var(--red)"

        const icon = population < todayCountryPopulation ? "arrow_drop_down" : population > todayCountryPopulation ? "arrow_drop_up" : "";


        return {
            population: this.formatPopulation(population),
            icon,
            backgroundColor
        }

    }

    formatPopulation(population) {
        if (population >= 1000000000) {
            return (population / 1000000000).toFixed(2) + 'B';
        } else if (population >= 1000000) {
            return (population / 1000000).toFixed(2) + 'M';
        } else if (population >= 1000) {
            return (population / 1000).toFixed(2) + 'K';
        } else {
            return population;
        }

    }

    handleCoordinates(userGuess) {
        const [lat, lon] = userGuess.latlng;
        let latString = lat >= 0 ? `+${lat.toFixed(2)}` : `${lat.toFixed(2)}`
        let longString = lon >= 0 ? `+${lon.toFixed(2)}` : `${lon.toFixed(2)}`
        let direction = this.calcDirection(userGuess);
        let icon = directionsMap[direction];


        return {
            coordinates: latString + ', ' + longString,
            icon: icon
        };
    }

    calcDirection(userGuess) {
        const [lat1, lon1] = this.todayCountry.latlng;
        const [lat2, lon2] = userGuess.latlng;
        const margin = 0.50;

        let latDiff = lat2 - lat1;
        let lonDiff = lon2 - lon1;

        let vert = '';
        let horiz = '';

        if (latDiff > margin) {
            vert = 'north';
        } else if (latDiff < -margin) {
            vert = 'south';
        }

        if (lonDiff > margin) {
            horiz = 'east';
        } else if (lonDiff < -margin) {
            horiz = 'west';
        }

        if (vert && horiz) {
            return vert + horiz;
        }
        if (vert) {
            return vert;
        }
        if (horiz) {
            return horiz;
        }
        return "";
    }


    endOfGame() {
        let send = document.querySelector('input[type="button"]');
        send.disabled = true;
    }

}

