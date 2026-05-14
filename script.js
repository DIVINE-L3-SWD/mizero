// Weather Dashboard Script
// Get your free API key from: https://openweathermap.org/api
const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your OpenWeatherMap API key
const API_BASE = 'https://api.openweathermap.org/data/2.5';

let currentLat, currentLon;
let currentCity = 'London'; // Default city

// Icon mapping from OpenWeatherMap codes
const weatherIcons = {
    '01d': 'fas fa-sun', '01n': 'fas fa-moon',
    '02d': 'fas fa-cloud-sun', '02n': 'fas fa-cloud-moon',
    '03d': 'fas fa-cloud', '03n': 'fas fa-cloud',
    '04d': 'fas fa-clouds', '04n': 'fas fa-clouds',
    '09d': 'fas fa-cloud-rain', '09n': 'fas fa-cloud-rain',
    '10d': 'fas fa-cloud-sun-rain', '10n': 'fas fa-cloud-moon-rain',
    '11d': 'fas fa-bolt', '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake', '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog', '50n': 'fas fa-smog'
};

async function getWeather(lat, lon, city = null) {
    try {
        // Current weather
        const currentUrl = `${API_BASE}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const currentRes = await fetch(currentUrl);
        const currentData = await currentRes.json();

        // 5-day forecast
        const forecastUrl = `${API_BASE}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const forecastRes = await fetch(forecastUrl);
        const forecastData = await forecastRes.json();

        updateCurrentWeather(currentData);
        updateForecast(forecastData);
        document.getElementById('location').textContent = city || `${currentData.name}`;
    } catch (error) {
        console.error('Error fetching weather:', error);
        alert('Failed to load weather data. Check your API key and internet connection.');
    }
}

function updateCurrentWeather(data) {
    document.getElementById('current-temp').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('feels-like').innerHTML = `Feels like: ${Math.round(data.main.feels_like)}°C`;
    document.getElementById('humidity').innerHTML = `Humidity: ${data.main.humidity}%`;
    
    const iconCode = data.weather[0].icon;
    const iconClass = weatherIcons[iconCode] || 'fas fa-cloud';
    document.getElementById('current-icon').innerHTML = `<i class="${iconClass}"></i>`;
}

function updateForecast(data) {
    const grid = document.getElementById('forecast-grid');
    grid.innerHTML = '';

    // Group forecast by day (every 8th entry for daily)
    const dailyForecast = data.list.filter((_, index) => index % 8 === 0).slice(0, 5);

    dailyForecast.forEach(day => {
        const date = new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const high = Math.round(day.main.temp_max);
        const low = Math.round(day.main.temp_min);
        const humidity = day.main.humidity;
        const iconCode = day.weather[0].icon;
        const iconClass = weatherIcons[iconCode] || 'fas fa-cloud';

        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <div class="forecast-icon"><i class="${iconClass}"></i></div>
            <div class="forecast-date">${date}</div>
            <div class="forecast-high-low">${high}° / ${low}°</div>
            <div class="forecast-humidity">${humidity}% humidity</div>
        `;
        grid.appendChild(card);
    });
}

// Get user location
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                currentLat = position.coords.latitude;
                currentLon = position.coords.longitude;
                getWeather(currentLat, currentLon);
            },
            () => {
                // Fallback to default city
                getWeather(51.5074, -0.1278, currentCity); // London coords
            }
        );
    } else {
        getWeather(51.5074, -0.1278, currentCity);
    }
}

// Search city (bonus feature)
document.addEventListener('DOMContentLoaded', () => {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        document.getElementById('api-note').innerHTML = 'Please get a free API key from <a href="https://openweathermap.org/api" target="_blank" style="color: #ffd700;">OpenWeatherMap</a> and add it to script.js';
    }
    getLocation();
});
