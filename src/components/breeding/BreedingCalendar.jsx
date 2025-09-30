
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChevronLeft, ChevronRight, Heart, Baby, Thermometer } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, addDays } from "date-fns";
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

export default function BreedingCalendar({ animals, breedingEvents, animalTypes, isLoading }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getIconForType = (typeName) => {
    if (!animalTypes) return '🐾';
    const type = animalTypes.find(t => t.name === typeName);
    return type ? type.icon : '🐾';
  };

  const calendarEvents = useMemo(() => {
    const events = [];

    // Helper functions moved inside useMemo as they depend on 'animals'
    const getAnimalName = (animalId) => {
      const animal = animals.find(a => a.id === animalId);
      return animal ? animal.name : 'Unknown';
    };

    const getAnimalType = (animalId) => {
      const animal = animals.find(a => a.id === animalId);
      return animal ? animal.type : 'Unknown';
    };

    // Add heat cycle events
    breedingEvents
      .filter(e => e.event_type === 'heat_cycle')
      .forEach(event => {
        events.push({
          id: `heat-${event.id}`,
          date: new Date(event.date),
          type: 'heat_cycle',
          title: `${getAnimalName(event.animal_id)} in heat`,
          animal_id: event.animal_id,
          animal_type: getAnimalType(event.animal_id),
          color: 'bg-orange-500 text-white'
        });
      });

    // Add breeding events
    breedingEvents
      .filter(e => e.event_type === 'breeding')
      .forEach(event => {
        events.push({
          id: `breeding-${event.id}`,
          date: new Date(event.date),
          type: 'breeding',
          title: `${getAnimalName(event.animal_id)} bred`,
          animal_id: event.animal_id,
          animal_type: getAnimalType(event.animal_id),
          color: 'bg-pink-600 text-white'
        });

        // Add expected due date
        if (event.expected_due_date) {
          events.push({
            id: `due-${event.id}`,
            date: new Date(event.expected_due_date),
            type: 'due_date',
            title: `${getAnimalName(event.animal_id)} due`,
            animal_id: event.animal_id,
            animal_type: getAnimalType(event.animal_id),
            color: 'bg-purple-600 text-white'
          });
        }
      });

    // Add birth events
    breedingEvents
      .filter(e => e.event_type === 'birth')
      .forEach(event => {
        const offspring = event.offspring_count || 1;
        events.push({
          id: `birth-${event.id}`,
          date: new Date(event.actual_birth_date || event.date),
          type: 'birth',
          title: `${getAnimalName(event.animal_id)} gave birth (${offspring})`,
          animal_id: event.animal_id,
          animal_type: getAnimalType(event.animal_id),
          color: 'bg-green-600 text-white'
        });
      });

    // Predict future heat cycles
    animals
      .filter(a => a.gender === 'female' && a.breeding_status !== 'retired')
      .forEach(animal => {
        const lastHeat = breedingEvents
          .filter(e => e.animal_id === animal.id && e.event_type === 'heat_cycle')
          .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

        if (lastHeat) {
          const cycleLength = animal.heat_cycle_length || 21;
          const nextHeatDate = addDays(new Date(lastHeat.date), cycleLength);
          
          // Only add if it's in the future and within next 60 days
          if (nextHeatDate > new Date() && nextHeatDate <= addDays(new Date(), 60)) {
            events.push({
              id: `predicted-heat-${animal.id}`,
              date: nextHeatDate,
              type: 'predicted_heat',
              title: `${animal.name} predicted heat`,
              animal_id: animal.id,
              animal_type: animal.type,
              color: 'bg-orange-300 text-orange-800 border-2 border-dashed border-orange-400'
            });
          }
        }
      });

    return events;
  }, [animals, breedingEvents]); // Dependencies correctly set to animals and breedingEvents

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const eventTypeIcons = {
    heat_cycle: <Thermometer className="w-3 h-3" />,
    predicted_heat: <Thermometer className="w-3 h-3" />,
    breeding: <Heart className="w-3 h-3" />,
    due_date: <Baby className="w-3 h-3" />,
    birth: <Baby className="w-3 h-3" />
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-pink-600" />
          Breeding Calendar
        </h2>
        <Link to={createPageUrl("SeasonalCalendar")}>
          <Button variant="outline">
            View Full Calendar
          </Button>
        </Link>
      </div>

      <Card className="shadow-lg border-pink-100">
        <CardHeader className="bg-gradient-to-r from-pink-50 to-rose-100 border-b border-pink-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-gray-900">
              {format(currentDate, 'MMMM yyyy')}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-600 text-sm mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="py-2">{day}</div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {days.map(day => {
              const dayEvents = calendarEvents.filter(e => isSameDay(e.date, day));
              return (
                <div 
                  key={day.toString()}
                  className={`h-24 sm:h-28 border rounded-lg p-1 overflow-hidden ${
                    isSameMonth(day, currentDate) ? 'bg-white' : 'bg-gray-50'
                  }`}
                >
                  <span className={`text-sm ${
                    isSameMonth(day, currentDate) ? 'text-gray-800' : 'text-gray-400'
                  }`}>
                    {format(day, 'd')}
                  </span>
                  <div className="space-y-1 mt-1 overflow-y-auto max-h-20">
                    {dayEvents.slice(0, 2).map(event => (
                      <div 
                        key={event.id} 
                        className={`text-xs p-1 rounded truncate flex items-center gap-1 ${event.color}`}
                        title={event.title}
                      >
                        {eventTypeIcons[event.type]}
                        <span className="flex items-center gap-1">
                          {getIconForType(event.animal_type)}
                          {event.title.split(' ').slice(0, 2).join(' ')}
                        </span>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t">
            <h4 className="font-semibold text-gray-900 mb-3">Legend</h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-500 rounded"></div>
                <span>Heat Cycle</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-300 border-2 border-dashed border-orange-400 rounded"></div>
                <span>Predicted Heat</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-pink-600 rounded"></div>
                <span>Breeding</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-600 rounded"></div>
                <span>Due Date</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-600 rounded"></div>
                <span>Birth</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
