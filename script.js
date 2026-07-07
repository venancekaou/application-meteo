/**
 * @Auteur : Venance Kaou
 * @Projet : Application météo
 * @Date : Mai 2026
 */

const cityInput = document.getElementById("city-input");
const csearchBtn = document.getElementById("search-btn");
const quickLabel = document.getElementById("quick-label");
const resultSection = document.getElementById("result-section");
const cityName = document.querySelector(".weather-card__location .city-name");
const countryName = document.querySelector(
  ".weather-card__location .country-name",
);
const currentDate = document.getElementById("current-date");
const weatherIcon = document.querySelector(".weather-card__main .weather-icon");
const temperature = document.querySelector(".weather-card__main .temperature");
const weatherDescription = document.getElementById("weather-description");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const visibility = document.getElementById("visibility");
const precipitation = document.getElementById("precipitation");
const forecastList = document.getElementById("forecast-list");
const loadingState = document.getElementById("loading-state");
const loadingText = document.getElementById("loading-text");
const errorState = document.getElementById("error-state");
const emptyState = document.getElementById("empty-state");
const quickBtn = document.querySelectorAll(".quick-btn");
const suggestions = document.getElementById("suggestions");

/**
 * Met à jour l'interface utilisateur
 * @param {string} state - Le statut de la recherche
 * @returns {void}
 */
function showState(state) {
  emptyState.classList.add("hidden");
  loadingState.classList.add("hidden");
  errorState.classList.add("hidden");
  resultSection.classList.add("hidden");
  switch (state) {
    case "empty":
      {
        emptyState.classList.remove("hidden");
      }
      break;
    case "loading":
      {
        loadingState.classList.remove("hidden");
      }
      break;
    case "error":
      {
        errorState.classList.remove("hidden");
      }
      break;
    case "result":
      {
        resultSection.classList.remove("hidden");
      }
      break;
  }
}

/**
 * Géocode la ville
 * @param {string} cityName - Le nom de la ville
 * @returns {Object} - Tableau contenant les informations(name, country, latitude et longitude) sur la ville
 */
async function geocodeCity(cityName) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=fr`,
  );
  const data = await response.json();
  if (data.results) {
    return {
      name: data.results[0].name,
      country: data.results[0].country,
      latitude: data.results[0].latitude,
      longitude: data.results[0].longitude,
    };
  } else {
    return null;
  }
}

/**
 * Récupère la météo
 * @param {string} lat- Latitude de la ville
 * @param {string} lon- Longitude de la ville
 * @returns {Object} - Tableau contenant les données de la météo
 */
async function fetchWeather(lat, lon) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weathercode,visibility&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&forecast_days=6`,
  );
  const data = await response.json();
  if (data) {
    return {
      currentTemperature2m: data.current.temperature_2m, // → température actuelle
      currentApparentTemperature: data.current.apparent_temperature, // → ressenti
      currentRelativeHumidity2m: data.current.relative_humidity_2m, // → humidité (%)
      currentWindSpeed10m: data.current.wind_speed_10m, // → vent (km/h)
      currentPrecipitation: data.current.precipitation, // → précipitations (mm)
      currentWeathercode: data.current.weathercode, // → code météo
      currentVisibility: data.current.visibility, // → visibilité (m → diviser par 1000 pour km)
      dailyTime: data.daily.time, // → tableau de dates ["2024-01-01", ...]
      dailyTemperature2mMax: data.daily.temperature_2m_max, // → tableau des max par jour
      dailyTemperature2mMin: data.daily.temperature_2m_min, // → tableau des min par jour
      dailyWeathercode: data.daily.weathercode, // → tableau des codes météo par jour
    };
  } else {
    return null;
  }
}

/**
 * Affiche la date actuelle
 * @returns {void}
 */
function afficherDate() {
  const date = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  document.getElementById("current-date").textContent = date.toLocaleDateString(
    "fr-FR",
    options,
  );
}

/**
 * Définir l'icon et la description corespondant à la météo selon code
 * @param {number} code - Le code de la météo
 * @returns {Object} - Tableau contenant l'icon et la description
 */
function getWeatherInfo(code) {
  if (code === 0) return { icon: "☀️", desc: "Ciel dégagé" };
  if (code <= 2) return { icon: "⛅", desc: "Partiellement nuageux" };
  if (code === 3) return { icon: "☁️", desc: "Nuageux" };
  if (code <= 49) return { icon: "🌫️", desc: "Brouillard" };
  if (code <= 59) return { icon: "🌦️", desc: "Bruine" };
  if (code <= 69) return { icon: "🌧️", desc: "Pluie" };
  if (code <= 79) return { icon: "❄️", desc: "Neige" };
  if (code <= 84) return { icon: "🌦️", desc: "Averses" };
  if (code <= 94) return { icon: "⛈️", desc: "Orage" };
  return { icon: "⛈️", desc: "Orage violent" };
}

/**
 * Affiche la météo
 * Met à jour l'interface utilisateur
 * @param {Object} data - Tableau des informations sur la météo
 * @param {Object} cityInfo - Tableau des informations sur la ville
 * @returns {void}
 */
function displayWeather(data, cityInfo) {
  cityName.innerText = cityInfo.name;
  countryName.innerText = cityInfo.country;
  afficherDate();
  const code = getWeatherInfo(data.currentWeathercode);
  weatherIcon.innerText = code.icon;
  temperature.innerText = data.currentTemperature2m;
  weatherDescription.innerText = code.desc;
  feelsLike.innerText = `${data.currentApparentTemperature}°C`;
  humidity.innerText = `${data.currentRelativeHumidity2m}%`;
  windSpeed.innerText = `${data.currentWindSpeed10m} km/h`;
  visibility.innerText = `${data.currentVisibility / 100} km`;
  precipitation.innerText = `${data.currentPrecipitation} mm`;
  let prevision = "";
  for (let i = 1; i <= 5; i++) {
    const dayName = new Date(data.dailyTime[i]).toLocaleDateString("fr-FR", {
      weekday: "long",
    });
    const codePrevision = getWeatherInfo(data.dailyWeathercode[i]);
    prevision += `<div class="forecast-card">
                    <p class="forecast-card__day">${dayName}</p>
                    <div class="forecast-card__icon">${codePrevision.icon}</div>
                    <p class="forecast-card__temp-max">${data.dailyTemperature2mMax[i]}</p>
                    <p class="forecast-card__temp-min">${data.dailyTemperature2mMin[i]}</p>
                 </div>`;
  }
  forecastList.innerHTML = prevision;
}

/**
 * La fonction principale
 * @returns {void}
 */
async function searchCity(cityValue) {
  try {
    if (!cityValue) {
      showState("empty");
    } else {
      showState("loading");
      const cityInfo = await geocodeCity(cityValue);
      if (cityInfo === null) {
        showState("error");
      } else {
        const data = await fetchWeather(cityInfo.latitude, cityInfo.longitude);
        displayWeather(data, {
          name: cityInfo.name,
          country: cityInfo.country,
        });
        showState("result");
      }
    }
  } catch (e) {
    console.log(e.message);
  }
}

/**
 * La charge la liste des nom suggérées
 * @param {string} name - Ce que l'utilisateur saisi comme nom de ville
 * @returns {Array} - Tableau des noms de villes
 */
async function listeVille(name) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${name}&count=4`,
  );
  const data = await response.json();
  const tab = [];
  if (data.results) {
    for (let i = 0; i < data.results.length; i++) {
      tab.push(data.results[i].name);
    }
    return tab;
  } else {
    return null;
  }
}

/**
 * La charge la liste dans le DOM
 * Met à jour l'UI
 * @param {string} name - Ce que l'utilisateur saisi comme nom de ville
 * @returns {void}
 */
async function autocomplite(name) {
  const tab = await listeVille(name);
  let liste = "";
  if (tab && tab.length > 0) {
    if (name.length < 2) {
      suggestions.innerHTML = "";
      suggestions.classList.add("hidden");
      return;
    }
    for (let i = 0; i < tab.length; i++) {
      liste += `<li data-city="${tab[i]}">${tab[i]}</li>`;
    }
    suggestions.innerHTML = liste;
    suggestions.classList.remove("hidden");
  } else {
    suggestions.innerHTML = "";
    suggestions.classList.add("hidden");
  }
}

//Mettre à jour la liste des villes
cityInput.addEventListener("input", () => {
  const nomVille = cityInput.value.toLowerCase();
  if (!nomVille) {
    showState("empty");
    return;
  }
  autocomplite(nomVille);
});

//Lancer la recherche quand l'utilisateur clique sur une ville dans la liste des villes suggérées
suggestions.addEventListener("click", (e) => {
  const city = e.target.closest("li")?.dataset.city;
  if (!city) return;
  cityInput.value = city;
  searchCity(city);
  suggestions.innerHTML = "";
  suggestions.classList.add("hidden");
});

//Quand l'utilisateur clique sur le btn rechercher
csearchBtn.addEventListener("click", () => {
  const cityValue = cityInput.value.trim();
  searchCity(cityValue);
});

//Quand l'utilisateur clique sur la touche "Entrer"
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const cityValue = cityInput.value.trim();
    searchCity(cityValue);
  }
});

//Quand l'utilisateur utilise les mots de la recherche rapide
quickBtn.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const cityValue = e.target.dataset.city;
    cityInput.value = cityValue;
    searchCity(cityValue);
  });
});

//Mettre automatiquement le focus sur le champ input
document.addEventListener("keydown", (e) => {
  const active = document.activeElement;
  if (
    active.tagName !== "INPUT" &&
    active.tagName !== "TEXTAREA" &&
    e.key.length === 1
  ) {
    cityInput.focus();
  }
});
