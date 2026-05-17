/* --- STATE MANAGEMENT & CONTAINERS --- */
let cosmicGems = [];
let memoryVisions = [];
let isFlipped = false;
let emergencyModeActive = false;
let lastStoryIndex = -1;

/* --- ASYNCHRONOUS STORAGE CONFIGLOADER --- */
async function loadCosmicData() {
    try {
        // Fetch raw JSON configuration sets from decoupled resource files
        const gemsResponse = await fetch('cosmic_gems.json');
        cosmicGems = await gemsResponse.json();

        const visionsResponse = await fetch('memory_visions.json');
        memoryVisions = await visionsResponse.json();

        // Run core time, tracking, and layout features after variables populate safely
        updateStreak();
    } catch (error) {
        console.error("Cosmic alignment failed while fetching JSON configuration records:", error);
    }
}

/* --- TIME-OF-DAY INTEGRATION --- */
function applyTimeTheme() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 16) {
        document.documentElement.setAttribute('data-theme', 'morning');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
}

/* --- THE STREAK CONTROLLER --- */
function updateStreak() {
    const todayStr = new Date().toDateString();
    let streak = parseInt(localStorage.getItem('oracle_streak')) || 0;
    const lastVisit = localStorage.getItem('oracle_last_visit');

    if (lastVisit === todayStr) {
        document.getElementById('streakCount').innerText = streak;
        checkRewards(streak);
        return;
    }

    if (lastVisit) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (new Date(lastVisit).toDateString() === yesterday.toDateString()) {
            streak += 1;
        } else {
            streak = 1;
        }
    } else {
        streak = 1;
    }

    localStorage.setItem('oracle_streak', streak);
    localStorage.setItem('oracle_last_visit', todayStr);
    document.getElementById('streakCount').innerText = streak;
    checkRewards(streak);
}

function checkRewards(streak) {
    if (streak >= 3) {
        document.getElementById('rewardBanner').style.display = 'block';
    }
}

/* --- EXCLUSIVE DETERMINISTIC GENERATOR --- */
function getDailyFortune() {
    if (cosmicGems.length === 0) return { text: "Focusing cosmic energies...", action: "Try again in a moment." };
    const date = new Date();
    const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    const index = seed % cosmicGems.length;
    return cosmicGems[index];
}

function getEmergencyFortune() {
    if (cosmicGems.length === 0) return { text: "The stars are wrapping you in a warm hug...", action: "Tap again." };
    const randomIndex = Math.floor(Math.random() * cosmicGems.length);
    return cosmicGems[randomIndex];
}

/* --- INTERACTIVE ACTION EVENT HANDLERS --- */
function revealFortune() {
    const card = document.getElementById('oracleCard');
    
    if (!isFlipped) {
        let activeFortune = emergencyModeActive ? getEmergencyFortune() : getDailyFortune();

        document.getElementById('fortuneDisplay').innerText = activeFortune.text;
        document.getElementById('actionDisplay').innerText = activeFortune.action;

        card.classList.add('is-flipped');
        isFlipped = true;
        startStarsFx();
    } else {
        if (emergencyModeActive) {
            card.classList.remove('is-flipped');
            isFlipped = false;
            document.getElementById('promptText').innerText = "Tap for another injection of love";
        }
    }
}

function triggerEmergencyMode(event) {
    event.stopPropagation();
    emergencyModeActive = true;
    
    const card = document.getElementById('oracleCard');
    card.classList.remove('is-flipped');
    isFlipped = false;
    
    document.getElementById('promptText').innerText = "🚨 Emergency Mode Activated. Cosmic shield engaged. Tap for boundless affection.";
    startStarsFx();
}

/* --- VISION POOL SCENARIO CONJURER --- */
function conjureStory() {
    if (memoryVisions.length === 0) return;

    const container = document.getElementById('storyContainer');
    const contentText = document.getElementById('storyContent');
    const tagText = document.getElementById('storyTag');

    let randomIndex;
    do {
        randomIndex = Math.floor(Math.random() * memoryVisions.length);
    } while (randomIndex === lastStoryIndex && memoryVisions.length > 1);

    lastStoryIndex = randomIndex;
    const selectedStory = memoryVisions[randomIndex];

    if (container.style.display === 'none') {
        container.style.display = 'block';
    } else {
        container.style.animation = 'none';
        container.offsetHeight; 
        container.style.animation = 'fadeInUp 0.6s ease forwards';
    }

    contentText.innerText = selectedStory.text;
    tagText.innerText = selectedStory.tag;

    startStarsFx();
}

/* --- VANILLA HTML5 CANVAS PARTICLE STARDUST ENGINE --- */
const canvas = document.getElementById('fxCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class CosmicParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() * 4 - 2) * 1.5;
        this.speedY = (Math.random() * -4 - 1) * 1.5;
        this.color = Math.random() > 0.5 ? '#d4af37' : '#b388ff';
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= this.decay;
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.size);
        ctx.lineTo(this.x + this.size/2, this.y);
        ctx.lineTo(this.x, this.y + this.size);
        ctx.lineTo(this.x - this.size/2, this.y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

function startStarsFx() {
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight / 2;
    for (let i = 0; i < 45; i++) {
        particles.push(new CosmicParticle(startX, startY));
    }
}

function animateFx() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].alpha <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
    requestAnimationFrame(animateFx);
}

/* --- LIVE GEOLOCATION & WEATHER ENGINE --- */
const weatherNotes = {
    rain: "It's raining in [City] today... the perfect cosmic excuse to stay inside, get cozy under a blanket, and call me. 🌧️❤️",
    thunderstorm: "Stormy skies over [City]. Consider this a planetary reminder to stay safe, warm, and know that I'm thinking of you. ⛈️✨",
    snow: "It's freezing/snowing in [City]! Please bundle up properly. I wish I was there to keep you warm. ❄️☕",
    clear: "The skies are crystal clear over [City] today. A perfect day for a walk, a bike ride, or a spontaneous call to yours truly. ☀️🏍️",
    cloudy: "A bit gray and overcast in [City] today. Sending you a pocket full of sunshine and a warm hug to brighten it up. ☁️🌸",
    default: "Current atmosphere check complete in [City]. No matter the weather outside, you make my internal world perfectly sunny. 🌌💖"
};

function initializeCosmicWeather() {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(async (position) => {
        try {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            const geoResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
            const geoData = await geoResponse.json();
            const city = geoData.address.city || geoData.address.town || geoData.address.village || "your city";

            const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
            const weatherData = await weatherResponse.json();
            
            const temp = Math.round(weatherData.current_weather.temperature);
            const weatherCode = weatherData.current_weather.weathercode;

            let condition = "default";
            let icon = "🔮";

            if ([61, 63, 65, 80, 81, 82].includes(weatherCode)) {
                condition = "rain"; icon = "🌧️";
            } else if ([95, 96, 99].includes(weatherCode)) {
                condition = "thunderstorm"; icon = "⛈️";
            } else if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
                condition = "snow"; icon = "❄️";
            } else if ([0, 1].includes(weatherCode)) {
                condition = "clear"; icon = "☀️";
            } else if ([2, 3, 45, 48].includes(weatherCode)) {
                condition = "cloudy"; icon = "☁️";
            }

            let rawMessage = weatherNotes[condition] || weatherNotes["default"];
            let finalizedMessage = rawMessage.replace("[City]", city);

            document.getElementById('weatherTemp').innerText = `${temp}°C`;
            document.getElementById('weatherCity').innerText = `in ${city}`;
            document.getElementById('weatherIcon').innerText = icon;
            document.getElementById('weatherMessage').innerText = finalizedMessage;
            
            document.getElementById('weatherWidget').style.display = 'block';
        } catch (error) {
            console.log("Weather sync offline. Standing by.");
        }
    });
}

/* --- SYSTEM INITIALIZATION --- */
window.onload = () => {
    applyTimeTheme();
    loadCosmicData(); // Fetch external JSON files synchronously on init
    initializeCosmicWeather();
    animateFx();

    console.log(
        "%c✦ THE ARCHITECT'S LOG ✦\n%cI designed this corner of the cosmos exclusively for you.\nEvery string of data here points directly to how much I love you. ❤️",
        "color: #d4af37; font-size: 16px; font-weight: bold; font-family: serif;",
        "color: #b388ff; font-size: 13px; font-style: italic;"
    );
};