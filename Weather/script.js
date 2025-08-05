// API configuration
const API_KEY = '02facf88493b72fe1e9d109cd4b4d50f'; // Replace with your actual API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const cityName = document.getElementById('city-name');
const currentTemp = document.getElementById('current-temp');
const weatherDesc = document.getElementById('weather-desc');
const weatherIcon = document.getElementById('weather-icon');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const pressure = document.getElementById('pressure');
const forecastContainer = document.getElementById('forecast-container');

// Weather icon mapping
const weatherIcons = {
    '01d': 'fas fa-sun', // clear sky (day)
    '01n': 'fas fa-moon', // clear sky (night)
    '02d': 'fas fa-cloud-sun', // few clouds (day)
    '02n': 'fas fa-cloud-moon', // few clouds (night)
    '03d': 'fas fa-cloud', // scattered clouds
    '03n': 'fas fa-cloud',
    '04d': 'fas fa-cloud', // broken clouds
    '04n': 'fas fa-cloud',
    '09d': 'fas fa-cloud-rain', // shower rain
    '09n': 'fas fa-cloud-rain',
    '10d': 'fas fa-cloud-sun-rain', // rain (day)
    '10n': 'fas fa-cloud-moon-rain', // rain (night)
    '11d': 'fas fa-bolt', // thunderstorm
    '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake', // snow
    '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog', // mist
    '50n': 'fas fa-smog'
};

// Event listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

locationBtn.addEventListener('click', getLocationWeather);

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

// Initialize with default city
window.addEventListener('load', () => {
    getWeatherData('London');
});

// Fetch weather data by city name
async function getWeatherData(city) {  // Fixed parameter name from 'city' to 'city'
    try {
        showLoader();

        // Fetch current weather
        const currentResponse = await fetch(`${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`);



        if (!currentResponse.ok) {

            throw new Error('City not found');

        }

        const currentData = await currentResponse.json();

        // Fetch forecast
        const forecastResponse = await fetch(`${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`);
        const forecastData = await forecastResponse.json();

        displayCurrentWeather(currentData);
        displayForecast(forecastData);
    } catch (error) {
        alert(error.message);
        console.error('Error fetching weather data:', error);
    } finally {
        hideLoader();
    }
}

// Get weather by geolocation
function getLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    showLoader();
                    const { latitude, longitude } = position.coords;

                    // Fetch current weather
                    const currentResponse = await fetch(`${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`);
                    const currentData = await currentResponse.json();

                    // Fetch forecast
                    const forecastResponse = await fetch(`${BASE_URL}/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`);
                    const forecastData = await forecastResponse.json();

                    displayCurrentWeather(currentData);
                    displayForecast(forecastData);

                    // Update input field
                    cityInput.value = currentData.name;
                } catch (error) {
                    alert('Error getting weather for your location');
                    console.error('Error:', error);
                } finally {
                    hideLoader();
                }
            },
            (error) => {
                alert('Geolocation access denied. Please enable it to use this feature.');
                console.error('Geolocation error:', error);
            }
        );
    } else {
        alert('Geolocation is not supported by your browser');
    }
}

// Display current weather data
function displayCurrentWeather(data) {
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    currentTemp.textContent = Math.round(data.main.temp);
    weatherDesc.textContent = data.weather[0].description;

    // Set weather icon
    const iconCode = data.weather[0].icon;
    weatherIcon.innerHTML = `<i class="${weatherIcons[iconCode] || 'fas fa-question'}"></i>`;

    // Set additional details
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
    pressure.textContent = `${data.main.pressure} hPa`;
}


function displayForecast(data) {

    forecastContainer.innerHTML = '';


    const dailyForecasts = data.list.filter(item => {
        return item.dt_txt.includes('12:00:00');
    }).slice(0, 5);

    dailyForecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        const iconCode = forecast.weather[0].icon;

        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${day}</div>
            <div class="forecast-icon"><i class="${weatherIcons[iconCode] || 'fas fa-question'}"></i></div>
            <div class="forecast-desc">${forecast.weather[0].description}</div>
            <div class="forecast-temp">
                <span>${Math.round(forecast.main.temp_max)}°</span>
                <span>${Math.round(forecast.main.temp_min)}°</span>
            </div>
        `;

        forecastContainer.appendChild(forecastItem);
    });
}

function showLoader() {
    const loader = document.createElement('div');
    loader.className = 'loader';
    loader.id = 'loading-spinner';
    document.querySelector('main').prepend(loader);
    loader.style.display = 'block';
}

function hideLoader() {
    const loader = document.getElementById('loading-spinner');
    if (loader) {
        loader.style.display = 'none';
        loader.remove();
    }
}