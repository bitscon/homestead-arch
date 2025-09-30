import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Heart, Calendar, Clock, Baby, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, differenceInDays, addDays } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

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

export default function BreedingDashboard({ animals, breedingEvents, animalTypes, onUpdate, isLoading }) {
  const getIconForType = (typeName) => {
    if (!animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === typeName);
    return type ? type.icon : '🐾';
  };

  const stats = useMemo(() => {
    const breedingFemales = animals.filter(a => a.gender === 'female' && a.breeding_status !== 'retired');
    const pregnant = animals.filter(a => a.breeding_status === 'pregnant');
    const lactating = animals.filter(a => a.breeding_status === 'lactating');
    const openFemales = animals.filter(a => a.gender === 'female' && a.breeding_status === 'open');

    return {
      totalBreedingFemales: breedingFemales.length,
      pregnant: pregnant.length,
      lactating: lactating.length,
      openFemales: openFemales.length
    };
  }, [animals]);

  const pregnantAnimals = useMemo(() => {
    return animals
      .filter(a => a.breeding_status === 'pregnant')
      .map(animal => {
        const breedingEvent = breedingEvents
          .filter(e => e.animal_id === animal.id && e.event_type === 'breeding')
          .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
        
        if (!breedingEvent) return null;

        const gestationPeriod = animal.gestation_period || getDefaultGestation(animal.type);
        const expectedDueDate = addDays(new Date(breedingEvent.date), gestationPeriod);
        const daysPregnant = differenceInDays(new Date(), new Date(breedingEvent.date));
        const daysRemaining = Math.max(0, differenceInDays(expectedDueDate, new Date()));
        const progress = Math.min(100, (daysPregnant / gestationPeriod) * 100);

        return {
          ...animal,
          breedingDate: breedingEvent.date,
          expectedDueDate,
          daysPregnant,
          daysRemaining,
          progress,
          gestationPeriod
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [animals, breedingEvents]);

  const upcomingEvents = useMemo(() => {
    const events = [];
    
    // Add due dates from pregnant animals
    pregnantAnimals.forEach(animal => {
      if (animal.daysRemaining <= 30) {
        events.push({
          type: 'due_date',
          animal,
          date: animal.expectedDueDate,
          description: `${animal.name} due to give birth`,
          daysFromNow: animal.daysRemaining
        });
      }
    });

    return events.sort((a, b) => a.daysFromNow - b.daysFromNow);
  }, [pregnantAnimals]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-4 gap-6">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-pink-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Breeding Females</CardTitle>
            <Heart className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBreedingFemales}</div>
            <p className="text-xs text-muted-foreground">Active in program</p>
          </CardContent>
        </Card>
        
        <Card className="border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pregnant</CardTitle>
            <Baby className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pregnant}</div>
            <p className="text-xs text-muted-foreground">Expecting</p>
          </CardContent>
        </Card>
        
        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lactating</CardTitle>
            <Heart className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lactating}</div>
            <p className="text-xs text-muted-foreground">With offspring</p>
          </CardContent>
        </Card>
        
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open</CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openFemales}</div>
            <p className="text-xs text-muted-foreground">Ready to breed</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-lg border-pink-100">
          <CardHeader className="bg-gradient-to-r from-pink-50 to-rose-100 border-b border-pink-200">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <Baby className="w-5 h-5 text-pink-600" />
                Active Pregnancies
              </CardTitle>
              <Link to={createPageUrl("BreedingTracker") + "?tab=gestation"}>
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {pregnantAnimals.length > 0 ? (
              <div className="space-y-4">
                {pregnantAnimals.slice(0, 3).map((animal) => (
                  <div key={animal.id} className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getIconForType(animal.type)}</span>
                        <div>
                          <h4 className="font-semibold text-gray-900">{animal.name}</h4>
                          <p className="text-sm text-gray-600">{animal.type} • {animal.breed}</p>
                        </div>
                      </div>
                      <Badge variant={animal.daysRemaining <= 7 ? "destructive" : "secondary"}>
                        {animal.daysRemaining} days left
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Progress ({animal.daysPregnant}/{animal.gestationPeriod} days)</span>
                        <span>{Math.round(animal.progress)}%</span>
                      </div>
                      <Progress value={animal.progress} className="h-2" />
                      <p className="text-sm text-gray-600">
                        Due: {format(animal.expectedDueDate, 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                ))}
                {pregnantAnimals.length > 3 && (
                  <p className="text-center text-sm text-gray-500">
                    +{pregnantAnimals.length - 3} more pregnancies
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Baby className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">No active pregnancies</p>
                <p className="text-sm text-gray-500">Record breeding events to track pregnancies</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg border-pink-100">
          <CardHeader className="bg-gradient-to-r from-pink-50 to-rose-100 border-b border-pink-200">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
                <Calendar className="w-5 h-5 text-pink-600" />
                Upcoming Events
              </CardTitle>
              <Link to={createPageUrl("SeasonalCalendar")}>
                <Button variant="outline" size="sm">View Calendar</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {upcomingEvents.length > 0 ? (
              <div className="space-y-4">
                {upcomingEvents.slice(0, 5).map((event, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{getIconForType(event.animal.type)}</span>
                      <div>
                        <p className="font-medium text-gray-900">{event.description}</p>
                        <p className="text-sm text-gray-600">
                          {format(event.date, 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <Badge variant={event.daysFromNow <= 7 ? "destructive" : "secondary"}>
                      {event.daysFromNow === 0 ? 'Today' : 
                       event.daysFromNow === 1 ? 'Tomorrow' : 
                       `${event.daysFromNow} days`}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">No upcoming events</p>
                <p className="text-sm text-gray-500">Breeding events will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}