// Ключ API, отриманий на https://home.openweathermap.org/api_keys
// Новий ключ активується протягом ~1–2 годин після реєстрації.
const API_KEY = '7b7739d5b05be87f3ff7a364a12cc309';

const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const cityInput = document.getElementById('cityInput');
const weatherBtn = document.getElementById('weatherBtn');
const weatherDiv = document.getElementById('weather');

// 2. Отримання даних про погоду для міста за допомогою fetch
async function getWeather(city) {
  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=ua`;

  const response = await fetch(url);

  // 3. Розбір відповіді як JSON
  const data = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Невірний або ще не активований API-ключ.');
    }
    if (response.status === 404) {
      throw new Error(`Місто «${city}» не знайдено.`);
    }
    throw new Error(data.message || `Помилка HTTP ${response.status}`);
  }

  // Витягуємо температуру, вологість і швидкість вітру
  return {
    city: data.name,
    country: data.sys.country,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    temperature: data.main.temp,
    humidity: data.main.humidity,
    windSpeed: data.wind.speed
  };
}

// 4. Відображення даних на сторінці через маніпуляції DOM
function showWeather(weather) {
  weatherDiv.innerHTML = '';

  const title = document.createElement('h2');
  title.textContent = `${weather.city}, ${weather.country}`;

  const summary = document.createElement('div');
  summary.className = 'summary';

  const icon = document.createElement('img');
  icon.src = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
  icon.alt = weather.description;

  const desc = document.createElement('span');
  desc.textContent = weather.description;

  summary.append(icon, desc);

  const list = document.createElement('ul');
  list.className = 'stats';

  const rows = [
    ['🌡 Температура', `${weather.temperature.toFixed(1)} °C`],
    ['💧 Вологість', `${weather.humidity} %`],
    ['💨 Швидкість вітру', `${weather.windSpeed} м/с`]
  ];

  rows.forEach(function ([label, value]) {
    const li = document.createElement('li');
    const labelEl = document.createElement('span');
    const valueEl = document.createElement('strong');
    labelEl.textContent = label;
    valueEl.textContent = value;
    li.append(labelEl, valueEl);
    list.appendChild(li);
  });

  weatherDiv.append(title, summary, list);
}

function showError(message) {
  weatherDiv.innerHTML = '';
  const p = document.createElement('p');
  p.className = 'error';
  p.textContent = message;
  weatherDiv.appendChild(p);
}

weatherBtn.addEventListener('click', async function () {
  const city = cityInput.value.trim();
  if (!city) {
    showError('Введіть назву міста.');
    return;
  }

  weatherBtn.disabled = true;
  weatherDiv.innerHTML = '<p class="hint">Завантаження…</p>';

  try {
    const weather = await getWeather(city);
    showWeather(weather);
  } catch (error) {
    showError(error.message === 'Failed to fetch'
      ? 'Немає з’єднання з сервером погоди.'
      : error.message);
  } finally {
    weatherBtn.disabled = false;
  }
});

// Натискання Enter у полі введення також запускає пошук
cityInput.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    weatherBtn.click();
  }
});
