import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CropRotation } from "@/api/entities";
import { 
  Plus, 
  Edit, 
  Trash2, 
  RotateCcw, 
  Calendar,
  Sprout
} from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const seasonColors = {
  spring: "bg-green-100 text-green-800 border-green-200",
  summer: "bg-yellow-100 text-yellow-800 border-yellow-200", 
  fall: "bg-orange-100 text-orange-800 border-orange-200",
  winter: "bg-blue-100 text-blue-800 border-blue-200"
};

export default function RotationPlanner({ crops, rotations, selectedProperty, onRotationUpdate, isLoading }) {
  const [showForm, setShowForm] = useState(false);
  const [editingRotation, setEditingRotation] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    plot_name: "",
    year: new Date().getFullYear(),
    season: "spring",
    crop_name: "",
    plant_date: "",
    harvest_date: "",
    notes: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const rotationData = {
        ...formData,
        property_id: selectedProperty?.id
      };

      if (editingRotation) {
        await CropRotation.update(editingRotation.id, rotationData);
      } else {
        await CropRotation.create(rotationData);
      }
      
      resetForm();
      onRotationUpdate();
    } catch (error) {
      console.error("Error saving rotation:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      plot_name: "",
      year: new Date().getFullYear(),
      season: "spring",
      crop_name: "",
      plant_date: "",
      harvest_date: "",
      notes: ""
    });
    setShowForm(false);
    setEditingRotation(null);
  };

  const handleEdit = (rotation) => {
    setFormData({
      name: rotation.name,
      plot_name: rotation.plot_name,
      year: rotation.year,
      season: rotation.season,
      crop_name: rotation.crop_name,
      plant_date: rotation.plant_date || "",
      harvest_date: rotation.harvest_date || "",
      notes: rotation.notes || ""
    });
    setEditingRotation(rotation);
    setShowForm(true);
  };

  const deleteRotation = async (rotationId) => {
    try {
      await CropRotation.delete(rotationId);
      onRotationUpdate();
    } catch (error) {
      console.error("Error deleting rotation:", error);
    }
  };

  const groupRotationsByPlot = (rotations) => {
    const grouped = {};
    rotations.forEach(rotation => {
      const key = rotation.plot_name;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(rotation);
    });
    return grouped;
  };

  const groupedRotations = groupRotationsByPlot(rotations);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <RotateCcw className="w-6 h-6 text-green-600" />
          Crop Rotation Plans
        </h2>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 hover:bg-green-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Rotation
        </Button>
      </div>

      {showForm && (
        <Card className="shadow-lg border-green-100">
          <CardHeader>
            <CardTitle>
              {editingRotation ? "Edit Rotation Plan" : "New Rotation Plan"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Plan Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., Spring Vegetables"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plot_name">Plot/Area Name *</Label>
                  <Input
                    id="plot_name"
                    value={formData.plot_name}
                    onChange={(e) => setFormData({...formData, plot_name: e.target.value})}
                    placeholder="e.g., Garden Bed A"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                    min="2024"
                    max="2030"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="season">Season *</Label>
                  <Select
                    value={formData.season}
                    onValueChange={(value) => setFormData({...formData, season: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spring">Spring</SelectItem>
                      <SelectItem value="summer">Summer</SelectItem>
                      <SelectItem value="fall">Fall</SelectItem>
                      <SelectItem value="winter">Winter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop_name">Crop *</Label>
                  <Select
                    value={formData.crop_name}
                    onValueChange={(value) => setFormData({...formData, crop_name: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select crop" />
                    </SelectTrigger>
                    <SelectContent>
                      {crops.map(crop => (
                        <SelectItem key={crop.id} value={crop.name}>
                          {crop.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="plant_date">Plant Date</Label>
                  <Input
                    id="plant_date"
                    type="date"
                    value={formData.plant_date}
                    onChange={(e) => setFormData({...formData, plant_date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="harvest_date">Expected Harvest Date</Label>
                  <Input
                    id="harvest_date"
                    type="date"
                    value={formData.harvest_date}
                    onChange={(e) => setFormData({...formData, harvest_date: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Any special considerations, soil amendments, etc."
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  {editingRotation ? "Update" : "Save"} Rotation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6">
        {isLoading ? (
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <Skeleton className="h-6 w-48 mb-4" />
              <div className="space-y-3">
                {Array(3).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        ) : Object.keys(groupedRotations).length > 0 ? (
          Object.entries(groupedRotations).map(([plotName, plotRotations]) => (
            <Card key={plotName} className="shadow-lg border-green-100">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-100 border-b border-green-200">
                <CardTitle className="flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-green-600" />
                  {plotName}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {plotRotations.sort((a, b) => a.year - b.year).map((rotation) => (
                    <div 
                      key={rotation.id}
                      className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-gray-900">{rotation.name}</h4>
                          <Badge className={`${seasonColors[rotation.season]} border text-xs`}>
                            {rotation.season} {rotation.year}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="font-medium text-green-700">{rotation.crop_name}</span>
                          {rotation.plant_date && (
                            <>
                              <span>•</span>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>Plant: {format(new Date(rotation.plant_date), "MMM d")}</span>
                              </div>
                            </>
                          )}
                          {rotation.harvest_date && (
                            <>
                              <span>•</span>
                              <span>Harvest: {format(new Date(rotation.harvest_date), "MMM d")}</span>
                            </>
                          )}
                        </div>
                        
                        {rotation.notes && (
                          <p className="text-sm text-gray-600 mt-2">{rotation.notes}</p>
                        )}
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(rotation)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteRotation(rotation.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="shadow-lg">
            <CardContent className="p-8 text-center">
              <RotateCcw className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-2">No rotation plans yet</p>
              <p className="text-sm text-gray-500">Create your first crop rotation plan to optimize soil health</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}