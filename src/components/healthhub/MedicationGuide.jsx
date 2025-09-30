
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Syringe, Search, Info, Plus, Edit, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Medication } from "@/api/entities";
import MedicationForm from './MedicationForm';

export default function MedicationGuide({ medications, isLoading, onUpdate, animalTypes }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMed, setSelectedMed] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const filteredMeds = medications.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (formData) => {
    try {
      if (editingItem) {
        await Medication.update(editingItem.id, formData);
      } else {
        await Medication.create(formData);
      }
      resetForm();
      onUpdate();
    } catch (error) {
      console.error("Error saving medication:", error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure you want to delete this medication?")) {
      await Medication.delete(itemId);
      onUpdate();
      if (selectedMed?.id === itemId) {
        setSelectedMed(null);
      }
    }
  };
  
  const getTypeInfo = (typeName) => animalTypes.find(t => t.name === typeName) || { color_class: 'bg-gray-200 text-gray-800' };

  return (
    <>
      {showForm && (
        <MedicationForm
          item={editingItem}
          onSubmit={handleSubmit}
          onCancel={resetForm}
          animalTypes={animalTypes}
        />
      )}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="shadow-lg border-red-100">
            <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100 border-b border-red-200">
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
                  <Syringe className="w-5 h-5 text-red-600" />
                  Medication Guide
                </CardTitle>
                <Button onClick={() => { setEditingItem(null); setShowForm(!showForm); }} className="bg-red-600 hover:bg-red-700">
                  <Plus className="w-4 h-4 mr-2" /> Add Medication
                </Button>
              </div>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search medications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="space-y-4">
                  {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredMeds.map((med) => (
                    <div
                      key={med.id}
                      className={`p-4 border rounded-lg transition-all duration-200 hover:shadow-md ${selectedMed?.id === med.id ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-grow" onClick={() => setSelectedMed(med)}>
                          <h3 className="font-semibold text-gray-900 cursor-pointer">{med.name}</h3>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {med.target_animals.map(animalName => {
                                const typeInfo = getTypeInfo(animalName);
                                return <Badge key={animalName} variant="secondary" className={`${typeInfo.color_class} text-xs`}>{animalName}</Badge>
                            })}
                          </div>
                        </div>
                        <div className="flex gap-1 ml-2">
                          <Button size="icon" variant="outline" onClick={() => handleEdit(med)}><Edit className="w-4 h-4" /></Button>
                          <Button size="icon" variant="destructive" onClick={() => handleDelete(med.id)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="shadow-lg border-red-100 sticky top-4">
            <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100 border-b border-red-200">
              <CardTitle>Medication Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {selectedMed ? (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-900">{selectedMed.name}</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>Dosage:</strong> {selectedMed.dosage_per_lb} {selectedMed.dosage_unit}/lb</p>
                    <p><strong>Administration:</strong> <span className="capitalize">{selectedMed.administration_method.replace('_', ' ')}</span></p>
                    {selectedMed.withdrawal_period_meat_days != null && <p><strong>Meat Withdrawal:</strong> {selectedMed.withdrawal_period_meat_days} days</p>}
                    {selectedMed.withdrawal_period_milk_days != null && <p><strong>Milk Withdrawal:</strong> {selectedMed.withdrawal_period_milk_days} days</p>}
                  </div>
                  {selectedMed.notes && (
                    <div className="p-3 bg-red-50 border-l-4 border-red-300 text-sm text-red-800 rounded-r-lg">
                      <h4 className="font-semibold mb-1">Important Notes:</h4>
                      <p>{selectedMed.notes}</p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 mt-2">
                      {selectedMed.target_animals.map(animalName => {
                        const typeInfo = getTypeInfo(animalName);
                        return <Badge key={animalName} variant="secondary" className={`${typeInfo.color_class} text-xs`}>{animalName}</Badge>
                      })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Info className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Select a medication to see details.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
