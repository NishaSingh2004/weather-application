import React, { useState } from "react";
import { useEffect } from "react";
import './App.css';

 
function App() {
  const [city, setCity] = useState("Delhi");
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState(null);
 
  const currentDate = new Date();
 
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
 
  const month = months[currentDate.getMonth()];
  const day = currentDate.getDate();
  const year = currentDate.getFullYear();
 
  const formattedDate = `${month} ${day}, ${year}`;

  // Helper function to map Open-Meteo's WMO code to a simple string your component expects
  const mapWeatherCodeToString = (code) => {
    if (code === 0) return "Clear";
    if (code >= 1 && code <= 3) return "Clear"; // Mainly clear, partly cloudy, overcast
    if (code === 45 || code === 48) return "Haze"; // Fog and depositing rime fog
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "Rain"; // Drizzle, Rain, and Showers
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "Snow"; // Snowfall and Snow showers
    if (code >= 95 && code <= 99) return "Rain"; // Thunderstorm (approximating to Rain for icon)
    return "Clear"; // Default
  };
 
  const fetchWeatherData = async () => {
    // Reset error state on new fetch
    setError(null);
    setWeatherData(null);

    try {
      // Step 1: Geocode city name to get latitude and longitude from Open-Meteo
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please try again.");
      }

      const { latitude, longitude, name } = geoData.results[0];

      // Step 2: Fetch weather data using coordinates from Open-Meteo
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`
      );
      const data = await weatherResponse.json();

      // Step 3: Transform the new API data to match the old structure
      const transformedData = {
        name: name, // City name from geocoding
        main: {
          temp: data.current.temperature_2m, // Temperature
        },
        weather: [
          {
            main: mapWeatherCodeToString(data.current.weather_code), // Map code to string
          },
        ],
      };
      
      setWeatherData(transformedData);

    } catch (error) {
      console.error("Error fetching weather data:", error);
      setError(error.message); // Set the error message for display
      setWeatherData(null);
    }
  };
 
  useEffect(()=>{
    fetchWeatherData();
  },[])
 
  const handleInputChange = (event) => {
    setCity(event.target.value);
  };
 
  const handleSubmit = (event) => {
    event.preventDefault();
    fetchWeatherData();
  };


 
  const getWeatherIconUrl = (main) => {
    switch (main) {
      case "Clouds":
        return "./suncloud.jpeg"; // Path to your sunny weather icon
      case "Rain":
        return "./thunder.png"; // Path to your rainy weather icon
      case "Snow":
        return "./snow.jpeg"; // Path to your snowy weather icon
      case "Haze":
        return "./haze.jpeg"; // Path to your haze weather icon
      // Add more cases for other weather conditions as needed
      default:
        return null;
    }
  };
 
 
  return (
    <div className="App">
      <div className="container">
        {/* Added loading and error message display for better user experience */}
        {!weatherData && !error && <p>Loading...</p>}
        {error && <p style={{color: 'red'}}>{error}</p>}

        {weatherData && (
          <>
            <h1 className="container_date">{formattedDate}</h1>
            <div className="weather_data">
              <h2 className="container_city">{weatherData.name}</h2>
                
              <img className="container_img" src={getWeatherIconUrl(weatherData.weather[0].main)} width="180px"/>
              <h2 className="container_degree">{weatherData.main.temp}</h2>
              <h2 className="country_per">{weatherData.weather[0].main}<span className="degree_icon"></span></h2>
              <form className="form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  className="input"
                  placeholder="Enter city name"
                  value={city}
                  onChange={handleInputChange}
                  required
                />
                <button type="submit">Get</button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
 
export default App;

