import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Sprout, 
  Sun, 
  Droplets, 
  Clock, 
  Thermometer,
  Heart,
  X
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const categoryColors = {
  vegetables: "bg-green-100 text-green-800 border-green-200",
  fruits: "bg-red-100 text-red-800 border-red-200",
  grains: "bg-amber-100 text-amber-800 border-amber-200",
  herbs: "bg-purple-100 text-purple-800 border-purple-200",
  flowers: "bg-pink-100 text-pink-800 border-pink-200",
  cover_crops: "bg-blue-100 text-blue-800 border-blue-200"
};

const familyColors = {
  nightshade: "bg-red-50 text-red-700",
  brassica: "bg-green-50 text-green-700",
  legume: "bg-blue-50 text-blue-700",
  cucurbit: "bg-orange-50 text-orange-700",
  allium: "bg-purple-50 text-purple-700",
  carrot: "bg-amber-50 text-amber-700",
  grass: "bg-lime-50 text-lime-700",
  other: "bg-gray-50 text-gray-700"
};

export default function CropDatabase({ crops, isLoading, selectedProperty }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCrop, setSelectedCrop] = useState(null);

  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || crop.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getSuitabilityForProperty = (crop) => {
    if (!selectedProperty) return "unknown";
    
    let score = 0;
    let factors = 0;

    // Check soil pH compatibility
    if (selectedProperty.soil_ph && crop.soil_ph_min && crop.soil_ph_max) {
      factors++;
      if (selectedProperty.soil_ph >= crop.soil_ph_min && selectedProperty.soil_ph <= crop.soil_ph_max) {
        score++;
      }
    }

    // Check sun requirements vs property exposure
    if (selectedProperty.sun_exposure && crop.sun_requirement) {
      factors++;
      const sunCompatibility = {
        full_sun: ["full_sun"],
        partial_sun: ["full_sun", "partial_sun"],
        partial_shade: ["partial_sun", "partial_shade"],
        full_shade: ["partial_shade", "full_shade"]
      };
      
      if (sunCompatibility[selectedProperty.sun_exposure]?.includes(crop.sun_requirement)) {
        score++;
      }
    }

    if (factors === 0) return "unknown";
    return score / factors >= 0.5 ? "good" : "poor";
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="shadow-lg border-green-100">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <Sprout className="w-5 h-5 text-green-600" />
              Crop Database
            </CardTitle>
            <div className="flex flex-col md:flex-row gap-4 mt-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search crops..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="vegetables">Vegetables</SelectItem>
                  <SelectItem value="fruits">Fruits</SelectItem>
                  <SelectItem value="grains">Grains</SelectItem>
                  <SelectItem value="herbs">Herbs</SelectItem>
                  <SelectItem value="flowers">Flowers</SelectItem>
                  <SelectItem value="cover_crops">Cover Crops</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-20 mb-3" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredCrops.map((crop) => {
                  const suitability = getSuitabilityForProperty(crop);
                  return (
                    <div 
                      key={crop.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                        selectedCrop?.id === crop.id ? 'border-green-500 bg-green-50' : 'border-gray-200'
                      }`}
                      onClick={() => setSelectedCrop(crop)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{crop.name}</h3>
                        {suitability === "good" && (
                          <Heart className="w-4 h-4 text-green-500 fill-current" />
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge className={`${categoryColors[crop.category]} border text-xs`}>
                          {crop.category}
                        </Badge>
                        <Badge className={`${familyColors[crop.plant_family]} border text-xs`}>
                          {crop.plant_family}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{crop.days_to_maturity}d</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Sun className="w-3 h-3" />
                          <span>{crop.sun_requirement?.replace('_', ' ')}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Droplets className="w-3 h-3" />
                          <span>{crop.water_needs}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="shadow-lg border-green-100">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
            <CardTitle className="flex items-center justify-between">
              <span>Crop Details</span>
              {selectedCrop && (
                <button onClick={() => setSelectedCrop(null)}>
                  <X className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                </button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {selectedCrop ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedCrop.name}</h3>
                  <div className="flex gap-2 mb-4">
                    <Badge className={`${categoryColors[selectedCrop.category]} border`}>
                      {selectedCrop.category}
                    </Badge>
                    <Badge className={`${familyColors[selectedCrop.plant_family]} border`}>
                      {selectedCrop.plant_family} family
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Growing Season:</span>
                    <span className="font-medium capitalize">{selectedCrop.growing_season}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Days to Maturity:</span>
                    <span className="font-medium">{selectedCrop.days_to_maturity} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sun Requirement:</span>
                    <span className="font-medium">{selectedCrop.sun_requirement?.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Water Needs:</span>
                    <span className="font-medium capitalize">{selectedCrop.water_needs}</span>
                  </div>
                  {selectedCrop.soil_ph_min && selectedCrop.soil_ph_max && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Soil pH Range:</span>
                      <span className="font-medium">{selectedCrop.soil_ph_min} - {selectedCrop.soil_ph_max}</span>
                    </div>
                  )}
                </div>

                {selectedProperty && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Property Compatibility</h4>
                    <div className={`text-sm ${
                      getSuitabilityForProperty(selectedCrop) === 'good' ? 'text-green-700' : 
                      getSuitabilityForProperty(selectedCrop) === 'poor' ? 'text-red-700' : 'text-gray-700'
                    }`}>
                      {getSuitabilityForProperty(selectedCrop) === 'good' && "✓ Well suited for your property"}
                      {getSuitabilityForProperty(selectedCrop) === 'poor' && "⚠ May need special care on your property"}
                      {getSuitabilityForProperty(selectedCrop) === 'unknown' && "? Compatibility unknown"}
                    </div>
                  </div>
                )}

                {selectedCrop.companion_plants && selectedCrop.companion_plants.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Good Companions</h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedCrop.companion_plants.map((plant, index) => (
                        <Badge key={index} variant="outline" className="bg-green-50 text-green-700 text-xs">
                          {plant}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCrop.avoid_plants && selectedCrop.avoid_plants.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Avoid Planting With</h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedCrop.avoid_plants.map((plant, index) => (
                        <Badge key={index} variant="outline" className="bg-red-50 text-red-700 text-xs">
                          {plant}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Sprout className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Select a crop to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}