import React, { useState, useEffect } from "react";
import { Property, Task, Infrastructure, CropRotation } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Sprout, 
  Plus, 
  MapPin, 
  Calendar, 
  TrendingUp,
  Thermometer,
  Droplets,
  Sun
} from "lucide-react";

import QuickStats from "../components/dashboard/QuickStats";
import RecentTasks from "../components/dashboard/RecentTasks";
import WeatherOverview from "../components/dashboard/WeatherOverview";
import CropRotationPreview from "../components/dashboard/CropRotationPreview";

export default function Dashboard() {
  const [properties, setProperties] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [infrastructure, setInfrastructure] = useState([]);
  const [rotations, setRotations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [propertiesData, tasksData, infraData, rotationsData] = await Promise.all([
        Property.list("-created_date", 5),
        Task.filter({ status: "pending" }, "-due_date", 8),
        Infrastructure.filter({ status: "planned" }, "-priority", 5),
        CropRotation.list("-created_date", 6)
      ]);
      
      setProperties(propertiesData);
      setTasks(tasksData);
      setInfrastructure(infraData);
      setRotations(rotationsData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
    setIsLoading(false);
  };

  const currentSeason = () => {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return "Spring";
    if (month >= 6 && month <= 8) return "Summer";
    if (month >= 9 && month <= 11) return "Fall";
    return "Winter";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Strategic Planning Hub
            </h1>
            <p className="text-gray-600 text-lg">
              Plan, assess, and strategically manage your homestead's future
            </p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Link to={createPageUrl("PropertyAssessment")} className="flex-1 md:flex-none">
              <Button variant="outline" className="w-full border-green-300 hover:bg-green-50">
                <MapPin className="w-4 h-4 mr-2" />
                Assess Property
              </Button>
            </Link>
            <Link to={createPageUrl("CropPlanner")} className="flex-1 md:flex-none">
              <Button className="w-full bg-green-600 hover:bg-green-700">
                <Sprout className="w-4 h-4 mr-2" />
                Plan Crops
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          <QuickStats 
            title="Properties" 
            value={properties.length}
            icon={MapPin}
            bgColor="bg-green-500"
            description="Mapped areas"
          />
          <QuickStats 
            title="Planning Tasks" 
            value={tasks.length}
            icon={Calendar}
            bgColor="bg-amber-500"
            description="Strategic items"
          />
          <QuickStats 
            title="Projects" 
            value={infrastructure.length}
            icon={TrendingUp}
            bgColor="bg-blue-500"
            description="In planning"
          />
          <QuickStats 
            title="Season" 
            value={currentSeason()}
            icon={Sun}
            bgColor="bg-orange-500"
            description="Current growing"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <RecentTasks 
              tasks={tasks}
              isLoading={isLoading}
              onTaskUpdate={loadDashboardData}
            />
            <CropRotationPreview 
              rotations={rotations}
              isLoading={isLoading}
            />
          </div>

          <div className="space-y-6">
            <WeatherOverview />
            {properties.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg border border-green-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Properties</h3>
                <div className="space-y-3">
                  {properties.map((property) => (
                    <div key={property.id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <h4 className="font-medium text-gray-900">{property.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {property.size_acres} acres • Zone {property.climate_zone?.replace('zone_', '')}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <Thermometer className="w-3 h-3" />
                          <span>pH {property.soil_ph || 'Unknown'}</span>
                        </div>
                        {property.annual_rainfall && (
                          <div className="flex items-center gap-1">
                            <Droplets className="w-3 h-3" />
                            <span>{property.annual_rainfall}"</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}