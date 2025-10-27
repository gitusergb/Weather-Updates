import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const lightSrc = "https://i.ibb.co/FzbHfSv/light.jpg";
  const darkSrc = "https://i.ibb.co/3kGhDxZ/dark.png";

  // Open-Meteo API
  const getDetails = async (cityName) => {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cityName
    )}&count=1`;
    const res = await fetch(geoUrl);
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error("City not found.");
    }
    return {
      lat: data.results[0].latitude,
      lon: data.results[0].longitude,
      name: data.results[0].name,
      country: data.results[0].country,
    };
  };

  // Fetch weather info
  const getWeatherData = async () => {
    if (!city.trim()) {
      setError("Enter a city name ");
      setWeather(null);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const { lat, lon, name, country } = await getDetails(city);
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
      const res = await fetch(weatherUrl);
      const data = await res.json();

      const current = data.current;
      setWeather({
        city: name,
        country,
        temp: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        code: current.weather_code,
        time: current.time,
      });

      localStorage.setItem("lastCity", city);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const lastCity = localStorage.getItem("lastCity");
    if (lastCity) {
      setCity(lastCity);
      getWeatherData();
    }
  }, []);

  const toggleMode = () => {
    setDarkMode(!darkMode);
  };

  const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime fog",
    51: "Light drizzle",
    61: "Slight rain",
    71: "Snow fall",
    80: "Rain showers",
    95: "Thunderstorm",
  };

  const renderWeather = () => {
    if (!weather) return null;
    const date = new Date(weather.time).toLocaleString();
    return (
      <div>
        <h2>
          Current location : {weather.city}, {weather.country}
        </h2>
        <hr />
        <p>Temperature : {weather.temp} °C</p>
        <p>Date & Time : {date}</p>
        <hr />
        <p>Description: {weatherDescriptions[weather.code] || "N/A"}</p>
        <p>Humidity: {weather.humidity}%</p>
        <p>Wind Speed: {weather.wind} m/s</p>
      </div>
    );
  };

  return (
    <div className={`container ${darkMode ? "dark-mode" : ""}`}>
      <h1 className="heading">Weather Updates</h1>
      <div className="search-container">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
        />
        <button onClick={getWeatherData}>Search</button>
      </div>

      {loading && <div className="loading"></div>}
      {error && <div id="error-message">{error}</div>}
      {!loading && renderWeather()}

      <img
        src={darkMode ? darkSrc : lightSrc}
        alt="mode toggle"
        className="toggle-btn"
        onClick={toggleMode}
      />
    </div>
  );
}
 