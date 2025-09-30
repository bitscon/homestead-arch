import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, AlertTriangle, Stethoscope } from "lucide-react";
import { Label } from '@/components/ui/label';

export default function DosageCalculator({ animals, medications, animalTypes }) {
  const [selectedAnimalId, setSelectedAnimalId] = useState("");
  const [selectedMedicationId, setSelectedMedicationId] = useState("");

  const selectedAnimal = useMemo(() => animals.find(a => a.id === selectedAnimalId), [animals, selectedAnimalId]);
  const selectedMedication = useMemo(() => medications.find(m => m.id === selectedMedicationId), [medications, selectedMedicationId]);

  const compatibleMedications = useMemo(() => {
    if (!selectedAnimal) return []; // Changed: If no animal is selected, return an empty array.
    return medications.filter(med => med.target_animals.includes(selectedAnimal.type));
  }, [selectedAnimal, medications]);

  const calculation = useMemo(() => {
    if (!selectedAnimal || !selectedMedication || !selectedAnimal.weight_lbs) {
      return null;
    }
    const totalDosage = selectedAnimal.weight_lbs * selectedMedication.dosage_per_lb;
    return {
      dosage: totalDosage.toFixed(2),
      unit: selectedMedication.dosage_unit,
    };
  }, [selectedAnimal, selectedMedication]);
  
  const getIconForType = (typeName) => {
      if (!animalTypes) return '';
      const type = animalTypes.find(t => t.name === typeName);
      return type ? type.icon : '';
  }

  return (
    <Card className="shadow-lg border-red-100 max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100 border-b border-red-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <Calculator className="w-5 h-5 text-red-600" />
          Dosage Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>1. Select Animal</Label>
            <Select value={selectedAnimalId} onValueChange={setSelectedAnimalId}>
              <SelectTrigger><SelectValue placeholder="Choose an animal..." /></SelectTrigger>
              <SelectContent>
                {animals.map(animal => (
                  <SelectItem key={animal.id} value={animal.id}>{getIconForType(animal.type)} {animal.name} ({animal.type})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>2. Select Medication</Label>
            <Select value={selectedMedicationId} onValueChange={setSelectedMedicationId} disabled={!selectedAnimal}>
              <SelectTrigger><SelectValue placeholder={selectedAnimal ? "Choose a medication..." : "Select animal first"} /></SelectTrigger>
              <SelectContent>
                {compatibleMedications.map(med => (
                  <SelectItem key={med.id} value={med.id}>{med.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedAnimal && !selectedAnimal.weight_lbs && (
          <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            <AlertTriangle className="inline-block w-4 h-4 mr-2" />
            Please add a weight to "{selectedAnimal.name}"'s profile to calculate dosage.
          </div>
        )}

        {calculation ? (
          <div className="text-center p-6 bg-red-50 rounded-xl border-2 border-dashed border-red-200">
            <p className="text-sm text-gray-600">Calculated dosage for <span className="font-bold">{selectedAnimal.name}</span> ({selectedAnimal.weight_lbs}lbs)</p>
            <p className="text-4xl font-bold text-red-600 my-2">{calculation.dosage} {calculation.unit}</p>
            <p className="text-sm text-gray-600">of <span className="font-bold">{selectedMedication.name}</span></p>
            
            {(selectedMedication.withdrawal_period_meat_days != null || selectedMedication.withdrawal_period_milk_days != null) &&
            <div className="mt-4 text-xs text-red-900 bg-red-100 p-2 rounded-lg">
              <p className="font-bold">Withdrawal Periods:</p>
              {selectedMedication.withdrawal_period_meat_days != null && <p>Meat: {selectedMedication.withdrawal_period_meat_days} days</p>}
              {selectedMedication.withdrawal_period_milk_days != null && <p>Milk: {selectedMedication.withdrawal_period_milk_days} days</p>}
            </div>
            }
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Stethoscope className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>Select an animal and medication to calculate the correct dosage.</p>
          </div>
        )}

        <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-900">
          <AlertTriangle className="inline-block w-4 h-4 mr-2" />
          <strong className="font-bold">Disclaimer:</strong> This tool is for informational purposes only. Always consult with a qualified veterinarian before administering any medication to your animals. Verify dosages and withdrawal times.
        </div>
      </CardContent>
    </Card>
  );
}