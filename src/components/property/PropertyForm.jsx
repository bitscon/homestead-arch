import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

export default function PropertyForm({ property, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(property || {
    name: "",
    size_acres: "",
    location: "",
    climate_zone: "",
    soil_ph: "",
    soil_type: "",
    water_sources: [],
    sun_exposure: "",
    annual_rainfall: ""
  });

  const [newWaterSource, setNewWaterSource] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const processedData = {
      ...formData,
      size_acres: parseFloat(formData.size_acres) || 0,
      soil_ph: formData.soil_ph ? parseFloat(formData.soil_ph) : undefined,
      annual_rainfall: formData.annual_rainfall ? parseFloat(formData.annual_rainfall) : undefined
    };
    onSubmit(processedData);
  };

  const addWaterSource = () => {
    if (newWaterSource.trim()) {
      setFormData(prev => ({
        ...prev,
        water_sources: [...(prev.water_sources || []), newWaterSource.trim()]
      }));
      setNewWaterSource("");
    }
  };

  const removeWaterSource = (index) => {
    setFormData(prev => ({
      ...prev,
      water_sources: prev.water_sources.filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Property Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="e.g., Main Homestead"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="size_acres">Size (acres) *</Label>
          <Input
            id="size_acres"
            type="number"
            step="0.1"
            value={formData.size_acres}
            onChange={(e) => setFormData({...formData, size_acres: e.target.value})}
            placeholder="e.g., 5.5"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          value={formData.location}
          onChange={(e) => setFormData({...formData, location: e.target.value})}
          placeholder="City, State or address"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="climate_zone">USDA Hardiness Zone</Label>
          <Select
            value={formData.climate_zone}
            onValueChange={(value) => setFormData({...formData, climate_zone: value})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select zone" />
            </SelectTrigger>
            <SelectContent>
              {["zone_3", "zone_4", "zone_5", "zone_6", "zone_7", "zone_8", "zone_9", "zone_10"].map((zone) => (
                <SelectItem key={zone} value={zone}>
                  Zone {zone.replace('zone_', '')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="soil_type">Primary Soil Type</Label>
          <Select
            value={formData.soil_type}
            onValueChange={(value) => setFormData({...formData, soil_type: value})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select soil type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="clay">Clay</SelectItem>
              <SelectItem value="sandy">Sandy</SelectItem>
              <SelectItem value="loam">Loam</SelectItem>
              <SelectItem value="silt">Silt</SelectItem>
              <SelectItem value="rocky">Rocky</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="soil_ph">Soil pH</Label>
          <Input
            id="soil_ph"
            type="number"
            step="0.1"
            min="0"
            max="14"
            value={formData.soil_ph}
            onChange={(e) => setFormData({...formData, soil_ph: e.target.value})}
            placeholder="e.g., 6.5"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sun_exposure">Primary Sun Exposure</Label>
          <Select
            value={formData.sun_exposure}
            onValueChange={(value) => setFormData({...formData, sun_exposure: value})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select exposure" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="full_sun">Full Sun (6+ hours)</SelectItem>
              <SelectItem value="partial_sun">Partial Sun (4-6 hours)</SelectItem>
              <SelectItem value="partial_shade">Partial Shade (2-4 hours)</SelectItem>
              <SelectItem value="full_shade">Full Shade (less than 2 hours)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="annual_rainfall">Annual Rainfall (inches)</Label>
          <Input
            id="annual_rainfall"
            type="number"
            step="0.1"
            value={formData.annual_rainfall}
            onChange={(e) => setFormData({...formData, annual_rainfall: e.target.value})}
            placeholder="e.g., 35"
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label>Water Sources</Label>
        <div className="flex gap-2">
          <Input
            value={newWaterSource}
            onChange={(e) => setNewWaterSource(e.target.value)}
            placeholder="e.g., Well, Spring, Pond"
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addWaterSource())}
          />
          <Button type="button" variant="outline" onClick={addWaterSource}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.water_sources?.map((source, index) => (
            <Badge key={index} variant="secondary" className="flex items-center gap-1">
              {source}
              <X 
                className="w-3 h-3 cursor-pointer hover:text-red-500" 
                onClick={() => removeWaterSource(index)}
              />
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-green-600 hover:bg-green-700">
          {property ? "Update Property" : "Save Property"}
        </Button>
      </div>
    </form>
  );
}