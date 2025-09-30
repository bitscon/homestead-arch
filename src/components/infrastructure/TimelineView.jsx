import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Filter
} from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";

const statusColors = {
  planned: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-amber-100 text-amber-800 border-amber-200",
  completed: "bg-green-100 text-green-800 border-green-200"
};

const priorityColors = {
  low: "border-l-gray-400",
  medium: "border-l-amber-400",
  high: "border-l-orange-400",
  urgent: "border-l-red-400"
};

const typeIcons = {
  greenhouse: "🌿",
  chicken_coop: "🐓",
  barn: "🏚️",
  shed: "🏠",
  fence: "🚧",
  garden_bed: "🌱",
  compost_bin: "♻️",
  water_system: "💧",
  solar_panel: "☀️",
  other: "🔧"
};

export default function TimelineView({ infrastructure, selectedProperty, isLoading }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("calendar"); // "calendar" or "timeline"
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredInfrastructure = infrastructure.filter(item => {
    if (statusFilter === "all") return true;
    return item.status === statusFilter;
  });

  const timelineData = useMemo(() => {
    const itemsWithDates = filteredInfrastructure.filter(item => item.planned_completion);
    return itemsWithDates.sort((a, b) => 
      new Date(a.planned_completion) - new Date(b.planned_completion)
    );
  }, [filteredInfrastructure]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getItemsForDate = (date) => {
    return timelineData.filter(item => 
      item.planned_completion && isSameDay(new Date(item.planned_completion), date)
    );
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => direction > 0 ? addMonths(prev, 1) : subMonths(prev, 1));
  };

  if (viewMode === "timeline") {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            Project Timeline
          </h2>
          <div className="flex gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => setViewMode("calendar")}
            >
              Calendar View
            </Button>
          </div>
        </div>

        <Card className="shadow-lg">
          <CardContent className="p-6">
            {timelineData.length > 0 ? (
              <div className="space-y-4">
                {timelineData.map((item, index) => (
                  <div 
                    key={item.id}
                    className={`flex items-center gap-4 p-4 border-l-4 ${priorityColors[item.priority]} bg-white rounded-lg shadow-sm`}
                  >
                    <div className="w-2 h-16 bg-blue-500 rounded-full flex-shrink-0"></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xl">{typeIcons[item.type]}</span>
                        <h4 className="font-semibold text-gray-900">{item.name}</h4>
                        <Badge className={`${statusColors[item.status]} border text-xs`}>
                          {item.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>Target: {format(new Date(item.planned_completion), "MMM d, yyyy")}</span>
                        </div>
                        {item.estimated_cost && (
                          <span>Budget: ${item.estimated_cost.toLocaleString()}</span>
                        )}
                        {item.size_description && (
                          <span>Size: {item.size_description}</span>
                        )}
                      </div>
                      
                      {item.notes && (
                        <p className="text-sm text-gray-500 mt-2">{item.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">No projects with completion dates</p>
                <p className="text-sm text-gray-500">Add target completion dates to see your timeline</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-blue-600" />
          Project Calendar
        </h2>
        <div className="flex gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="planned">Planned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => setViewMode("timeline")}
          >
            Timeline View
          </Button>
        </div>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-gray-50 to-blue-100 border-b border-gray-200">
          <CardTitle className="text-xl font-bold text-gray-900">
            {format(currentDate, "MMMM yyyy")}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateMonth(-1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateMonth(1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-7 gap-2 mb-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="p-2 text-center font-semibold text-gray-600 text-sm">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {/* Empty cells for days before month start */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={i} className="p-2 h-24"></div>
            ))}
            
            {monthDays.map(day => {
              const dayItems = getItemsForDate(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              
              return (
                <div 
                  key={day.toISOString()}
                  className={`p-2 h-24 border border-gray-200 rounded-lg ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                  } ${dayItems.length > 0 ? 'border-blue-300 bg-blue-50' : ''}`}
                >
                  <div className={`text-sm font-medium ${
                    isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {format(day, "d")}
                  </div>
                  <div className="space-y-1 mt-1">
                    {dayItems.slice(0, 2).map((item, idx) => (
                      <div 
                        key={idx}
                        className={`text-xs p-1 rounded truncate ${
                          item.status === 'completed' ? 'bg-green-600 text-white' :
                          item.status === 'in_progress' ? 'bg-amber-600 text-white' :
                          'bg-blue-600 text-white'
                        }`}
                        title={`${item.name} - ${item.status.replace('_', ' ')}`}
                      >
                        {typeIcons[item.type]} {item.name}
                      </div>
                    ))}
                    {dayItems.length > 2 && (
                      <div className="text-xs text-gray-500">
                        +{dayItems.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}