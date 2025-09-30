import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Calendar, AlertCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800", 
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800"
};

const categoryColors = {
  planting: "bg-emerald-100 text-emerald-800",
  harvesting: "bg-amber-100 text-amber-800",
  animal_care: "bg-red-100 text-red-800",
  maintenance: "bg-blue-100 text-blue-800",
  infrastructure: "bg-purple-100 text-purple-800",
  other: "bg-gray-100 text-gray-800"
};

export default function UpcomingTasksWidget({ tasks, isLoading }) {
  if (isLoading) {
    return (
      <Card className="shadow-lg border-orange-100">
        <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-100 border-b border-orange-200">
          <CardTitle>Upcoming Tasks</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const upcomingTasks = tasks.slice(0, 8);

  return (
    <Card className="shadow-lg border-orange-100">
      <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-100 border-b border-orange-200">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <Calendar className="w-6 h-6 text-orange-600" />
            Upcoming Tasks
          </CardTitle>
          <Link to={createPageUrl("SeasonalCalendar")}>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {upcomingTasks.length > 0 ? (
          <div className="space-y-4">
            {upcomingTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{task.title}</h4>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={categoryColors[task.category] || categoryColors.other}>
                      {task.category.replace('_', ' ')}
                    </Badge>
                    {task.priority !== 'low' && (
                      <Badge className={priorityColors[task.priority]}>
                        {task.priority}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right text-sm text-gray-600">
                  {task.due_date ? (
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{format(new Date(task.due_date), 'MMM d')}</span>
                    </div>
                  ) : (
                    <span>No due date</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No upcoming tasks scheduled.</p>
            <p className="text-sm text-gray-500">
              <Link to={createPageUrl("SeasonalCalendar")} className="text-orange-600 hover:underline">
                Add your first task
              </Link> to get started!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}