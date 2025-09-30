
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

export default function MedicationForm({ item, onSubmit, onCancel, animalTypes }) {
  const [formData, setFormData] = useState(item || {
    name: "",
    target_animals: [],
    dosage_per_lb: "", // Changed from dosage_per_kg to dosage_per_lb
    dosage_unit: "ml",
    administration_method: "oral",
    withdrawal_period_meat_days: "",
    withdrawal_period_milk_days: "",
    notes: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const processedData = {
      ...formData,
      dosage_per_lb: parseFloat(formData.dosage_per_lb) || 0, // Changed from dosage_per_kg to dosage_per_lb
      withdrawal_period_meat_days: formData.withdrawal_period_meat_days ? parseInt(formData.withdrawal_period_meat_days) : null,
      withdrawal_period_milk_days: formData.withdrawal_period_milk_days ? parseInt(formData.withdrawal_period_milk_days) : null,
    };
    onSubmit(processedData);
  };

  const handleAnimalTypeChange = (animalName) => {
    setFormData(prev => {
      const newTargetAnimals = prev.target_animals.includes(animalName)
        ? prev.target_animals.filter(a => a !== animalName)
        : [...prev.target_animals, animalName];
      return { ...prev, target_animals: newTargetAnimals };
    });
  };

  return (
    <Card className="shadow-lg border-red-100 mb-6">
      <CardHeader>
        <CardTitle>{item ? "Edit Medication" : "Add New Medication"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Medication Name *</Label>
            <Input id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          </div>

          <div className="space-y-3">
            <Label>Target Animals *</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {animalTypes.map(animal => (
                <div key={animal.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`animal-${animal.name}`}
                    checked={formData.target_animals.includes(animal.name)}
                    onCheckedChange={() => handleAnimalTypeChange(animal.name)}
                  />
                  <Label htmlFor={`animal-${animal.name}`} className="capitalize font-normal">{animal.name}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dosage_per_lb">Dosage per lb *</Label> {/* Changed label text and htmlFor */}
              <Input type="number" step="0.01" id="dosage_per_lb" value={formData.dosage_per_lb} onChange={e => setFormData({...formData, dosage_per_lb: e.target.value})} required /> {/* Changed id, value, and onChange */}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dosage_unit">Dosage Unit *</Label>
              <Select value={formData.dosage_unit} onValueChange={v => setFormData({...formData, dosage_unit: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mg">mg</SelectItem>
                  <SelectItem value="ml">ml</SelectItem>
                  <SelectItem value="cc">cc</SelectItem>
                  <SelectItem value="g">g</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
              <Label htmlFor="administration_method">Administration Method</Label>
              <Select value={formData.administration_method} onValueChange={v => setFormData({...formData, administration_method: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="oral">Oral</SelectItem>
                  <SelectItem value="injection">Injection</SelectItem>
                  <SelectItem value="topical">Topical</SelectItem>
                  <SelectItem value="in_water">In Water</SelectItem>
                  <SelectItem value="in_feed">In Feed</SelectItem>
                </SelectContent>
              </Select>
            </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="withdrawal_period_meat_days">Meat Withdrawal (days)</Label>
              <Input type="number" id="withdrawal_period_meat_days" value={formData.withdrawal_period_meat_days} onChange={e => setFormData({...formData, withdrawal_period_meat_days: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="withdrawal_period_milk_days">Milk Withdrawal (days)</Label>
              <Input type="number" id="withdrawal_period_milk_days" value={formData.withdrawal_period_milk_days} onChange={e => setFormData({...formData, withdrawal_period_milk_days: e.target.value})} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-red-600 hover:bg-red-700">{item ? "Update" : "Save"} Medication</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
