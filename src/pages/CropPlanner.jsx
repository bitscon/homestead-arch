
import React, { useState, useEffect, useCallback } from "react";
import { Crop, CropRotation, Property } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import CropDatabase from "../components/crops/CropDatabase";
import RotationPlanner from "../components/crops/RotationPlanner";
import PlantingCalendar from "../components/crops/PlantingCalendar";
import CropRecommendations from "../components/crops/CropRecommendations";

export default function CropPlanner() {
  const [crops, setCrops] = useState([]);
  const [rotations, setRotations] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("database");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cropsData, rotationsData, propertiesData] = await Promise.all([
        Crop.list("name"),
        CropRotation.list("-created_date"),
        Property.list("-created_date")
      ]);
      
      setCrops(cropsData);
      setRotations(rotationsData);
      setProperties(propertiesData);
      
      if (propertiesData.length > 0 && !selectedProperty) {
        setSelectedProperty(propertiesData[0]);
      }
    } catch (error) {
      console.error("Error loading crop planning data:", error);
    }
    setIsLoading(false);
  }, [selectedProperty]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-green-300 hover:bg-green-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Sprout className="w-8 h-8 text-green-600" />
                Crop Planner
              </h1>
              <p className="text-gray-600 mt-1">Plan your crops, rotations, and planting schedule</p>
            </div>
          </div>
          
          {properties.length > 1 && (
            <select 
              className="px-3 py-2 border border-green-300 rounded-lg bg-white"
              value={selectedProperty?.id || ""}
              onChange={(e) => {
                const property = properties.find(p => p.id === e.target.value);
                setSelectedProperty(property);
              }}
            >
              {properties.map(property => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-green-50 border border-green-200">
            <TabsTrigger 
              value="database" 
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              Crop Database
            </TabsTrigger>
            <TabsTrigger 
              value="rotations"
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              Rotation Plans
            </TabsTrigger>
            <TabsTrigger 
              value="calendar"
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              Planting Calendar
            </TabsTrigger>
            <TabsTrigger 
              value="recommendations"
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
            >
              Recommendations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="database" className="space-y-6">
            <CropDatabase 
              crops={crops}
              isLoading={isLoading}
              selectedProperty={selectedProperty}
            />
          </TabsContent>

          <TabsContent value="rotations" className="space-y-6">
            <RotationPlanner 
              crops={crops}
              rotations={rotations}
              selectedProperty={selectedProperty}
              onRotationUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="calendar" className="space-y-6">
            <PlantingCalendar 
              rotations={rotations}
              selectedProperty={selectedProperty}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-6">
            <CropRecommendations 
              crops={crops}
              selectedProperty={selectedProperty}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
