import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BreedingEvent, Task } from "@/api/entities";
import { Plus, Thermometer, Edit, Trash2, Calendar, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, addDays, differenceInDays } from "date-fns";

const HeatCycleForm = ({ item, onSubmit, onCancel, animals, animalTypes, selectedProperty }) => {
  const [formData, setFormData] = useState(item || {
    animal_id: "",
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const heatData = {
      ...formData,
      event_type: 'heat_cycle',
      property_id: selectedProperty?.id
    };

    try {
      if (item) {
        await BreedingEvent.update(item.id, heatData);
      } else {
        await BreedingEvent.create(heatData);
        
        // Create reminder task for next expected heat cycle
        const animal = animals.find(a => a.id === formData.animal_id);
        if (animal) {
          const cycleLength = animal.heat_cycle_length || 21;
          const nextHeatDate = addDays(new Date(formData.date), cycleLength);
          
          await Task.create({
            title: `${animal.name} - Expected Heat Cycle`,
            description: `Monitor ${animal.name} for signs of heat cycle. Last cycle was on ${format(new Date(formData.date), 'MMM d, yyyy')}`,
            category: 'animal_care',
            priority: 'medium',
            due_date: format(nextHeatDate, 'yyyy-MM-dd'),
            animal_id: formData.animal_id,
            property_id: selectedProperty?.id
          });
        }
      }
      
      onSubmit();
    } catch (error) {
      console.error("Error saving heat cycle record:", error);
    }
  };

  const femaleAnimals = animals.filter(a => a.gender === 'female' && a.breeding_status !== 'retired');

  const getIconForType = (typeName) => {
    if (!animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === typeName);
    return type ? type.icon : '🐾';
  };

  return (
    <Card className="shadow-lg border-orange-100 mb-6">
      <CardHeader>
        <CardTitle>{item ? "Edit Heat Cycle Record" : "Record Heat Cycle"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="animal_id">Female Animal *</Label>
              <Select value={formData.animal_id} onValueChange={v => setFormData({...formData, animal_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select female animal..." /></SelectTrigger>
                <SelectContent>
                  {femaleAnimals.map(animal => (
                    <SelectItem key={animal.id} value={animal.id}>
                      {getIconForType(animal.type)} {animal.name} ({animal.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Heat Cycle Date *</Label>
              <Input type="date" id="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observations & Notes</Label>
            <Textarea 
              id="notes" 
              value={formData.notes} 
              onChange={e => setFormData({...formData, notes: e.target.value})}
              placeholder="Record behavioral changes, physical signs, or other observations..."
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-orange-600 hover:bg-orange-700">
              {item ? "Update" : "Record"} Heat Cycle
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default function HeatCycleTracker({ animals, breedingEvents, animalTypes, onUpdate, isLoading }) {
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const handleSubmit = async () => {
    setShowForm(false);
    setEditingItem(null);
    onUpdate();
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure? This will delete the heat cycle record permanently.")) {
      await BreedingEvent.delete(itemId);
      onUpdate();
    }
  };

  const getAnimalName = (animalId) => {
    const animal = animals.find(a => a.id === animalId);
    return animal ? animal.name : 'Unknown';
  };

  const getIconForAnimal = (animalId) => {
    const animal = animals.find(a => a.id === animalId);
    if (!animal || !animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === animal.type);
    return type ? type.icon : '🐾';
  };

  const predictNextHeat = (animalId, lastHeatDate) => {
    const animal = animals.find(a => a.id === animalId);
    if (!animal) return null;
    const cycleLength = animal.heat_cycle_length || 21;
    return addDays(new Date(lastHeatDate), cycleLength);
  };

  const heatCycleRecords = breedingEvents
    .filter(e => e.event_type === 'heat_cycle')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Group by animal for better display
  const animalHeatHistory = animals
    .filter(a => a.gender === 'female')
    .map(animal => {
      const cycles = heatCycleRecords.filter(record => record.animal_id === animal.id);
      const lastCycle = cycles[0];
      const nextExpected = lastCycle ? predictNextHeat(animal.id, lastCycle.date) : null;
      const daysUntilNext = nextExpected ? differenceInDays(nextExpected, new Date()) : null;

      return {
        ...animal,
        cycles,
        lastCycle,
        nextExpected,
        daysUntilNext
      };
    })
    .filter(animal => animal.cycles.length > 0 || animal.breeding_status !== 'retired');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Thermometer className="w-6 h-6 text-orange-600" /> Heat Cycle Tracker
        </h2>
        <Button onClick={() => { setEditingItem(null); setShowForm(!showForm); }} className="bg-orange-600 hover:bg-orange-700">
          <Plus className="w-4 h-4 mr-2" /> Record Heat Cycle
        </Button>
      </div>

      {showForm && (
        <HeatCycleForm
          item={editingItem}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingItem(null); }}
          animals={animals}
          animalTypes={animalTypes}
        />
      )}

      {animalHeatHistory.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {animalHeatHistory.map((animal) => (
            <Card key={animal.id} className="shadow-lg border-orange-100">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-100 border-b border-orange-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getIconForAnimal(animal.id)}</span>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{animal.name}</h3>
                      <p className="text-sm text-gray-600">{animal.type} • {animal.breed}</p>
                    </div>
                  </div>
                  <Badge variant={animal.breeding_status === 'open' ? "secondary" : "default"}>
                    {animal.breeding_status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-4">
                  {animal.lastCycle && (
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-700">Last Heat Cycle</span>
                        <span className="text-sm text-gray-600">
                          {format(new Date(animal.lastCycle.date), 'MMM d, yyyy')}
                        </span>
                      </div>
                      {animal.nextExpected && (
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-700">Next Expected</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                              {format(animal.nextExpected, 'MMM d, yyyy')}
                            </span>
                            <Badge variant={animal.daysUntilNext <= 3 ? "destructive" : "outline"}>
                              {animal.daysUntilNext < 0 ? 'Overdue' :
                               animal.daysUntilNext === 0 ? 'Today' :
                               animal.daysUntilNext === 1 ? 'Tomorrow' :
                               `${animal.daysUntilNext} days`}
                            </Badge>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Recent Heat Cycles</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {animal.cycles.slice(0, 3).map((cycle) => (
                        <div key={cycle.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-700">
                            {format(new Date(cycle.date), 'MMM d, yyyy')}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleEdit(cycle)}>
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleDelete(cycle.id)}>
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      {animal.cycles.length > 3 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{animal.cycles.length - 3} more records
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Thermometer className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">No heat cycles recorded yet</p>
          <p className="text-sm text-gray-500">Start tracking your animals' reproductive cycles</p>
        </Card>
      )}
    </div>
  );
}