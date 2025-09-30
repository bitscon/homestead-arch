import React, { useState, useEffect } from "react";
import { Property } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import PropertyForm from "../components/property/PropertyForm";
import PropertyList from "../components/property/PropertyList";
import PropertyDetails from "../components/property/PropertyDetails";

export default function PropertyAssessment() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setIsLoading(true);
    try {
      const data = await Property.list("-created_date");
      setProperties(data);
    } catch (error) {
      console.error("Error loading properties:", error);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (propertyData) => {
    try {
      if (editingProperty) {
        await Property.update(editingProperty.id, propertyData);
      } else {
        await Property.create(propertyData);
      }
      setShowForm(false);
      setEditingProperty(null);
      loadProperties();
    } catch (error) {
      console.error("Error saving property:", error);
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-green-300 hover:bg-green-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Property Assessment</h1>
              <p className="text-gray-600 mt-1">Map and analyze your homestead properties</p>
            </div>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Property
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {showForm && (
              <Card className="shadow-lg border-green-100">
                <CardHeader>
                  <CardTitle>
                    {editingProperty ? "Edit Property" : "New Property Assessment"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <PropertyForm
                    property={editingProperty}
                    onSubmit={handleSubmit}
                    onCancel={() => {
                      setShowForm(false);
                      setEditingProperty(null);
                    }}
                  />
                </CardContent>
              </Card>
            )}

            <PropertyList 
              properties={properties}
              isLoading={isLoading}
              onPropertySelect={setSelectedProperty}
              onPropertyEdit={handleEdit}
            />
          </div>

          <div>
            <PropertyDetails 
              property={selectedProperty}
            />
          </div>
        </div>
      </div>
    </div>
  );
}