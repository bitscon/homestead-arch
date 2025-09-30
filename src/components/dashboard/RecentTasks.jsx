import React from 'react';
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2,
  AlertCircle 
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Task } from "@/api/entities";

const categoryColors = {
  planting: "bg-green-100 text-green-800 border-green-200",
  harvesting: "bg-amber-100 text-amber-800 border-amber-200",
  maintenance: "bg-blue-100 text-blue-800 border-blue-200",
  animal_care: "bg-purple-100 text-purple-800 border-purple-200",
  infrastructure: "bg-gray-100 text-gray-800 border-gray-200",
  soil_care: "bg-orange-100 text-orange-800 border-orange-200",
  pest_control: "bg-red-100 text-red-800 border-red-200",
  other: "bg-gray-100 text-gray-800 border-gray-200"
};

const priorityColors = {
  low: "text-green-600",
  medium: "text-amber-600",
  high: "text-orange-600",
  urgent: "text-red-600"
};

export default function RecentTasks({ tasks, isLoading, onTaskUpdate }) {
  const markTaskComplete = async (taskId) => {
    try {
      await Task.update(taskId, { status: "completed" });
      onTaskUpdate();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  return (
    <Card className="shadow-lg border-green-100">
      <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <Calendar className="w-5 h-5 text-green-600" />
          Upcoming Tasks
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <Skeleton className="h-4 w-48 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        ) : tasks.length > 0 ? (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                    <Badge 
                      variant="secondary"
                      className={`${categoryColors[task.category]} border text-xs`}
                    >
                      {task.category.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {task.due_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{format(new Date(task.due_date), "MMM d")}</span>
                      </div>
                    )}
                    {task.estimated_hours && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{task.estimated_hours}h</span>
                      </div>
                    )}
                    {task.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{task.location}</span>
                      </div>
                    )}
                    {task.priority !== 'low' && (
                      <div className={`flex items-center gap-1 ${priorityColors[task.priority]}`}>
                        <AlertCircle className="w-3 h-3" />
                        <span className="capitalize font-medium">{task.priority}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => markTaskComplete(task.id)}
                  className="ml-4 hover:bg-green-50 border-green-300"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No pending tasks</p>
            <p className="text-sm text-gray-500">Great job staying on top of your homestead!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}