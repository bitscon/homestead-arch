import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

export default function InfrastructureForm({ item, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(item || {
    name: "",
    type: "",
    status: "planned",
    priority: "medium",
    estimated_cost: "",
    size_description: "",
    materials_needed: [],
    planned_completion: "",
    notes: ""
  });

  const [newMaterial, setNewMaterial] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const processedData = {
      ...formData,
      estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : undefined
    };
    onSubmit(processedData);
  };

  const addMaterial = () => {
    if (newMaterial.trim()) {
      setFormData(prev => ({
        ...prev,
        materials_needed: [...(prev.materials_needed || []), newMaterial.trim()]
      }));
      setNewMaterial("");
    }
  };

  const removeMaterial = (index) => {
    setFormData(prev => ({
      ...prev,
      materials_needed: prev.materials_needed.filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Project Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="e.g., Main Chicken Coop"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Infrastructure Type *</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData({...formData, type: value})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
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
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData({...formData, status: value})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="planned">Planned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={formData.priority}
            onValueChange={(value) => setFormData({...formData, priority: value})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="estimated_cost">Estimated Cost ($)</Label>
          <Input
            id="estimated_cost"
            type="number"
            min="0"
            step="0.01"
            value={formData.estimated_cost}
            onChange={(e) => setFormData({...formData, estimated_cost: e.target.value})}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="size_description">Size/Dimensions</Label>
        <Input
          id="size_description"
          value={formData.size_description}
          onChange={(e) => setFormData({...formData, size_description: e.target.value})}
          placeholder="e.g., 12' x 8' x 6' high"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="planned_completion">Target Completion Date</Label>
        <Input
          id="planned_completion"
          type="date"
          value={formData.planned_completion}
          onChange={(e) => setFormData({...formData, planned_completion: e.target.value})}
        />
      </div>

      <div className="space-y-3">
        <Label>Materials Needed</Label>
        <div className="flex gap-2">
          <Input
            value={newMaterial}
            onChange={(e) => setNewMaterial(e.target.value)}
            placeholder="e.g., 2x4 lumber, chicken wire, concrete blocks"
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
          />
          <Button type="button" variant="outline" onClick={addMaterial}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.materials_needed?.map((material, index) => (
            <Badge key={index} variant="secondary" className="flex items-center gap-1">
              {material}
              <X 
                className="w-3 h-3 cursor-pointer hover:text-red-500" 
                onClick={() => removeMaterial(index)}
              />
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes & Considerations</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          placeholder="Any special considerations, requirements, or notes..."
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          {item ? "Update Project" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}