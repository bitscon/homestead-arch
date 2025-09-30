import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Filter,
  Grid,
  List,
  Search,
  Plus,
  Lightbulb
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

import InfrastructureForm from "./InfrastructureForm";
import { Infrastructure } from "@/api/entities";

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

const statusColors = {
  planned: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-amber-100 text-amber-800 border-amber-200",
  completed: "bg-green-100 text-green-800 border-green-200"
};

const priorityColors = {
  low: "bg-gray-100 text-gray-800 border-gray-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  urgent: "bg-red-100 text-red-800 border-red-200"
};

export default function ProjectPlanner({ infrastructure, selectedProperty, onUpdate, isLoading }) {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  const handleSubmit = async (formData) => {
    try {
      const infrastructureData = {
        ...formData,
        property_id: selectedProperty?.id
      };
      
      await Infrastructure.create(infrastructureData);
      setShowForm(false);
      onUpdate();
    } catch (error) {
      console.error("Error creating infrastructure:", error);
    }
  };

  const filteredInfrastructure = infrastructure.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesType = typeFilter === "all" || item.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getRecommendations = () => {
    const recommendations = [
      {
        title: "Start with Essential Infrastructure",
        description: "Focus on water systems, basic shelter, and fencing first",
        priority: "high"
      },
      {
        title: "Plan for Seasonal Needs",
        description: "Consider greenhouse for year-round growing in colder zones",
        priority: "medium"
      },
      {
        title: "Think Multi-Purpose",
        description: "Design structures that can serve multiple functions",
        priority: "medium"
      },
      {
        title: "Consider Maintenance Access",
        description: "Plan pathways and access routes for future maintenance",
        priority: "low"
      }
    ];

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Project Planner</h2>
        <Button 
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Planning Recommendations */}
      <Card className="bg-gradient-to-r from-yellow-50 to-amber-100 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-800">
            <Lightbulb className="w-5 h-5" />
            Planning Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {recommendations.map((rec, index) => (
              <div key={index} className="p-3 bg-white rounded-lg border border-amber-200">
                <h4 className="font-semibold text-gray-900 mb-1">{rec.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{rec.description}</p>
                <Badge className={`${priorityColors[rec.priority]} border text-xs`}>
                  {rec.priority} priority
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <Card className="shadow-lg border-blue-100">
          <CardHeader>
            <CardTitle>Plan New Infrastructure Project</CardTitle>
          </CardHeader>
          <CardContent>
            <InfrastructureForm
              onSubmit={handleSubmit}
              onCancel={() => setShowForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {/* Filters and Controls */}
      <Card className="shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="greenhouse">Greenhouse</SelectItem>
                <SelectItem value="chicken_coop">Chicken Coop</SelectItem>
                <SelectItem value="barn">Barn</SelectItem>
                <SelectItem value="shed">Shed</SelectItem>
                <SelectItem value="fence">Fence</SelectItem>
                <SelectItem value="garden_bed">Garden Bed</SelectItem>
                <SelectItem value="compost_bin">Compost Bin</SelectItem>
                <SelectItem value="water_system">Water System</SelectItem>
                <SelectItem value="solar_panel">Solar Panel</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Display */}
      <Card className="shadow-lg">
        <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-100 border-b border-gray-200">
          <CardTitle>Infrastructure Projects ({filteredInfrastructure.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}>
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="p-4 border rounded-lg">
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-48 mb-3" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredInfrastructure.length > 0 ? (
            <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}>
              {filteredInfrastructure.map((item) => (
                <div 
                  key={item.id}
                  className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">{typeIcons[item.type]}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-600 capitalize">{item.type.replace('_', ' ')}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge className={`${statusColors[item.status]} border text-xs`}>
                      {item.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={`${priorityColors[item.priority]} border text-xs`}>
                      {item.priority}
                    </Badge>
                  </div>

                  {item.estimated_cost && (
                    <p className="text-sm text-gray-600 mb-2">
                      Budget: ${item.estimated_cost.toLocaleString()}
                    </p>
                  )}

                  {item.planned_completion && (
                    <p className="text-sm text-gray-600 mb-2">
                      Target: {new Date(item.planned_completion).toLocaleDateString()}
                    </p>
                  )}

                  {item.size_description && (
                    <p className="text-sm text-gray-600">{item.size_description}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Filter className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-2">No projects match your filters</p>
              <p className="text-sm text-gray-500">Try adjusting your search criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}