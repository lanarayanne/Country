import GUI from './gui.js';

function init() {

    //Lista de paises do datalist
    let xhrAllCountries = new XMLHttpRequest();
    xhrAllCountries.responseType = "json";
    xhrAllCountries.open("get", `https://restcountries.com/v3.1/all?fields=name,cioc,latlng,continents,population`);

    xhrAllCountries.onload = () => {
        if (xhrAllCountries.status >= 200 && xhrAllCountries.status < 300) {
            console.log(xhrAllCountries.status);
            let countriesList = xhrAllCountries.response;
            countriesList.sort((a, b) => a.name.common.localeCompare(b.name.common));

            const randomIndex = Math.floor(Math.random() * countriesList.length);
            const todayCountry = countriesList[randomIndex];
            const gameGUI = new GUI(todayCountry, countriesList);

            gameGUI.createDatalist();
            gameGUI.registerEvents();
        } else {
            messageElement.textContent = "Erro ao carregar os países. Tente novamente mais tarde.";
            console.error("A API retornou um erro:", xhrAllCountries.status);
        }



    }
    xhrAllCountries.send();
}

init();