import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Thermometer, Droplets, Sun, Mountain } from "lucide-react";

export default function PropertyDetails({ property }) {
  if (!property) {
    return (
      <Card className="shadow-lg border-gray-100">
        <CardContent className="p-8 text-center">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Select a property to view details</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-green-100">
      <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <MapPin className="w-5 h-5 text-green-600" />
          Property Details
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-1">{property.name}</h3>
          {property.location && (
            <p className="text-gray-600">{property.location}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <p className="text-sm text-gray-600">Size</p>
            <p className="text-2xl font-bold text-green-700">{property.size_acres}</p>
            <p className="text-xs text-gray-500">acres</p>
          </div>
          
          {property.climate_zone && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600">Zone</p>
              <p className="text-2xl font-bold text-blue-700">
                {property.climate_zone.replace('zone_', '')}
              </p>
              <p className="text-xs text-gray-500">USDA</p>
            </div>
          )}
        </div>

        {property.soil_type && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Mountain className="w-4 h-4" />
              Soil Information
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Type:</span>
                <Badge variant="outline" className="bg-amber-50 text-amber-700">
                  {property.soil_type}
                </Badge>
              </div>
              {property.soil_ph && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">pH Level:</span>
                  <span className="font-medium">{property.soil_ph}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Sun className="w-4 h-4" />
            Environmental Conditions
          </h4>
          
          {property.sun_exposure && (
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Sun Exposure:</span>
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                {property.sun_exposure.replace('_', ' ')}
              </Badge>
            </div>
          )}
          
          {property.annual_rainfall && (
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Annual Rainfall:</span>
              <span className="font-medium">{property.annual_rainfall} inches</span>
            </div>
          )}
        </div>

        {property.water_sources && property.water_sources.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Droplets className="w-4 h-4" />
              Water Sources
            </h4>
            <div className="flex flex-wrap gap-2">
              {property.water_sources.map((source, index) => (
                <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700">
                  {source}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}