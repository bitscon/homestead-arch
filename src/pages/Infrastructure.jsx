
import React, { useState, useEffect, useCallback } from "react";
import { Infrastructure, Property } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Hammer, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import InfrastructureOverview from "../components/infrastructure/InfrastructureOverview";
import ProjectPlanner from "../components/infrastructure/ProjectPlanner";
import CostEstimator from "../components/infrastructure/CostEstimator";
import TimelineView from "../components/infrastructure/TimelineView";

export default function InfrastructurePage() {
  const [infrastructure, setInfrastructure] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [infrastructureData, propertiesData] = await Promise.all([
        Infrastructure.list("-created_date"),
        Property.list("-created_date")
      ]);
      
      setInfrastructure(infrastructureData);
      setProperties(propertiesData);
      
      // Only set selectedProperty if it hasn't been set yet or if the previous selection is no longer valid
      if (propertiesData.length > 0 && (!selectedProperty || !propertiesData.some(p => p.id === selectedProperty.id))) {
        setSelectedProperty(propertiesData[0]);
      }
    } catch (error) {
      console.error("Error loading infrastructure data:", error);
    }
    setIsLoading(false);
  }, [selectedProperty]); // `selectedProperty` is a dependency because `loadData` uses it in the `if` condition

  useEffect(() => {
    loadData();
  }, [loadData]); // `loadData` is now memoized by useCallback, so it's safe to put it here

  const filteredInfrastructure = selectedProperty 
    ? infrastructure.filter(item => item.property_id === selectedProperty.id)
    : infrastructure;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-gray-300 hover:bg-gray-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Hammer className="w-8 h-8 text-blue-600" />
                Infrastructure Planning
              </h1>
              <p className="text-gray-600 mt-1">Plan and track your homestead infrastructure projects</p>
            </div>
          </div>
          
          {properties.length > 1 && (
            <select 
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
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
          <TabsList className="grid w-full grid-cols-4 bg-gray-50 border border-gray-200">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="planner"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
              Project Planner
            </TabsTrigger>
            <TabsTrigger 
              value="costs"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
              Cost Estimator
            </TabsTrigger>
            <TabsTrigger 
              value="timeline"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
              Timeline
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <InfrastructureOverview 
              infrastructure={filteredInfrastructure}
              selectedProperty={selectedProperty}
              isLoading={isLoading}
              onUpdate={loadData}
            />
          </TabsContent>

          <TabsContent value="planner" className="space-y-6">
            <ProjectPlanner 
              infrastructure={filteredInfrastructure}
              selectedProperty={selectedProperty}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="costs" className="space-y-6">
            <CostEstimator 
              infrastructure={filteredInfrastructure}
              selectedProperty={selectedProperty}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            <TimelineView 
              infrastructure={filteredInfrastructure}
              selectedProperty={selectedProperty}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
