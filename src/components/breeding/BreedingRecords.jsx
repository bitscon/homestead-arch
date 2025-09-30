import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BreedingEvent, Animal, Task } from "@/api/entities";
import { Plus, Heart, Edit, Trash2, Baby, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, addDays } from "date-fns";

const getDefaultGestation = (animalType) => {
  const gestationPeriods = {
    'Cow': 280,
    'Goat': 150,
    'Sheep': 145,
    'Pig': 114,
    'Horse': 340,
    'Chicken': 21,
    'Rabbit': 31
  };
  return gestationPeriods[animalType] || 150;
};

const BreedingForm = ({ item, onSubmit, onCancel, animals, animalTypes, selectedProperty }) => {
  const [formData, setFormData] = useState(item || {
    animal_id: "",
    event_type: "breeding",
    date: format(new Date(), 'yyyy-MM-dd'),
    partner_animal_id: "",
    partner_name: "",
    breeding_method: "natural",
    notes: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const animal = animals.find(a => a.id === formData.animal_id);
    if (!animal) return;

    const gestationPeriod = animal.gestation_period || getDefaultGestation(animal.type);
    const expectedDueDate = addDays(new Date(formData.date), gestationPeriod);

    const breedingData = {
      ...formData,
      expected_due_date: format(expectedDueDate, 'yyyy-MM-dd'),
      property_id: selectedProperty?.id
    };

    try {
      if (item) {
        await BreedingEvent.update(item.id, breedingData);
      } else {
        await BreedingEvent.create(breedingData);
        // Update animal status to 'bred'
        await Animal.update(formData.animal_id, { breeding_status: 'bred' });
        
        // Create calendar task for pregnancy check
        await Task.create({
          title: `Pregnancy check for ${animal.name}`,
          description: `Check if ${animal.name} is pregnant from breeding on ${format(new Date(formData.date), 'MMM d, yyyy')}`,
          category: 'animal_care',
          priority: 'medium',
          due_date: format(addDays(new Date(formData.date), 30), 'yyyy-MM-dd'),
          animal_id: formData.animal_id,
          property_id: selectedProperty?.id
        });
      }
      
      onSubmit();
    } catch (error) {
      console.error("Error saving breeding record:", error);
    }
  };

  const femaleAnimals = animals.filter(a => a.gender === 'female');
  const maleAnimals = animals.filter(a => a.gender === 'male');

  const getIconForType = (typeName) => {
    if (!animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === typeName);
    return type ? type.icon : '🐾';
  };

  return (
    <Card className="shadow-lg border-pink-100 mb-6">
      <CardHeader>
        <CardTitle>{item ? "Edit Breeding Record" : "Record Breeding Event"}</CardTitle>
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
              <Label htmlFor="date">Breeding Date *</Label>
              <Input type="date" id="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="breeding_method">Breeding Method *</Label>
              <Select value={formData.breeding_method} onValueChange={v => setFormData({...formData, breeding_method: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="natural">Natural Breeding</SelectItem>
                  <SelectItem value="artificial_insemination">Artificial Insemination</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="partner_animal_id">Breeding Partner (Optional)</Label>
              <Select value={formData.partner_animal_id} onValueChange={v => setFormData({...formData, partner_animal_id: v, partner_name: ""})}>
                <SelectTrigger><SelectValue placeholder="Select male animal..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>None</SelectItem>
                  {maleAnimals.map(animal => (
                    <SelectItem key={animal.id} value={animal.id}>
                      {getIconForType(animal.type)} {animal.name} ({animal.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!formData.partner_animal_id && (
            <div className="space-y-2">
              <Label htmlFor="partner_name">External Partner Name</Label>
              <Input 
                id="partner_name" 
                value={formData.partner_name} 
                onChange={e => setFormData({...formData, partner_name: e.target.value})}
                placeholder="Name of external breeding partner"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea 
              id="notes" 
              value={formData.notes} 
              onChange={e => setFormData({...formData, notes: e.target.value})}
              placeholder="Breeding observations, conditions, etc."
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-pink-600 hover:bg-pink-700">
              {item ? "Update" : "Record"} Breeding
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default function BreedingRecords({ animals, breedingEvents, animalTypes, selectedProperty, onUpdate, isLoading }) {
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
    if (window.confirm("Are you sure? This will delete the breeding record permanently.")) {
      await BreedingEvent.delete(itemId);
      onUpdate();
    }
  };

  const getAnimalName = (animalId) => {
    const animal = animals.find(a => a.id === animalId);
    return animal ? animal.name : 'Unknown';
  };

  const getPartnerName = (record) => {
    if (record.partner_animal_id) {
      const partner = animals.find(a => a.id === record.partner_animal_id);
      return partner ? partner.name : 'Unknown';
    }
    return record.partner_name || 'Unknown';
  };

  const getIconForAnimal = (animalId) => {
    const animal = animals.find(a => a.id === animalId);
    if (!animal || !animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === animal.type);
    return type ? type.icon : '🐾';
  };

  const breedingRecords = breedingEvents
    .filter(e => e.event_type === 'breeding')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Heart className="w-6 h-6 text-pink-600" /> Breeding Records
        </h2>
        <Button onClick={() => { setEditingItem(null); setShowForm(!showForm); }} className="bg-pink-600 hover:bg-pink-700">
          <Plus className="w-4 h-4 mr-2" /> Record Breeding
        </Button>
      </div>

      {showForm && (
        <BreedingForm
          item={editingItem}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingItem(null); }}
          animals={animals}
          animalTypes={animalTypes}
          selectedProperty={selectedProperty}
        />
      )}

      {breedingRecords.length > 0 ? (
        <Card className="shadow-lg border-pink-100">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-pink-50">
                  <tr>
                    <th className="p-3 text-left">Date</th>
                    <th className="p-3 text-left">Female</th>
                    <th className="p-3 text-left">Partner</th>
                    <th className="p-3 text-left">Method</th>
                    <th className="p-3 text-left">Due Date</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {breedingRecords.map((record) => (
                    <tr key={record.id} className="border-b hover:bg-pink-50">
                      <td className="p-3">{format(new Date(record.date), 'MMM d, yyyy')}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span>{getIconForAnimal(record.animal_id)}</span>
                          <span>{getAnimalName(record.animal_id)}</span>
                        </div>
                      </td>
                      <td className="p-3">{getPartnerName(record)}</td>
                      <td className="p-3">
                        <Badge variant="outline">
                          {record.breeding_method === 'natural' ? 'Natural' : 'AI'}
                        </Badge>
                      </td>
                      <td className="p-3">
                        {record.expected_due_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-pink-600" />
                            {format(new Date(record.expected_due_date), 'MMM d, yyyy')}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(record)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete(record.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-12">
          <Heart className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">No breeding records found.</p>
          <p className="text-sm text-gray-500">Start by recording your first breeding event.</p>
        </Card>
      )}
    </div>
  );
}