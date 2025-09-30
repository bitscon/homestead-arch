import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function InventoryForm({ item, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(item || {
    name: "",
    category: "other",
    current_stock: 0,
    unit: "",
    reorder_point: 0,
    supplier: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      current_stock: parseFloat(formData.current_stock) || 0,
      reorder_point: parseFloat(formData.reorder_point) || 0
    });
  };

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader>
        <CardTitle>{item ? "Edit Inventory Item" : "Add New Inventory Item"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Item Name *</Label>
              <Input 
                id="name" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                required 
                placeholder="e.g., Chicken Feed, Garden Hose"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="feed">Animal Feed</SelectItem>
                  <SelectItem value="seed">Seeds & Plants</SelectItem>
                  <SelectItem value="tools">Tools & Equipment</SelectItem>
                  <SelectItem value="building_materials">Building Materials</SelectItem>
                  <SelectItem value="health_supplies">Health Supplies</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="current_stock">Current Stock *</Label>
              <Input 
                type="number" 
                id="current_stock" 
                value={formData.current_stock} 
                onChange={e => setFormData({...formData, current_stock: e.target.value})} 
                required 
                min="0"
                step="0.1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unit *</Label>
              <Input 
                id="unit" 
                value={formData.unit} 
                onChange={e => setFormData({...formData, unit: e.target.value})} 
                required 
                placeholder="lbs, bags, pieces, feet"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reorder_point">Reorder Point</Label>
              <Input 
                type="number" 
                id="reorder_point" 
                value={formData.reorder_point} 
                onChange={e => setFormData({...formData, reorder_point: e.target.value})} 
                min="0"
                step="0.1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supplier">Supplier</Label>
            <Input 
              id="supplier" 
              value={formData.supplier} 
              onChange={e => setFormData({...formData, supplier: e.target.value})} 
              placeholder="Preferred supplier or store"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              {item ? "Update" : "Add"} Item
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}