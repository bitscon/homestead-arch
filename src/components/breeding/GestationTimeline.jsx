import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Baby, Calendar, Clock, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, differenceInDays, addDays } from "date-fns";
import { Animal, BreedingEvent } from "@/api/entities";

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

const ConfirmPregnancyButton = ({ animal, breedingEvent, onUpdate }) => {
  const handleConfirmPregnancy = async () => {
    try {
      // Update animal status to pregnant
      await Animal.update(animal.id, { breeding_status: 'pregnant' });
      
      // Create pregnancy confirmation event
      await BreedingEvent.create({
        animal_id: animal.id,
        event_type: 'pregnancy_confirmation',
        date: format(new Date(), 'yyyy-MM-dd'),
        notes: `Pregnancy confirmed from breeding on ${format(new Date(breedingEvent.date), 'MMM d, yyyy')}`,
        property_id: animal.property_id
      });
      
      onUpdate();
    } catch (error) {
      console.error("Error confirming pregnancy:", error);
    }
  };

  return (
    <Button size="sm" onClick={handleConfirmPregnancy} className="bg-green-600 hover:bg-green-700">
      <CheckCircle className="w-4 h-4 mr-1" />
      Confirm Pregnancy
    </Button>
  );
};

export default function GestationTimeline({ animals, breedingEvents, animalTypes, onUpdate, isLoading }) {
  const getIconForType = (typeName) => {
    if (!animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === typeName);
    return type ? type.icon : '🐾';
  };

  const gestationData = useMemo(() => {
    const pregnantAnimals = animals.filter(a => 
      a.breeding_status === 'pregnant' || a.breeding_status === 'bred'
    );

    return pregnantAnimals.map(animal => {
      // Find the most recent breeding event
      const breedingEvent = breedingEvents
        .filter(e => e.animal_id === animal.id && e.event_type === 'breeding')
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

      if (!breedingEvent) return null;

      const gestationPeriod = animal.gestation_period || getDefaultGestation(animal.type);
      const breedingDate = new Date(breedingEvent.date);
      const expectedDueDate = breedingEvent.expected_due_date 
        ? new Date(breedingEvent.expected_due_date)
        : addDays(breedingDate, gestationPeriod);
      
      const daysPregnant = differenceInDays(new Date(), breedingDate);
      const daysRemaining = Math.max(0, differenceInDays(expectedDueDate, new Date()));
      const progress = Math.min(100, Math.max(0, (daysPregnant / gestationPeriod) * 100));

      // Check if pregnancy has been confirmed
      const pregnancyConfirmed = breedingEvents.some(e => 
        e.animal_id === animal.id && e.event_type === 'pregnancy_confirmation'
      );

      return {
        ...animal,
        breedingEvent,
        breedingDate,
        expectedDueDate,
        daysPregnant,
        daysRemaining,
        progress,
        gestationPeriod,
        pregnancyConfirmed
      };
    }).filter(Boolean).sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [animals, breedingEvents]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid md:grid-cols-2 gap-6">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <Baby className="w-6 h-6 text-pink-600" /> Gestation Timeline
      </h2>

      {gestationData.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {gestationData.map((animal) => (
            <Card key={animal.id} className="shadow-lg border-pink-100">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getIconForType(animal.type)}</span>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{animal.name}</h3>
                      <p className="text-sm text-gray-600">{animal.type} • {animal.breed}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={animal.pregnancyConfirmed ? "default" : "secondary"}>
                      {animal.pregnancyConfirmed ? "Confirmed" : "Bred"}
                    </Badge>
                    <Badge variant={animal.daysRemaining <= 7 ? "destructive" : "outline"}>
                      {animal.daysRemaining === 0 ? "Due Today!" : 
                       animal.daysRemaining === 1 ? "Due Tomorrow" : 
                       `${animal.daysRemaining} days left`}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Gestation Progress ({animal.daysPregnant}/{animal.gestationPeriod} days)</span>
                    <span>{Math.round(animal.progress)}%</span>
                  </div>
                  <Progress value={animal.progress} className="h-3" />
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-3">
                    <div className="p-3 bg-pink-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-4 h-4 text-pink-600" />
                        <span className="font-medium text-gray-700">Bred Date</span>
                      </div>
                      <p className="text-gray-900">
                        {format(animal.breedingDate, 'MMM d, yyyy')}
                      </p>
                    </div>

                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Baby className="w-4 h-4 text-purple-600" />
                        <span className="font-medium text-gray-700">Due Date</span>
                      </div>
                      <p className="text-gray-900">
                        {format(animal.expectedDueDate, 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="font-medium text-gray-700">Days Pregnant</span>
                      </div>
                      <p className="text-gray-900 text-lg font-semibold">
                        {animal.daysPregnant}
                      </p>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-4 h-4 text-amber-600" />
                        <span className="font-medium text-gray-700">Days Remaining</span>
                      </div>
                      <p className="text-gray-900 text-lg font-semibold">
                        {animal.daysRemaining}
                      </p>
                    </div>
                  </div>
                </div>

                {!animal.pregnancyConfirmed && animal.daysPregnant >= 30 && (
                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600">Ready for pregnancy check?</p>
                      <ConfirmPregnancyButton 
                        animal={animal} 
                        breedingEvent={animal.breedingEvent}
                        onUpdate={onUpdate}
                      />
                    </div>
                  </div>
                )}

                {animal.breedingEvent.notes && (
                  <div className="pt-3 border-t">
                    <p className="text-xs text-gray-600 italic">
                      {animal.breedingEvent.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Baby className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">No active pregnancies</p>
          <p className="text-sm text-gray-500">
            Breeding records will appear here as gestation timelines.
          </p>
        </Card>
      )}
    </div>
  );
}