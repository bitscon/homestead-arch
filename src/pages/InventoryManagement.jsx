import React, { useState, useEffect, useCallback } from "react";
import { InventoryItem, Property } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Boxes, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import InventoryOverview from "../components/inventory/InventoryOverview";
import InventoryForm from "../components/inventory/InventoryForm";
import InventoryList from "../components/inventory/InventoryList";
import LowStockAlerts from "../components/inventory/LowStockAlerts";

export default function InventoryManagement() {
  const [items, setItems] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [itemsData, propertiesData] = await Promise.all([
        InventoryItem.list("-created_date"),
        Property.list("-created_date")
      ]);

      setItems(itemsData);
      setProperties(propertiesData);
      
      if (propertiesData.length > 0 && !selectedProperty) {
        setSelectedProperty(propertiesData[0]);
      }
    } catch (error) {
      console.error("Error loading inventory data:", error);
    }
    setIsLoading(false);
  }, [selectedProperty]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (formData) => {
    try {
      if (editingItem) {
        await InventoryItem.update(editingItem.id, formData);
      } else {
        await InventoryItem.create(formData);
      }
      setShowForm(false);
      setEditingItem(null);
      loadData();
    } catch (error) {
      console.error("Error saving inventory item:", error);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure you want to delete this inventory item?")) {
      await InventoryItem.delete(itemId);
      loadData();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-blue-300 hover:bg-blue-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Boxes className="w-8 h-8 text-blue-600" />
                Inventory Management
              </h1>
              <p className="text-gray-600 mt-1">Track supplies, tools, and equipment across your homestead</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {properties.length > 1 && (
              <select
                className="px-3 py-2 border border-blue-300 rounded-lg bg-white"
                value={selectedProperty?.id || ""}
                onChange={(e) => {
                  const property = properties.find((p) => p.id === e.target.value);
                  setSelectedProperty(property);
                }}
              >
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            )}
            <Button onClick={() => { setEditingItem(null); setShowForm(!showForm); }} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" /> Add Item
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <InventoryOverview items={items} isLoading={isLoading} />
            
            {showForm && (
              <InventoryForm
                item={editingItem}
                onSubmit={handleSubmit}
                onCancel={() => { setShowForm(false); setEditingItem(null); }}
              />
            )}

            <InventoryList 
              items={items}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isLoading={isLoading}
            />
          </div>

          <div className="lg:col-span-1">
            <LowStockAlerts items={items} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}