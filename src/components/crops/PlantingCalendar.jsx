import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, ChevronLeft, ChevronRight, Sprout, Clock } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from "date-fns";

const seasonColors = {
  spring: "bg-green-100 text-green-800 border-green-200",
  summer: "bg-yellow-100 text-yellow-800 border-yellow-200",
  fall: "bg-orange-100 text-orange-800 border-orange-200", 
  winter: "bg-blue-100 text-blue-800 border-blue-200"
};

export default function PlantingCalendar({ rotations, selectedProperty, isLoading }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState("calendar"); // "calendar" or "timeline"

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const filteredRotations = rotations.filter(rotation => rotation.year === selectedYear);

  const getRotationsForDate = (date) => {
    return filteredRotations.filter(rotation => {
      if (rotation.plant_date && isSameDay(new Date(rotation.plant_date), date)) {
        return true;
      }
      if (rotation.harvest_date && isSameDay(new Date(rotation.harvest_date), date)) {
        return true;
      }
      return false;
    });
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const timelineRotations = useMemo(() => {
    const sorted = [...filteredRotations].sort((a, b) => {
      const dateA = a.plant_date ? new Date(a.plant_date) : new Date(`${a.year}-01-01`);
      const dateB = b.plant_date ? new Date(b.plant_date) : new Date(`${b.year}-01-01`);
      return dateA - dateB;
    });
    return sorted;
  }, [filteredRotations]);

  if (viewMode === "timeline") {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-green-600" />
            Planting Timeline
          </h2>
          <div className="flex gap-3">
            <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 7 }, (_, i) => {
                  const year = new Date().getFullYear() + i - 1;
                  return (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  );
                })}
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

        <Card className="shadow-lg border-green-100">
          <CardContent className="p-6">
            {timelineRotations.length > 0 ? (
              <div className="space-y-4">
                {timelineRotations.map((rotation) => (
                  <div 
                    key={rotation.id}
                    className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="w-2 h-16 bg-green-500 rounded-full flex-shrink-0"></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{rotation.crop_name}</h4>
                        <Badge className={`${seasonColors[rotation.season]} border text-xs`}>
                          {rotation.season}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {rotation.plot_name}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        {rotation.plant_date && (
                          <div className="flex items-center gap-1">
                            <Sprout className="w-4 h-4 text-green-500" />
                            <span>Plant: {format(new Date(rotation.plant_date), "MMM d, yyyy")}</span>
                          </div>
                        )}
                        {rotation.harvest_date && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-amber-500" />
                            <span>Harvest: {format(new Date(rotation.harvest_date), "MMM d, yyyy")}</span>
                          </div>
                        )}
                      </div>
                      
                      {rotation.notes && (
                        <p className="text-sm text-gray-500 mt-2">{rotation.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">No plantings scheduled for {selectedYear}</p>
                <p className="text-sm text-gray-500">Create rotation plans to see your planting timeline</p>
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
          <Calendar className="w-6 h-6 text-green-600" />
          Planting Calendar
        </h2>
        <div className="flex gap-3">
          <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 7 }, (_, i) => {
                const year = new Date().getFullYear() + i - 1;
                return (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                );
              })}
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

      <Card className="shadow-lg border-green-100">
        <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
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
              const dayRotations = getRotationsForDate(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              
              return (
                <div 
                  key={day.toISOString()}
                  className={`p-2 h-24 border border-gray-200 rounded-lg ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                  } ${dayRotations.length > 0 ? 'border-green-300 bg-green-50' : ''}`}
                >
                  <div className={`text-sm font-medium ${
                    isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {format(day, "d")}
                  </div>
                  <div className="space-y-1 mt-1">
                    {dayRotations.slice(0, 2).map((rotation, idx) => {
                      const isPlantDate = rotation.plant_date && isSameDay(new Date(rotation.plant_date), day);
                      return (
                        <div 
                          key={idx}
                          className={`text-xs p-1 rounded truncate ${
                            isPlantDate ? 'bg-green-600 text-white' : 'bg-amber-600 text-white'
                          }`}
                          title={`${rotation.crop_name} - ${rotation.plot_name} (${isPlantDate ? 'Plant' : 'Harvest'})`}
                        >
                          {isPlantDate ? '🌱' : '🌾'} {rotation.crop_name}
                        </div>
                      );
                    })}
                    {dayRotations.length > 2 && (
                      <div className="text-xs text-gray-500">
                        +{dayRotations.length - 2} more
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