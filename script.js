const API_KEY = '856c5aca9502422ab11160950252610';
const API_URL = 'https://api.weatherapi.com/v1/current.json';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const weatherInfo = document.getElementById('weatherInfo');
const error = document.getElementById('error');
const cropRecommendations = document.getElementById('cropRecommendations');

// Elements for weather data
const cityName = document.getElementById('cityName');
const country = document.getElementById('country');
const temp = document.getElementById('temp');
const weatherIcon = document.getElementById('weatherIcon');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const visibility = document.getElementById('visibility');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const errorMessage = document.getElementById('errorMessage');
const cropGrid = document.getElementById('cropGrid');

// Crop database based on weather conditions
const cropDatabase = {
    hot: [
        { name: 'Cotton', icon: 'fas fa-tshirt', season: 'Summer' },
        { name: 'Sugarcane', icon: 'fas fa-candy-cane', season: 'Hot' },
        { name: 'Millet', icon: 'fas fa-seedling', season: 'Dry' },
        { name: 'Sorghum', icon: 'fas fa-wheat-awn', season: 'Hot' }
    ],
    moderate: [
        { name: 'Wheat', icon: 'fas fa-wheat-awn', season: 'Winter' },
        { name: 'Barley', icon: 'fas fa-seedling', season: 'Cool' },
        { name: 'Peas', icon: 'fas fa-leaf', season: 'Spring' },
        { name: 'Mustard', icon: 'fas fa-pepper-hot', season: 'Winter' }
    ],
    cool: [
        { name: 'Potato', icon: 'fas fa-apple-alt', season: 'Cool' },
        { name: 'Cabbage', icon: 'fas fa-leaf', season: 'Winter' },
        { name: 'Carrot', icon: 'fas fa-carrot', season: 'Cool' },
        { name: 'Spinach', icon: 'fas fa-leaf', season: 'Winter' }
    ],
    wet: [
        { name: 'Rice', icon: 'fas fa-seedling', season: 'Monsoon' },
        { name: 'Jute', icon: 'fas fa-rope', season: 'Wet' },
        { name: 'Tea', icon: 'fas fa-mug-hot', season: 'Humid' },
        { name: 'Coconut', icon: 'fas fa-coconut', season: 'Tropical' }
    ]
};

// Event listeners
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Load default city on page load
window.addEventListener('load', () => {
    getWeatherData('London');
});

async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    await getWeatherData(city);
}

async function getWeatherData(city) {
    showLoading();
    
    try {
        const response = await fetch(`${API_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        displayWeatherData(data);
        displayCropRecommendations(data.current);
        
    } catch (err) {
        showError(err.message || 'Failed to fetch weather data');
    }
}

function displayWeatherData(data) {
    const { location, current } = data;
    
    // Update location info
    cityName.textContent = location.name;
    country.textContent = `${location.region}, ${location.country}`;
    
    // Update current weather
    temp.textContent = `${Math.round(current.temp_c)}°C`;
    weatherIcon.src = `https:${current.condition.icon}`;
    weatherIcon.alt = current.condition.text;
    description.textContent = current.condition.text;
    feelsLike.textContent = `${Math.round(current.feelslike_c)}°C`;
    
    // Update weather stats
    visibility.textContent = `${current.vis_km} km`;
    humidity.textContent = `${current.humidity}%`;
    windSpeed.textContent = `${current.wind_kph} km/h`;
    pressure.textContent = `${current.pressure_mb} mb`;
    
    showWeatherInfo();
}

function displayCropRecommendations(current) {
    const temperature = current.temp_c;
    const humidity = current.humidity;
    const condition = current.condition.text.toLowerCase();
    
    let recommendedCrops = [];
    
    // Determine crop category based on weather conditions
    if (temperature > 30) {
        recommendedCrops = cropDatabase.hot;
    } else if (temperature > 15) {
        if (humidity > 70 || condition.includes('rain') || condition.includes('drizzle')) {
            recommendedCrops = cropDatabase.wet;
        } else {
            recommendedCrops = cropDatabase.moderate;
        }
    } else {
        recommendedCrops = cropDatabase.cool;
    }
    
    // Add wet season crops if it's raining
    if (condition.includes('rain') || condition.includes('storm') || humidity > 80) {
        recommendedCrops = [...cropDatabase.wet, ...recommendedCrops.slice(0, 2)];
    }
    
    // Remove duplicates and limit to 6 crops
    recommendedCrops = recommendedCrops.filter((crop, index, self) => 
        index === self.findIndex(c => c.name === crop.name)
    ).slice(0, 6);
    
    // Generate crop HTML
    cropGrid.innerHTML = recommendedCrops.map(crop => `
        <div class="crop-item">
            <i class="${crop.icon}"></i>
            <h4>${crop.name}</h4>
            <p>${crop.season}</p>
        </div>
    `).join('');
    
    // Show crop recommendations with delay for better UX
    setTimeout(() => {
        cropRecommendations.style.display = 'block';
    }, 300);
}

function showLoading() {
    loading.style.display = 'block';
    weatherInfo.style.display = 'none';
    error.style.display = 'none';
    cropRecommendations.style.display = 'none';
}

function showWeatherInfo() {
    loading.style.display = 'none';
    weatherInfo.style.display = 'block';
    error.style.display = 'none';
}

function showError(message) {
    loading.style.display = 'none';
    weatherInfo.style.display = 'none';
    error.style.display = 'block';
    cropRecommendations.style.display = 'none';
    errorMessage.textContent = message;
}