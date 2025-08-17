const apiKey = "2372bc04e95d391b7087c599de60afb5";

const presetCities = [
  "London", "New York", "Tokyo", "Paris", "Sydney",
  "Moscow", "Cairo", "Rio de Janeiro", "Dubai", "Toronto"
];

const cardsContainer = document.getElementById("cards");
const loadingEl = document.getElementById("loading");
const cityCache = {};

function showError(message) {
  const errorEl = document.createElement("div");
  errorEl.textContent = message;
  errorEl.style.backgroundColor = "rgba(255,0,0,0.6)";
  errorEl.style.padding = "0.5rem";
  errorEl.style.borderRadius = "5px";
  errorEl.style.marginBottom = "1rem";
  errorEl.style.textAlign = "center";
  cardsContainer.prepend(errorEl);
  setTimeout(() => errorEl.remove(), 3000);
}

function updateCardsLayout() {
  if (cardsContainer.children.length === 1) {
    cardsContainer.classList.add("single-city");
  } else {
    cardsContainer.classList.remove("single-city");
  }
}

async function fetchWeather(city) {
  const key = city.toLowerCase();

  if (cityCache[key]) {
    renderWeatherCard(cityCache[key].city.name, cityCache[key]);
    updateCardsLayout();
    return;
  }

  loadingEl.style.display = "block";
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
    );
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "City not found");
    }

    const data = await res.json();
    cityCache[key] = data;
    renderWeatherCard(data.city.name, data);
    updateCardsLayout();
  } catch (err) {
    showError(err.message);
  } finally {
    loadingEl.style.display = "none";
  }
}

function renderWeatherCard(city, data) {
  const key = city.toLowerCase();
  document.querySelector(`[data-city="${key}"]`)?.remove();

  const current = data.list[0];
  const forecast = data.list.filter((_, i) => i % 8 === 0).slice(0, 3);

  const card = document.createElement("article");
  card.setAttribute("data-city", key);
  card.innerHTML = `
    <header>
      <h3>${city}</h3>
      <p><time>${new Date(current.dt_txt).toLocaleString()}</time></p>
    </header>
    <section>
      <div>
        <img src="https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png" alt="${current.weather[0].description}">
        <strong>${Math.round(current.main.temp)}°C</strong> — ${current.weather[0].description}
      </div>
      <dl>
        <dt>Feels like</dt><dd>${Math.round(current.main.feels_like)}°C</dd>
        <dt>Humidity</dt><dd>${current.main.humidity}%</dd>
        <dt>Wind</dt><dd>${Math.round(current.wind.speed)} km/h</dd>
      </dl>
      <hr>
      <div class="forecast">
        ${forecast.map(day => {
          const date = new Date(day.dt_txt);
          return `
            <p>
              ${date.toLocaleDateString(undefined, { weekday: 'short' })}:
              <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}">
              ${Math.round(day.main.temp_min)}° / ${Math.round(day.main.temp_max)}° — ${day.weather[0].main}
            </p>`;
        }).join('')}
      </div>
    </section>
  `;

  cardsContainer.appendChild(card);
}

document.getElementById("search").addEventListener("submit", e => {
  e.preventDefault();
  const city = document.getElementById("q").value.trim();
  if (city) {
    cardsContainer.innerHTML = ""; // clear visible cards
    fetchWeather(city);
  }
  document.getElementById("q").value = "";
});

(async () => {
  for (let city of presetCities) {
    fetchWeather(city);
  }
})();

if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;
    try {
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`);
      if (!res.ok) throw new Error("Unable to fetch location weather");
      const data = await res.json();
      cardsContainer.innerHTML = "";
      fetchWeather(data.name);
    } catch (err) {
      console.error(err);
    }
  });
}