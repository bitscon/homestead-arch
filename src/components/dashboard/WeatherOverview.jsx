import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  Thermometer, 
  Droplets, 
  Wind 
} from "lucide-react";

export default function WeatherOverview() {
  const [weather, setWeather] = useState({
    temperature: 72,
    condition: "sunny",
    humidity: 65,
    windSpeed: 8,
    precipitation: 0
  });

  const getWeatherIcon = (condition) => {
    switch (condition) {
      case "sunny": return Sun;
      case "cloudy": return Cloud;
      case "rainy": return CloudRain;
      default: return Sun;
    }
  };

  const WeatherIcon = getWeatherIcon(weather.condition);

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-100 border-b border-blue-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <WeatherIcon className="w-5 h-5 text-blue-600" />
          Weather Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-3xl font-bold text-gray-900">{weather.temperature}°F</p>
            <p className="text-gray-600 capitalize">{weather.condition}</p>
          </div>
          <WeatherIcon className="w-12 h-12 text-blue-500" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600">Humidity</p>
              <p className="font-semibold">{weather.humidity}%</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Wind</p>
              <p className="font-semibold">{weather.windSpeed} mph</p>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-800">
            <strong>Garden Tip:</strong> Perfect weather for outdoor planting tasks!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}