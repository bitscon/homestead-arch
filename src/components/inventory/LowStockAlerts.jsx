import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function LowStockAlerts({ items, isLoading }) {
  const alerts = useMemo(() => {
    return items.filter(item => {
      if (item.current_stock === 0) return true;
      if (item.reorder_point && item.current_stock <= item.reorder_point) return true;
      return false;
    }).sort((a, b) => {
      if (a.current_stock === 0 && b.current_stock > 0) return -1;
      if (b.current_stock === 0 && a.current_stock > 0) return 1;
      return a.current_stock - b.current_stock;
    });
  }, [items]);

  if (isLoading) {
    return (
      <Card className="shadow-lg border-orange-100">
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-orange-100">
      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-100 border-b border-orange-200">
        <CardTitle className="flex items-center gap-2 text-lg text-gray-900">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Stock Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        {alerts.length > 0 ? (
          <div className="space-y-3">
            {alerts.map((item) => (
              <div key={item.id} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-gray-900 text-sm">{item.name}</h5>
                  <Badge variant={item.current_stock === 0 ? "destructive" : "secondary"}>
                    {item.current_stock === 0 ? "Out" : "Low"}
                  </Badge>
                </div>
                <div className="text-xs text-gray-600">
                  <div>Current: {item.current_stock} {item.unit}</div>
                  {item.reorder_point && (
                    <div>Reorder at: {item.reorder_point} {item.unit}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <Package className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">All items well-stocked!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}