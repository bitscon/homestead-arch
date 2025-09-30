import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Lightbulb, 
  Heart, 
  Thermometer, 
  Sun, 
  Droplets,
  AlertTriangle,
  TrendingUp
} from "lucide-react";

const seasonColors = {
  spring: "bg-green-100 text-green-800 border-green-200",
  summer: "bg-yellow-100 text-yellow-800 border-yellow-200",
  fall: "bg-orange-100 text-orange-800 border-orange-200",
  winter: "bg-blue-100 text-blue-800 border-blue-200"
};

const categoryColors = {
  vegetables: "bg-green-100 text-green-800 border-green-200",
  fruits: "bg-red-100 text-red-800 border-red-200", 
  grains: "bg-amber-100 text-amber-800 border-amber-200",
  herbs: "bg-purple-100 text-purple-800 border-purple-200",
  flowers: "bg-pink-100 text-pink-800 border-pink-200",
  cover_crops: "bg-blue-100 text-blue-800 border-blue-200"
};

export default function CropRecommendations({ crops, selectedProperty, isLoading }) {
  const recommendations = useMemo(() => {
    if (!selectedProperty || !crops.length) return [];

    const scored = crops.map(crop => {
      let score = 0;
      let maxScore = 0;
      let reasons = [];
      let warnings = [];

      // Soil pH compatibility (high weight)
      if (selectedProperty.soil_ph && crop.soil_ph_min && crop.soil_ph_max) {
        maxScore += 3;
        if (selectedProperty.soil_ph >= crop.soil_ph_min && selectedProperty.soil_ph <= crop.soil_ph_max) {
          score += 3;
          reasons.push("Perfect soil pH range");
        } else if (Math.abs(selectedProperty.soil_ph - ((crop.soil_ph_min + crop.soil_ph_max) / 2)) <= 0.5) {
          score += 1;
          reasons.push("Acceptable soil pH");
        } else {
          warnings.push(`Soil pH (${selectedProperty.soil_ph}) outside optimal range (${crop.soil_ph_min}-${crop.soil_ph_max})`);
        }
      }

      // Sun exposure compatibility (medium weight)
      if (selectedProperty.sun_exposure && crop.sun_requirement) {
        maxScore += 2;
        const sunCompatibility = {
          full_sun: { full_sun: 2, partial_sun: 1, partial_shade: 0 },
          partial_sun: { full_sun: 1, partial_sun: 2, partial_shade: 1 },
          partial_shade: { partial_sun: 1, partial_shade: 2, full_shade: 1 },
          full_shade: { partial_shade: 1, full_shade: 2 }
        };
        
        const compatScore = sunCompatibility[selectedProperty.sun_exposure]?.[crop.sun_requirement] || 0;
        score += compatScore;
        
        if (compatScore === 2) {
          reasons.push("Ideal sun exposure");
        } else if (compatScore === 1) {
          reasons.push("Good sun exposure");
        } else {
          warnings.push(`Sun exposure mismatch: needs ${crop.sun_requirement.replace('_', ' ')}`);
        }
      }

      // Climate zone considerations (medium weight)
      if (selectedProperty.climate_zone) {
        maxScore += 2;
        const zone = parseInt(selectedProperty.climate_zone.replace('zone_', ''));
        
        // Basic climate suitability heuristics
        if (crop.growing_season === 'summer' && zone >= 4) {
          score += 2;
          reasons.push("Good climate for summer crops");
        } else if (crop.growing_season === 'spring' && zone >= 3) {
          score += 2;
          reasons.push("Suitable spring growing conditions");
        } else if (crop.growing_season === 'fall' && zone <= 8) {
          score += 2;
          reasons.push("Good fall growing conditions");
        } else if (crop.growing_season === 'winter' && zone >= 7) {
          score += 1;
          reasons.push("Possible winter growing");
        } else {
          score += 1;
        }
      }

      // Water needs vs rainfall (low weight)
      if (selectedProperty.annual_rainfall && crop.water_needs) {
        maxScore += 1;
        const rainfall = selectedProperty.annual_rainfall;
        
        if (crop.water_needs === 'low' && rainfall >= 15) {
          score += 1;
          reasons.push("Adequate rainfall for low water needs");
        } else if (crop.water_needs === 'medium' && rainfall >= 25) {
          score += 1;
          reasons.push("Good rainfall for medium water needs");
        } else if (crop.water_needs === 'high' && rainfall >= 35) {
          score += 1;
          reasons.push("Excellent rainfall for high water needs");
        } else if (crop.water_needs === 'high' && rainfall < 20) {
          warnings.push("May need supplemental watering");
        }
      }

      const percentage = maxScore > 0 ? (score / maxScore) * 100 : 50;
      
      return {
        crop,
        score: percentage,
        reasons,
        warnings
      };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 12); // Top 12 recommendations
  }, [crops, selectedProperty]);

  const getCurrentSeasonCrops = () => {
    const month = new Date().getMonth() + 1;
    let currentSeason;
    
    if (month >= 3 && month <= 5) currentSeason = "spring";
    else if (month >= 6 && month <= 8) currentSeason = "summer";
    else if (month >= 9 && month <= 11) currentSeason = "fall";
    else currentSeason = "winter";

    return recommendations.filter(rec => rec.crop.growing_season === currentSeason);
  };

  const getBeginnerFriendlyCrops = () => {
    const easyGrowing = ['lettuce', 'radishes', 'beans', 'basil', 'spinach', 'carrots'];
    return recommendations.filter(rec => 
      easyGrowing.some(easy => rec.crop.name.toLowerCase().includes(easy.toLowerCase()))
    );
  };

  if (!selectedProperty) {
    return (
      <Card className="shadow-lg">
        <CardContent className="p-8 text-center">
          <Lightbulb className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Select a property to get personalized crop recommendations</p>
        </CardContent>
      </Card>
    );
  }

  const currentSeasonCrops = getCurrentSeasonCrops();
  const beginnerCrops = getBeginnerFriendlyCrops();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Lightbulb className="w-6 h-6 text-amber-500" />
        <h2 className="text-2xl font-bold text-gray-900">Crop Recommendations</h2>
      </div>

      {selectedProperty && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-100 border-green-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-green-800 mb-2">Property Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Thermometer className="w-4 h-4 text-blue-500" />
                <span>Zone {selectedProperty.climate_zone?.replace('zone_', '')}</span>
              </div>
              <div className="flex items-center gap-1">
                <Sun className="w-4 h-4 text-yellow-500" />
                <span>{selectedProperty.sun_exposure?.replace('_', ' ')}</span>
              </div>
              {selectedProperty.soil_ph && (
                <div className="flex items-center gap-1">
                  <span>pH {selectedProperty.soil_ph}</span>
                </div>
              )}
              {selectedProperty.annual_rainfall && (
                <div className="flex items-center gap-1">
                  <Droplets className="w-4 h-4 text-blue-500" />
                  <span>{selectedProperty.annual_rainfall}" rain</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {currentSeasonCrops.length > 0 && (
        <Card className="shadow-lg border-amber-100">
          <CardHeader className="bg-gradient-to-r from-amber-50 to-yellow-100 border-b border-amber-200">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-600" />
              Plant This Season
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              {currentSeasonCrops.slice(0, 4).map((rec, index) => (
                <div key={rec.crop.id} className="p-4 bg-white border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{rec.crop.name}</h4>
                    <div className="flex items-center gap-1">
                      {rec.score >= 80 && <Heart className="w-4 h-4 text-red-500 fill-current" />}
                      <span className={`text-sm font-medium ${
                        rec.score >= 80 ? 'text-green-600' : 
                        rec.score >= 60 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {Math.round(rec.score)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mb-3">
                    <Badge className={`${categoryColors[rec.crop.category]} border text-xs`}>
                      {rec.crop.category}
                    </Badge>
                    <Badge className={`${seasonColors[rec.crop.growing_season]} border text-xs`}>
                      {rec.crop.growing_season}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    {rec.reasons.slice(0, 2).map((reason, idx) => (
                      <p key={idx} className="text-xs text-green-700 flex items-center gap-1">
                        <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                        {reason}
                      </p>
                    ))}
                    {rec.warnings.slice(0, 1).map((warning, idx) => (
                      <p key={idx} className="text-xs text-amber-700 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {warning}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {beginnerCrops.length > 0 && (
        <Card className="shadow-lg border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-100 border-b border-blue-200">
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-blue-600" />
              Beginner Friendly
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-4">
              {beginnerCrops.slice(0, 6).map((rec) => (
                <div key={rec.crop.id} className="p-3 bg-white border border-gray-200 rounded-lg text-center">
                  <h4 className="font-semibold text-gray-900 mb-1">{rec.crop.name}</h4>
                  <p className="text-xs text-gray-600 mb-2">{rec.crop.days_to_maturity} days</p>
                  <div className={`text-sm font-medium ${
                    rec.score >= 80 ? 'text-green-600' : 
                    rec.score >= 60 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {Math.round(rec.score)}% match
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-lg border-green-100">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
          <CardTitle>All Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {recommendations.map((rec, index) => (
              <div key={rec.crop.id} className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      {rec.crop.name}
                      {rec.score >= 90 && <Heart className="w-4 h-4 text-red-500 fill-current" />}
                    </h4>
                    <div className="flex gap-2 mt-1">
                      <Badge className={`${categoryColors[rec.crop.category]} border text-xs`}>
                        {rec.crop.category}
                      </Badge>
                      <Badge className={`${seasonColors[rec.crop.growing_season]} border text-xs`}>
                        {rec.crop.growing_season}
                      </Badge>
                    </div>
                  </div>
                  <div className={`text-right ${
                    rec.score >= 80 ? 'text-green-600' : 
                    rec.score >= 60 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    <div className="text-lg font-bold">{Math.round(rec.score)}%</div>
                    <div className="text-xs">match</div>
                  </div>
                </div>

                <div className="space-y-1 mb-3">
                  {rec.reasons.slice(0, 3).map((reason, idx) => (
                    <p key={idx} className="text-xs text-green-700 flex items-center gap-1">
                      <span className="w-1 h-1 bg-green-500 rounded-full flex-shrink-0"></span>
                      {reason}
                    </p>
                  ))}
                </div>

                {rec.warnings.length > 0 && (
                  <div className="space-y-1">
                    {rec.warnings.slice(0, 2).map((warning, idx) => (
                      <p key={idx} className="text-xs text-amber-700 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                        {warning}
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between mt-3 text-xs text-gray-600">
                  <span>{rec.crop.days_to_maturity} days</span>
                  <span>{rec.crop.sun_requirement?.replace('_', ' ')}</span>
                  <span>{rec.crop.water_needs} water</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}