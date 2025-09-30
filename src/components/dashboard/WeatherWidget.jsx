import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CloudRain, Sun, Cloud, Snowflake, Thermometer, MapPin, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getWeatherData } from "@/api/functions";

const getWeatherIcon = (condition) => {
  switch (condition) {
    case "sunny": return <Sun className="w-6 h-6 text-yellow-500" />;
    case "partly-cloudy": return <Cloud className="w-6 h-6 text-gray-500" />;
    case "cloudy": return <Cloud className="w-6 h-6 text-gray-600" />;
    case "rainy": return <CloudRain className="w-6 h-6 text-blue-500" />;
    case "snowy": return <Snowflake className="w-6 h-6 text-blue-300" />;
    default: return <Sun className="w-6 h-6 text-yellow-500" />;
  }
};

const getAlertStyle = (severity) => {
  switch (severity) {
    case "warning": return "bg-amber-50 border-amber-200 text-amber-800";
    case "info": return "bg-green-50 border-green-200 text-green-800";
    default: return "bg-blue-50 border-blue-200 text-blue-800";
  }
};

export default function WeatherWidget() {
  const [weather, setWeather] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [zipCode, setZipCode] = useState('');
  const [currentZip, setCurrentZip] = useState('');

  // Load default zip code from localStorage on component mount
  useEffect(() => {
    const savedZip = localStorage.getItem('weather-zip-code');
    if (savedZip) {
      setZipCode(savedZip);
      setCurrentZip(savedZip);
      fetchWeather(savedZip);
    } else {
      // Default to a sample zip code for demo
      const defaultZip = '12345';
      setZipCode(defaultZip);
      setCurrentZip(defaultZip);
      fetchWeather(defaultZip);
    }
  }, []);

  const fetchWeather = async (zip) => {
    if (!zip) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Fetching weather for zip:', zip);
      const response = await getWeatherData({ zip_code: zip });
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      setWeather(response.data);
      setCurrentZip(zip);
      
      // Save zip code to localStorage
      localStorage.setItem('weather-zip-code', zip);
      
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(err.message || 'Failed to fetch weather data');
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleZipSubmit = (e) => {
    e.preventDefault();
    if (zipCode.trim()) {
      fetchWeather(zipCode.trim());
    }
  };

  const handleRefresh = () => {
    if (currentZip) {
      fetchWeather(currentZip);
    }
  };

  if (isLoading && !weather) {
    return (
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-100 border-b border-blue-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <Thermometer className="w-5 h-5 text-blue-600" />
          Weather & Growing Conditions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Zip Code Input Section */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <form onSubmit={handleZipSubmit} className="flex gap-2 items-center">
            <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
            <Input
              type="text"
              placeholder="Enter zip code"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              className="flex-1"
              maxLength="10"
            />
            <Button 
              type="submit" 
              size="sm" 
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Get Weather'}
            </Button>
          </form>
          {currentZip && (
            <p className="text-xs text-gray-500 mt-1">
              Currently showing: {weather?.location || currentZip}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleRefresh}
                className="ml-2 h-auto p-1 text-blue-600 hover:text-blue-700"
                disabled={isLoading}
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </p>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Weather Content */}
        {weather && (
          <>
            {/* Current Weather */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-3xl font-bold text-gray-900">
                    {weather.current.temperature}°F
                  </div>
                  <div className="text-gray-600 capitalize">
                    {weather.current.description}
                  </div>
                </div>
                {getWeatherIcon(weather.current.icon)}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Humidity:</span>
                  <span className="font-medium">{weather.current.humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Wind:</span>
                  <span className="font-medium">{weather.current.windSpeed} mph</span>
                </div>
              </div>
            </div>

            {/* 4-Day Forecast */}
            {weather.forecast && weather.forecast.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">4-Day Forecast</h4>
                <div className="space-y-2">
                  {weather.forecast.map((day, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {getWeatherIcon(day.icon)}
                        <span className="font-medium text-sm">{day.day}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <span className="font-semibold">{day.high}°</span>
                        <span className="text-gray-400 ml-1">/{day.low}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Growing Alerts */}
            {weather.alerts && weather.alerts.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Growing Alerts</h4>
                <div className="space-y-2">
                  {weather.alerts.map((alert, index) => (
                    <div key={index} className={`p-3 border rounded-lg ${getAlertStyle(alert.severity)}`}>
                      <div className="text-sm">{alert.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* No weather data and no loading */}
        {!weather && !isLoading && !error && (
          <div className="text-center py-4">
            <p className="text-gray-600">Enter your zip code to see local weather conditions.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}