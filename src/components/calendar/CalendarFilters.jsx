import React from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

const eventTypes = [
  { id: 'task', label: 'Tasks', color: 'bg-orange-500' },
  { id: 'planting', label: 'Plantings', color: 'bg-green-600' },
  { id: 'harvest', label: 'Harvests', color: 'bg-amber-500' },
  { id: 'infrastructure', label: 'Projects', color: 'bg-blue-600' },
  { id: 'heat_cycle', label: 'Heat Cycles', color: 'bg-orange-500' },
  { id: 'breeding', label: 'Breedings', color: 'bg-pink-600' },
  { id: 'due_date', label: 'Due Dates', color: 'bg-purple-600' },
  { id: 'birth', label: 'Births', color: 'bg-green-600' },
];

export default function CalendarFilters({ properties, filters, onFilterChange }) {
  
  const handlePropertyChange = (propertyId) => {
    const newProperties = filters.properties.includes(propertyId)
      ? filters.properties.filter(id => id !== propertyId)
      : [...filters.properties, propertyId];
    onFilterChange({ ...filters, properties: newProperties });
  };

  const handleEventTypeChange = (typeId) => {
    const newEventTypes = filters.eventTypes.includes(typeId)
      ? filters.eventTypes.filter(id => id !== typeId)
      : [...filters.eventTypes, typeId];
    onFilterChange({ ...filters, eventTypes: newEventTypes });
  };

  return (
    <div className="mb-6 flex flex-wrap gap-4">
      {properties.length > 1 && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter by Property ({filters.properties.length})
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">Properties</h4>
              <p className="text-sm text-muted-foreground">Select properties to display.</p>
              <div className="mt-2 space-y-2">
                {properties.map(prop => (
                  <div key={prop.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`prop-${prop.id}`}
                      checked={filters.properties.includes(prop.id)}
                      onCheckedChange={() => handlePropertyChange(prop.id)}
                    />
                    <Label htmlFor={`prop-${prop.id}`}>{prop.name}</Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      )}

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filter by Type ({filters.eventTypes.length})
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Event Types</h4>
            <p className="text-sm text-muted-foreground">Select event types to display.</p>
            <div className="mt-2 space-y-2">
              {eventTypes.map(type => (
                <div key={type.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`type-${type.id}`}
                    checked={filters.eventTypes.includes(type.id)}
                    onCheckedChange={() => handleEventTypeChange(type.id)}
                  />
                  <div className={`w-3 h-3 rounded-full ${type.color}`}></div>
                  <Label htmlFor={`type-${type.id}`}>{type.label}</Label>
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}