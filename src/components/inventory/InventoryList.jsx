import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const categoryColors = {
  feed: "bg-amber-100 text-amber-800",
  seed: "bg-green-100 text-green-800", 
  tools: "bg-blue-100 text-blue-800",
  building_materials: "bg-gray-100 text-gray-800",
  health_supplies: "bg-red-100 text-red-800",
  other: "bg-purple-100 text-purple-800"
};

export default function InventoryList({ items, onEdit, onDelete, isLoading }) {
  if (isLoading) {
    return (
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600" />
          Inventory Items
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <div className="space-y-4">
            {items.map((item) => {
              const isLowStock = item.reorder_point && item.current_stock <= item.reorder_point;
              const isOutOfStock = item.current_stock === 0;
              
              return (
                <div key={item.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium text-gray-900">{item.name}</h4>
                      <Badge className={categoryColors[item.category]}>
                        {item.category.replace('_', ' ')}
                      </Badge>
                      {isOutOfStock && (
                        <Badge variant="destructive">Out of Stock</Badge>
                      )}
                      {isLowStock && !isOutOfStock && (
                        <Badge className="bg-orange-100 text-orange-800">Low Stock</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <span>Stock: <strong>{item.current_stock} {item.unit}</strong></span>
                      {item.reorder_point && (
                        <span>Reorder at: {item.reorder_point} {item.unit}</span>
                      )}
                      {item.supplier && (
                        <span>Supplier: {item.supplier}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="icon" variant="outline" onClick={() => onEdit(item)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="destructive" onClick={() => onDelete(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No inventory items yet</p>
            <p className="text-sm text-gray-500">Add your first item to start tracking inventory</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}