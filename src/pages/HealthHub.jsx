import React, { useState, useEffect, useCallback } from "react";
import { Animal, Medication, HealthIssue, Task, Property, AnimalType } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Heart, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import AnimalManager from "../components/healthhub/AnimalManager";
import MedicationGuide from "../components/healthhub/MedicationGuide";
import HealthLibrary from "../components/healthhub/HealthLibrary";
import DosageCalculator from "../components/healthhub/DosageCalculator";
import UpcomingCare from "../components/healthhub/UpcomingCare";
import AnimalTypeManager from "../components/healthhub/AnimalTypeManager";

export default function HealthHub() {
  const [animals, setAnimals] = useState([]);
  const [medications, setMedications] = useState([]);
  const [healthIssues, setHealthIssues] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [properties, setProperties] = useState([]);
  const [animalTypes, setAnimalTypes] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("animals");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        animalsData,
        medicationsData,
        healthIssuesData,
        tasksData,
        propertiesData,
        animalTypesData,
      ] = await Promise.all([
        Animal.list("-created_date"),
        Medication.list("name"),
        HealthIssue.list("name"),
        Task.filter({ category: "animal_care", status: "pending" }, "-due_date"),
        Property.list("-created_date"),
        AnimalType.list("name"),
      ]);

      setAnimals(animalsData);
      setMedications(medicationsData);
      setHealthIssues(healthIssuesData);
      setTasks(tasksData);
      setProperties(propertiesData);
      setAnimalTypes(animalTypesData);

      if (propertiesData.length > 0 && !selectedProperty) {
        setSelectedProperty(propertiesData[0]);
      }
    } catch (error) {
      console.error("Error loading Health Hub data:", error);
    }
    setIsLoading(false);
  }, [selectedProperty]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filterByProperty = (items) => {
    if (!selectedProperty) return items;
    return items.filter(item => item.property_id === selectedProperty.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 p-4 md:p-8">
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
                Health Hub
              </h1>
              <p className="text-gray-600 mt-1">Manage your animals' health and medications</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             {properties.length > 1 && (
                <select
                  className="px-3 py-2 border border-red-300 rounded-lg bg-white"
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
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline">
                        <Settings className="w-4 h-4 mr-2" /> Manage Types
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Manage Animal Types</DialogTitle>
                    </DialogHeader>
                    <AnimalTypeManager animalTypes={animalTypes} onUpdate={loadData} />
                </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-pink-50 border border-pink-200">
            <TabsTrigger value="animals" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Animals</TabsTrigger>
            <TabsTrigger value="medications" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Medications</TabsTrigger>
            <TabsTrigger value="calculator" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Dosage Calculator</TabsTrigger>
            <TabsTrigger value="library" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Health Library</TabsTrigger>
            <TabsTrigger value="care" className="data-[state=active]:bg-pink-600 data-[state=active]:text-white">Upcoming Care</TabsTrigger>
          </TabsList>

          <TabsContent value="animals">
            <AnimalManager 
              animals={filterByProperty(animals)}
              selectedProperty={selectedProperty}
              animalTypes={animalTypes}
              onUpdate={loadData}
              isLoading={isLoading}
              canAddMore={true}
            />
          </TabsContent>
          <TabsContent value="medications">
            <MedicationGuide 
              medications={medications}
              animalTypes={animalTypes}
              isLoading={isLoading}
              onUpdate={loadData}
            />
          </TabsContent>
          <TabsContent value="calculator">
            <DosageCalculator 
                animals={filterByProperty(animals)}
                medications={medications}
                animalTypes={animalTypes}
            />
          </TabsContent>
          <TabsContent value="library">
            <HealthLibrary 
                healthIssues={healthIssues} 
                animalTypes={animalTypes}
                isLoading={isLoading} 
            />
          </TabsContent>
          <TabsContent value="care">
            <UpcomingCare 
                tasks={filterByProperty(tasks)}
                animals={animals} 
                animalTypes={animalTypes}
                isLoading={isLoading} 
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}