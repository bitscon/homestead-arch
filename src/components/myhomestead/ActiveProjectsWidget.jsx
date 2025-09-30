import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Hammer, Calendar, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800", 
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800"
};

export default function ActiveProjectsWidget({ projects, isLoading }) {
  if (isLoading) {
    return (
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-100 border-b border-blue-200">
          <CardTitle>Active Projects</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeProjects = projects.slice(0, 4);

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-100 border-b border-blue-200">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <Hammer className="w-6 h-6 text-blue-600" />
            Active Projects
          </CardTitle>
          <Link to={createPageUrl("Infrastructure")}>
            <Button variant="outline" size="sm">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {activeProjects.length > 0 ? (
          <div className="space-y-4">
            {activeProjects.map((project) => (
              <div key={project.id} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{project.name}</h4>
                  <Badge className={priorityColors[project.priority]}>
                    {project.priority}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span className="capitalize">{project.type.replace('_', ' ')}</span>
                  {project.planned_completion && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{format(new Date(project.planned_completion), 'MMM d')}</span>
                    </div>
                  )}
                </div>
                
                {project.estimated_cost && (
                  <div className="text-sm text-gray-600">
                    Budget: ${project.estimated_cost.toLocaleString()}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Hammer className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No active projects.</p>
            <p className="text-sm text-gray-500">
              <Link to={createPageUrl("Infrastructure")} className="text-blue-600 hover:underline">
                Start planning your first project
              </Link>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}