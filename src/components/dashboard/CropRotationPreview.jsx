import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sprout, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const seasonColors = {
  spring: "bg-green-100 text-green-800 border-green-200",
  summer: "bg-yellow-100 text-yellow-800 border-yellow-200", 
  fall: "bg-orange-100 text-orange-800 border-orange-200",
  winter: "bg-blue-100 text-blue-800 border-blue-200"
};

export default function CropRotationPreview({ rotations, isLoading }) {
  return (
    <Card className="shadow-lg border-green-100">
      <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <Sprout className="w-5 h-5 text-green-600" />
          Crop Rotations
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="p-4 border rounded-lg">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-3 w-48" />
              </div>
            ))}
          </div>
        ) : rotations.length > 0 ? (
          <div className="space-y-4">
            {rotations.map((rotation) => (
              <div 
                key={rotation.id}
                className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{rotation.name}</h4>
                  <Badge 
                    variant="secondary"
                    className={`${seasonColors[rotation.season]} border text-xs`}
                  >
                    {rotation.season}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="font-medium text-green-700">{rotation.crop_name}</span>
                  <span>•</span>
                  <span>{rotation.plot_name}</span>
                  {rotation.plant_date && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{format(new Date(rotation.plant_date), "MMM d")}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Sprout className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No crop rotations planned</p>
            <p className="text-sm text-gray-500">Start planning your seasonal crops</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}