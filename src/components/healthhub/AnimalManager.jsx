import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Animal } from "@/api/entities";
import { Plus, Edit, Trash2, PawPrint, Heart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, differenceInYears, differenceInMonths } from 'date-fns';

const AnimalForm = ({ item, onSubmit, onCancel, propertyId, animalTypes }) => {
  const [formData, setFormData] = useState(item || {
    name: "", type: animalTypes[0]?.name || "", breed: "", birth_date: "", weight_lbs: "", gender: "female", notes: "", photo_url: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, property_id: propertyId });
  };

  const getIconForType = (typeName) => {
      const type = animalTypes.find(t => t.name === typeName);
      return type ? type.icon : '🐾';
  }

  return (
    <Card className="shadow-lg border-red-100 mb-6">
      <CardHeader><CardTitle>{item ? "Edit Animal Profile" : "Add New Animal"}</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{animalTypes.map(type => <SelectItem key={type.id} value={type.name}>{type.icon} {type.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="breed">Breed</Label>
              <Input id="breed" value={formData.breed} onChange={e => setFormData({...formData, breed: e.target.value})} />
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="birth_date">Birth Date</Label>
              <Input type="date" id="birth_date" value={formData.birth_date} onChange={e => setFormData({...formData, birth_date: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight_lbs">Weight (lbs)</Label>
              <Input type="number" id="weight_lbs" value={formData.weight_lbs} onChange={e => setFormData({...formData, weight_lbs: parseFloat(e.target.value)})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={v => setFormData({...formData, gender: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="photo_url">Photo URL</Label>
            <Input id="photo_url" value={formData.photo_url} onChange={e => setFormData({...formData, photo_url: e.target.value})} placeholder="https://example.com/photo.jpg" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-red-600 hover:bg-red-700">{item ? "Update" : "Save"} Animal</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default function AnimalManager({ animals, selectedProperty, onUpdate, isLoading, animalTypes, canAddMore = true }) {
  const [showForm, setShowForm] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);

  const handleSubmit = async (formData) => {
    try {
      if (editingAnimal) {
        await Animal.update(editingAnimal.id, formData);
      } else {
        await Animal.create(formData);
      }
      resetForm();
      onUpdate();
    } catch (error) {
      console.error("Error saving animal:", error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingAnimal(null);
  };

  const handleEdit = (item) => {
    setEditingAnimal(item);
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure? This will delete the animal's profile permanently.")) {
      await Animal.delete(itemId);
      onUpdate();
    }
  };
  
  const getAge = (birthDate) => {
    if (!birthDate) return 'Unknown';
    const now = new Date();
    const dob = new Date(birthDate);
    const years = differenceInYears(now, dob);
    const months = differenceInMonths(now, dob) % 12;
    if (years > 0) return `${years} year${years > 1 ? 's' : ''}, ${months} mo`;
    return `${months} month${months > 1 ? 's' : ''} old`;
  };

  const getIconForType = (typeName) => {
      const type = animalTypes.find(t => t.name === typeName);
      return type ? type.icon : '🐾';
  }

  return (
    <Card className="shadow-lg border-pink-100">
      <CardHeader className="bg-gradient-to-r from-pink-50 to-red-100 border-b border-pink-200">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <Heart className="w-5 h-5 text-pink-600" />
            Animal Registry
          </CardTitle>
          {canAddMore && (
            <Button onClick={() => { setEditingAnimal(null); setShowForm(!showForm); }} className="bg-pink-600 hover:bg-pink-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Animal
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {showForm && (
          <AnimalForm
            item={editingAnimal}
            onSubmit={handleSubmit}
            onCancel={resetForm}
            propertyId={selectedProperty?.id}
            animalTypes={animalTypes}
          />
        )}

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
          </div>
        ) : animals.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {animals.map((animal) => (
              <Card key={animal.id} className="shadow-lg border-red-100 overflow-hidden">
                <CardHeader className="p-0">
                  <div className="h-32 bg-gray-200 flex items-center justify-center">
                    {animal.photo_url ? (
                      <img src={animal.photo_url} alt={animal.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-5xl">{getIconForType(animal.type)}</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{animal.name}</h3>
                      <p className="text-sm text-gray-600 capitalize">{animal.breed || animal.type}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="outline" onClick={() => handleEdit(animal)}><Edit className="w-4 h-4" /></Button>
                      <Button size="icon" variant="destructive" onClick={() => handleDelete(animal.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="font-semibold">Age:</div><div>{getAge(animal.birth_date)}</div>
                    <div className="font-semibold">Weight:</div><div>{animal.weight_lbs ? `${animal.weight_lbs} lbs` : 'N/A'}</div>
                    <div className="font-semibold">Gender:</div><div className="capitalize">{animal.gender}</div>
                  </div>
                  {animal.notes && <p className="text-sm text-gray-700 mt-4 p-2 bg-red-50 rounded-md">{animal.notes}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <PawPrint className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No animal profiles found.</p>
            <p className="text-sm text-gray-500">Add your first animal to get started!</p>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}