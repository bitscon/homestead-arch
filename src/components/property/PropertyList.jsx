import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Edit, Thermometer, Droplets, Sun } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PropertyList({ properties, isLoading, onPropertySelect, onPropertyEdit }) {
  return (
    <Card className="shadow-lg border-green-100">
      <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <MapPin className="w-5 h-5 text-green-600" />
          Your Properties
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="p-4 border rounded-lg">
                <Skeleton className="h-5 w-48 mb-2" />
                <Skeleton className="h-4 w-32 mb-3" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="space-y-4">
            {properties.map((property) => (
              <div 
                key={property.id}
                className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer"
                onClick={() => onPropertySelect(property)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{property.name}</h3>
                    <p className="text-gray-600 text-sm">{property.location || "Location not specified"}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPropertyEdit(property);
                      }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    {property.size_acres} acres
                  </Badge>
                  {property.climate_zone && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      Zone {property.climate_zone.replace('zone_', '')}
                    </Badge>
                  )}
                  {property.soil_type && (
                    <Badge variant="outline" className="bg-amber-50 text-amber-700">
                      {property.soil_type} soil
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  {property.soil_ph && (
                    <div className="flex items-center gap-1">
                      <Thermometer className="w-4 h-4" />
                      <span>pH {property.soil_ph}</span>
                    </div>
                  )}
                  {property.annual_rainfall && (
                    <div className="flex items-center gap-1">
                      <Droplets className="w-4 h-4" />
                      <span>{property.annual_rainfall}" rain</span>
                    </div>
                  )}
                  {property.sun_exposure && (
                    <div className="flex items-center gap-1">
                      <Sun className="w-4 h-4" />
                      <span>{property.sun_exposure.replace('_', ' ')}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No properties added yet</p>
            <p className="text-sm text-gray-500">Start by adding your first property for assessment</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}