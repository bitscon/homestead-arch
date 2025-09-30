import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, AlertTriangle, Boxes, TrendingDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function InventoryOverview({ items, isLoading }) {
  const stats = useMemo(() => {
    const totalItems = items.length;
    const lowStockItems = items.filter(item => 
      item.reorder_point && item.current_stock <= item.reorder_point
    ).length;
    const outOfStockItems = items.filter(item => item.current_stock === 0).length;
    const categoriesCount = [...new Set(items.map(item => item.category))].length;

    return { totalItems, lowStockItems, outOfStockItems, categoriesCount };
  }, [items]);

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-4 gap-6">
        {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-4 gap-6">
      <Card className="border-blue-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Items</CardTitle>
          <Package className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalItems}</div>
          <p className="text-xs text-muted-foreground">Tracked inventory items</p>
        </CardContent>
      </Card>
      
      <Card className="border-orange-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
          <TrendingDown className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.lowStockItems}</div>
          <p className="text-xs text-muted-foreground">Items need reordering</p>
        </CardContent>
      </Card>
      
      <Card className="border-red-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
          <AlertTriangle className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.outOfStockItems}</div>
          <p className="text-xs text-muted-foreground">Items completely depleted</p>
        </CardContent>
      </Card>
      
      <Card className="border-green-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Categories</CardTitle>
          <Boxes className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.categoriesCount}</div>
          <p className="text-xs text-muted-foreground">Different item types</p>
        </CardContent>
      </Card>
    </div>
  );
}