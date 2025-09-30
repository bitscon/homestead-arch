import React, { useState, useEffect, useCallback } from "react";
import { Animal, BreedingEvent, Property, Task, AnimalType } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import BreedingDashboard from "../components/breeding/BreedingDashboard";
import HeatCycleTracker from "../components/breeding/HeatCycleTracker";
import BreedingRecords from "../components/breeding/BreedingRecords";
import GestationTimeline from "../components/breeding/GestationTimeline";
import BreedingCalendar from "../components/breeding/BreedingCalendar";

export default function BreedingTracker() {
  const [animals, setAnimals] = useState([]);
  const [breedingEvents, setBreedingEvents] = useState([]);
  const [properties, setProperties] = useState([]);
  const [animalTypes, setAnimalTypes] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        animalsData,
        eventsData,
        propertiesData,
        animalTypesData,
      ] = await Promise.all([
        Animal.list("-created_date"),
        BreedingEvent.list("-date"),
        Property.list("-created_date"),
        AnimalType.list("name"),
      ]);

      setAnimals(animalsData);
      setBreedingEvents(eventsData);
      setProperties(propertiesData);
      setAnimalTypes(animalTypesData);

      if (propertiesData.length > 0 && !selectedProperty) {
        setSelectedProperty(propertiesData[0]);
      }
    } catch (error) {
      console.error("Error loading breeding data:", error);
    }
    setIsLoading(false);
  }, [selectedProperty]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filterByProperty = (items, propertyField = 'property_id') => {
    if (!selectedProperty) return items;
    return items.filter(item => item[propertyField] === selectedProperty.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-pink-300 hover:bg-pink-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Heart className="w-8 h-8 text-pink-600" />
                Husbandry Hub: Breeding Tracker
              </h1>
              <p className="text-gray-600 mt-1">
                Comprehensive breeding management for your livestock.
              </p>
            </div>
          </div>
          {properties.length > 1 && (
            <select
              className="px-3 py-2 border border-pink-300 rounded-lg bg-white"
              value={selectedProperty?.id || ""}
              onChange={(e) => {
                const property = properties.find((p) => p.id === e.target.value);
                setSelectedProperty(property);
              }}
            >
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-pink-50 border border-pink-200">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Dashboard</TabsTrigger>
            <TabsTrigger value="heat-cycles" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Heat Cycles</TabsTrigger>
            <TabsTrigger value="breeding" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Breeding Records</TabsTrigger>
            <TabsTrigger value="gestation" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Gestation Timeline</TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Breeding Calendar</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <BreedingDashboard 
              animals={filterByProperty(animals)}
              breedingEvents={filterByProperty(breedingEvents)}
              animalTypes={animalTypes}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>
          <TabsContent value="heat-cycles">
            <HeatCycleTracker
              animals={filterByProperty(animals)}
              breedingEvents={filterByProperty(breedingEvents)}
              animalTypes={animalTypes}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>
          <TabsContent value="breeding">
            <BreedingRecords
              animals={filterByProperty(animals)}
              breedingEvents={filterByProperty(breedingEvents)}
              animalTypes={animalTypes}
              selectedProperty={selectedProperty}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>
          <TabsContent value="gestation">
            <GestationTimeline
              animals={filterByProperty(animals)}
              breedingEvents={filterByProperty(breedingEvents)}
              animalTypes={animalTypes}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>
          <TabsContent value="calendar">
            <BreedingCalendar
              animals={filterByProperty(animals)}
              breedingEvents={filterByProperty(breedingEvents)}
              animalTypes={animalTypes}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}