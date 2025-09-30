import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Hammer, 
  Plus, 
  Edit, 
  Trash2,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Infrastructure } from "@/api/entities";

import InfrastructureForm from "./InfrastructureForm";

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
  low: "text-gray-600",
  medium: "text-amber-600",
  high: "text-orange-600",
  urgent: "text-red-600"
};

export default function InfrastructureOverview({ infrastructure, selectedProperty, isLoading, onUpdate }) {
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const handleSubmit = async (formData) => {
    try {
      const infrastructureData = {
        ...formData,
        property_id: selectedProperty?.id
      };

      if (editingItem) {
        await Infrastructure.update(editingItem.id, infrastructureData);
      } else {
        await Infrastructure.create(infrastructureData);
      }
      
      setShowForm(false);
      setEditingItem(null);
      onUpdate();
    } catch (error) {
      console.error("Error saving infrastructure:", error);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure you want to delete this infrastructure project?")) {
      try {
        await Infrastructure.delete(itemId);
        onUpdate();
      } catch (error) {
        console.error("Error deleting infrastructure:", error);
      }
    }
  };

  const updateStatus = async (item, newStatus) => {
    try {
      await Infrastructure.update(item.id, { ...item, status: newStatus });
      onUpdate();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const getStats = () => {
    const planned = infrastructure.filter(item => item.status === 'planned').length;
    const inProgress = infrastructure.filter(item => item.status === 'in_progress').length;
    const completed = infrastructure.filter(item => item.status === 'completed').length;
    const totalCost = infrastructure.reduce((sum, item) => sum + (item.estimated_cost || 0), 0);

    return { planned, inProgress, completed, totalCost };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Hammer className="w-6 h-6 text-blue-600" />
          Infrastructure Overview
        </h2>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Planned</p>
                <p className="text-2xl font-bold text-blue-900">{stats.planned}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-600">In Progress</p>
                <p className="text-2xl font-bold text-amber-900">{stats.inProgress}</p>
              </div>
              <Hammer className="w-8 h-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Completed</p>
                <p className="text-2xl font-bold text-green-900">{stats.completed}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalCost.toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card className="shadow-lg border-blue-100">
          <CardHeader>
            <CardTitle>
              {editingItem ? "Edit Infrastructure Project" : "New Infrastructure Project"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfrastructureForm
              item={editingItem}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingItem(null);
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Infrastructure List */}
      <Card className="shadow-lg border-gray-100">
        <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-100 border-b border-gray-200">
          <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <Hammer className="w-5 h-5 text-blue-600" />
            Your Infrastructure Projects
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="p-4 border rounded-lg">
                  <Skeleton className="h-5 w-48 mb-2" />
                  <Skeleton className="h-4 w-32 mb-3" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : infrastructure.length > 0 ? (
            <div className="grid gap-4">
              {infrastructure.map((item) => (
                <div 
                  key={item.id}
                  className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{typeIcons[item.type]}</span>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-600 capitalize">{item.type.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge className={`${statusColors[item.status]} border text-xs`}>
                      {item.status.replace('_', ' ')}
                    </Badge>
                    {item.priority !== 'low' && (
                      <div className={`flex items-center gap-1 ${priorityColors[item.priority]}`}>
                        <AlertCircle className="w-3 h-3" />
                        <span className="text-xs font-medium capitalize">{item.priority}</span>
                      </div>
                    )}
                    {item.estimated_cost && (
                      <Badge variant="outline" className="text-xs">
                        ${item.estimated_cost.toLocaleString()}
                      </Badge>
                    )}
                  </div>

                  {item.size_description && (
                    <p className="text-sm text-gray-600 mb-2">Size: {item.size_description}</p>
                  )}

                  {item.planned_completion && (
                    <p className="text-sm text-gray-600 mb-3">
                      Target completion: {new Date(item.planned_completion).toLocaleDateString()}
                    </p>
                  )}

                  {item.notes && (
                    <p className="text-sm text-gray-700 mb-3">{item.notes}</p>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(item, 'planned')}
                      className={item.status === 'planned' ? 'bg-blue-50 border-blue-300' : ''}
                    >
                      Plan
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(item, 'in_progress')}
                      className={item.status === 'in_progress' ? 'bg-amber-50 border-amber-300' : ''}
                    >
                      Start
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(item, 'completed')}
                      className={item.status === 'completed' ? 'bg-green-50 border-green-300' : ''}
                    >
                      Complete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Hammer className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-2">No infrastructure projects yet</p>
              <p className="text-sm text-gray-500">Start planning your homestead infrastructure</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}