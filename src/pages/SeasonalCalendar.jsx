import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Task, CropRotation, Infrastructure, Property, BreedingEvent, Animal } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Calendar, List, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns";

import CalendarFilters from "../components/calendar/CalendarFilters";
import TaskModal from "../components/calendar/TaskModal";

const eventTypeColors = {
  task: "bg-orange-500 border-orange-500 text-white",
  planting: "bg-green-600 border-green-600 text-white",
  harvest: "bg-amber-500 border-amber-500 text-white",
  infrastructure: "bg-blue-600 border-blue-600 text-white",
  heat_cycle: "bg-orange-500 border-orange-500 text-white",
  breeding: "bg-pink-600 border-pink-600 text-white",
  due_date: "bg-purple-600 border-purple-600 text-white",
  birth: "bg-green-600 border-green-600 text-white",
};

export default function SeasonalCalendar() {
  const [events, setEvents] = useState([]);
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("calendar");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const [filters, setFilters] = useState({
    properties: [],
    eventTypes: ["task", "planting", "harvest", "infrastructure", "heat_cycle", "breeding", "due_date", "birth"],
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [tasks, rotations, infrastructures, propertiesData, breedingEventsData, animalsData] = await Promise.all([
        Task.list(),
        CropRotation.list(),
        Infrastructure.list(),
        Property.list(),
        BreedingEvent.list(),
        Animal.list()
      ]);

      let mappedEvents = [
        ...tasks.filter(t => t.due_date).map(t => ({ id: `task-${t.id}`, title: t.title, date: new Date(t.due_date), type: 'task', propertyId: t.property_id, data: t })),
        ...rotations.filter(r => r.plant_date).map(r => ({ id: `plant-${r.id}`, title: `Plant: ${r.crop_name}`, date: new Date(r.plant_date), type: 'planting', propertyId: r.property_id, data: r })),
        ...rotations.filter(r => r.harvest_date).map(r => ({ id: `harvest-${r.id}`, title: `Harvest: ${r.crop_name}`, date: new Date(r.harvest_date), type: 'harvest', propertyId: r.property_id, data: r })),
        ...infrastructures.filter(i => i.planned_completion).map(i => ({ id: `infra-${i.id}`, title: i.name, date: new Date(i.planned_completion), type: 'infrastructure', propertyId: i.property_id, data: i })),
      ];

      // Add breeding events
      if (breedingEventsData && animalsData) {
        const getAnimalName = (animalId) => {
          const animal = animalsData.find(a => a.id === animalId);
          return animal ? animal.name : 'Unknown Animal';
        };

        breedingEventsData.forEach(event => {
          const animalName = getAnimalName(event.animal_id);
          
          if (event.event_type === 'heat_cycle' && event.date) {
            mappedEvents.push({
              id: `heat-${event.id}`,
              title: `${animalName} heat cycle`,
              date: new Date(event.date),
              type: 'heat_cycle',
              propertyId: event.property_id,
              data: event
            });
          } else if (event.event_type === 'breeding' && event.date) {
            mappedEvents.push({
              id: `breeding-${event.id}`,
              title: `${animalName} breeding`,
              date: new Date(event.date),
              type: 'breeding',
              propertyId: event.property_id,
              data: event
            });
            
            if (event.expected_due_date) {
              mappedEvents.push({
                id: `due-${event.id}`,
                title: `${animalName} due date`,
                date: new Date(event.expected_due_date),
                type: 'due_date',
                propertyId: event.property_id,
                data: event
              });
            }
          } else if (event.event_type === 'birth' && (event.actual_birth_date || event.date)) {
            mappedEvents.push({
              id: `birth-${event.id}`,
              title: `${animalName} birth`,
              date: new Date(event.actual_birth_date || event.date),
              type: 'birth',
              propertyId: event.property_id,
              data: event
            });
          }
        });
      }

      setEvents(mappedEvents);
      setProperties(propertiesData);
    } catch (error) {
      console.error("Error loading calendar data:", error);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);
  
  useEffect(() => {
    if (properties.length > 0 && filters.properties.length === 0) {
      setFilters(f => ({ ...f, properties: properties.map(p => p.id) }));
    }
  }, [properties, filters.properties.length, setFilters]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const typeMatch = filters.eventTypes.includes(event.type);
      const propertyMatch = filters.properties.length === 0 || filters.properties.includes(event.propertyId) || !event.propertyId;
      return typeMatch && propertyMatch;
    });
  }, [events, filters]);
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const handleEventClick = (event) => {
    if (event.type === 'task') {
      setSelectedEvent(event.data);
      setIsModalOpen(true);
    }
  };

  const handleDayClick = (day) => {
    setSelectedDate(day);
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEvent(null);
    setSelectedDate(null);
  };
  
  const renderAgendaView = () => {
    const sortedEvents = [...filteredEvents].sort((a,b) => a.date - b.date);
    const groupedEvents = sortedEvents.reduce((acc, event) => {
        const dateKey = format(event.date, "yyyy-MM-dd");
        if(!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(event);
        return acc;
    }, {});

    return (
        <div className="space-y-4">
            {Object.keys(groupedEvents).map(dateKey => (
                <div key={dateKey}>
                    <h3 className="font-semibold text-lg text-gray-800 border-b pb-2 mb-2">{format(new Date(dateKey), "EEEE, MMMM d")}</h3>
                    <div className="space-y-2">
                        {groupedEvents[dateKey].map(event => (
                            <div key={event.id} onClick={() => handleEventClick(event)} className={`p-3 rounded-lg border-l-4 cursor-pointer ${eventTypeColors[event.type]}`}>
                                {event.title}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-gray-300 hover:bg-gray-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-8 h-8 text-orange-600" />
                Seasonal Calendar
              </h1>
              <p className="text-gray-600 mt-1">A unified view of your homestead's schedule</p>
            </div>
          </div>
          <Button 
            onClick={() => { setSelectedEvent(null); setIsModalOpen(true); }}
            className="bg-orange-600 hover:bg-orange-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>

        <CalendarFilters 
          properties={properties}
          filters={filters}
          onFilterChange={setFilters}
        />

        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">{format(currentDate, "MMMM yyyy")}</h2>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                        <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
                    <Button variant="outline" size="sm" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                    <div className="flex rounded-md border p-0.5">
                        <Button variant={viewMode === 'calendar' ? 'secondary': 'ghost'} size="sm" onClick={() => setViewMode('calendar')}><Calendar className="w-4 h-4"/></Button>
                        <Button variant={viewMode === 'agenda' ? 'secondary': 'ghost'} size="sm" onClick={() => setViewMode('agenda')}><List className="w-4 h-4"/></Button>
                    </div>
                </div>
            </div>

            {viewMode === 'calendar' ? (
                <>
                    <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-600 text-sm mb-2">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <div key={day}>{day}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {days.map(day => {
                            const dayEvents = filteredEvents.filter(e => isSameDay(e.date, day));
                            return (
                                <div 
                                    key={day.toString()}
                                    className={`h-28 sm:h-32 border rounded-lg p-1.5 overflow-hidden transition-colors cursor-pointer hover:bg-gray-100 ${isSameMonth(day, currentDate) ? 'bg-white' : 'bg-gray-50'}`}
                                    onClick={() => handleDayClick(day)}
                                >
                                    <span className={`text-sm ${isSameMonth(day, currentDate) ? 'text-gray-800' : 'text-gray-400'}`}>{format(day, 'd')}</span>
                                    <div className="space-y-1 mt-1 overflow-y-auto max-h-24">
                                        {dayEvents.slice(0, 3).map(event => (
                                            <div key={event.id} onClick={(e) => { e.stopPropagation(); handleEventClick(event); }} className={`text-xs p-1 rounded truncate ${eventTypeColors[event.type]}`}>
                                                {event.title}
                                            </div>
                                        ))}
                                        {dayEvents.length > 3 && <div className="text-xs text-gray-500 text-center">+{dayEvents.length - 3} more</div>}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </>
            ) : renderAgendaView()}
        </div>
      </div>
      
      {isModalOpen && (
        <TaskModal 
          isOpen={isModalOpen}
          onClose={closeModal}
          onSave={() => {
            closeModal();
            loadData();
          }}
          task={selectedEvent}
          properties={properties}
          defaultDate={selectedDate}
        />
      )}
    </div>
  );
}