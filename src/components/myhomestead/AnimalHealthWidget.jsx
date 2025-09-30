import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Heart, AlertTriangle, Calendar, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

export default function AnimalHealthWidget({ animals, tasks, isLoading }) {
  const healthSummary = useMemo(() => {
    const animalCareTasks = tasks.filter(t => t.category === 'animal_care');
    const urgentTasks = animalCareTasks.filter(t => 
      t.priority === 'high' || t.priority === 'urgent' ||
      (t.due_date && new Date(t.due_date) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
    );
    
    return {
      totalAnimals: animals.length,
      urgentCare: urgentTasks.length,
      upcomingTasks: animalCareTasks.slice(0, 3)
    };
  }, [animals, tasks]);

  if (isLoading) {
    return (
      <Card className="shadow-lg border-red-100">
        <CardHeader className="bg-gradient-to-r from-red-50 to-pink-100 border-b border-red-200">
          <CardTitle>Animal Health</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-red-100">
      <CardHeader className="bg-gradient-to-r from-red-50 to-pink-100 border-b border-red-200">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <Heart className="w-6 h-6 text-red-600" />
            Animal Health
          </CardTitle>
          <Link to={createPageUrl("HealthHub")}>
            <Button variant="outline" size="sm">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {healthSummary.totalAnimals}
              </div>
              <p className="text-sm text-gray-600">Total Animals</p>
            </div>
            
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {healthSummary.urgentCare}
              </div>
              <p className="text-sm text-gray-600">Urgent Care</p>
            </div>
          </div>

          {healthSummary.urgentCare > 0 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-semibold">Attention Required</span>
              </div>
              <p className="text-sm text-yellow-700 mt-1">
                {healthSummary.urgentCare} animal{healthSummary.urgentCare !== 1 ? 's' : ''} need immediate care
              </p>
            </div>
          )}

          {healthSummary.upcomingTasks.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Upcoming Care</h4>
              <div className="space-y-2">
                {healthSummary.upcomingTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700 truncate">{task.title}</span>
                    {task.due_date && (
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        <span>{format(new Date(task.due_date), 'MMM d')}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {animals.length === 0 && (
            <div className="text-center py-4">
              <Heart className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 text-sm">No animals registered yet.</p>
              <p className="text-xs text-gray-500">
                <Link to={createPageUrl("HealthHub")} className="text-red-600 hover:underline">
                  Add your first animal
                </Link>
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}