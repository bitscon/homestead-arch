import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, AlertCircle } from "lucide-react";
import { format } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const priorityColors = {
  low: "text-green-600",
  medium: "text-amber-600",
  high: "text-orange-600",
  urgent: "text-red-600"
};

export default function UpcomingCare({ tasks, animals, isLoading, animalTypes }) {
  const getAnimalInfo = (animalId) => {
    return animals.find(a => a.id === animalId);
  };
  
  const getIconForType = (typeName) => {
      if (!animalTypes) return '🐾';
      const type = animalTypes.find(t => t.name === typeName);
      return type ? type.icon : '🐾';
  }
  
  return (
    <Card className="shadow-lg border-red-100">
      <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100 border-b border-red-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <CalendarCheck className="w-5 h-5 text-red-600" />
          Upcoming Animal Care
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : tasks.length > 0 ? (
          <div className="space-y-4">
            {tasks.map((task) => {
              const animal = getAnimalInfo(task.animal_id);
              return (
                <div key={task.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                    {animal && (
                      <p className="text-sm text-gray-600">{getIconForType(animal.type)} {animal.name}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                      {task.due_date && <span>Due: {format(new Date(task.due_date), 'MMM d, yyyy')}</span>}
                      {task.priority !== 'low' && (
                        <div className={`flex items-center gap-1 ${priorityColors[task.priority]}`}>
                          <AlertCircle className="w-3 h-3" />
                          <span className="capitalize font-medium">{task.priority}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <CalendarCheck className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No upcoming animal care tasks.</p>
            <p className="text-sm text-gray-500">
              Schedule new tasks in the <Link to={createPageUrl("SeasonalCalendar")} className="text-red-600 hover:underline">Seasonal Calendar</Link>.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}