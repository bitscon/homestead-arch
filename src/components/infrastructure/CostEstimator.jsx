import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  DollarSign,
  TrendingUp,
  PieChart,
  Calculator,
  AlertTriangle
} from "lucide-react";

export default function CostEstimator({ infrastructure, selectedProperty, isLoading }) {
  const costAnalysis = useMemo(() => {
    const totalBudget = infrastructure.reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
    const plannedCosts = infrastructure
      .filter(item => item.status === 'planned')
      .reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
    const inProgressCosts = infrastructure
      .filter(item => item.status === 'in_progress')
      .reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
    const completedCosts = infrastructure
      .filter(item => item.status === 'completed')
      .reduce((sum, item) => sum + (item.estimated_cost || 0), 0);

    const byType = infrastructure.reduce((acc, item) => {
      const type = item.type;
      if (!acc[type]) {
        acc[type] = { count: 0, cost: 0, items: [] };
      }
      acc[type].count++;
      acc[type].cost += (item.estimated_cost || 0);
      acc[type].items.push(item);
      return acc;
    }, {});

    const byPriority = infrastructure.reduce((acc, item) => {
      const priority = item.priority;
      if (!acc[priority]) {
        acc[priority] = { count: 0, cost: 0 };
      }
      acc[priority].count++;
      acc[priority].cost += (item.estimated_cost || 0);
      return acc;
    }, {});

    return {
      totalBudget,
      plannedCosts,
      inProgressCosts,
      completedCosts,
      byType,
      byPriority
    };
  }, [infrastructure]);

  const typeNames = {
    greenhouse: "Greenhouse",
    chicken_coop: "Chicken Coop",
    barn: "Barn",
    shed: "Shed",
    fence: "Fence",
    garden_bed: "Garden Bed",
    compost_bin: "Compost Bin",
    water_system: "Water System",
    solar_panel: "Solar Panel",
    other: "Other"
  };

  const typeColors = {
    greenhouse: "bg-green-100 text-green-800",
    chicken_coop: "bg-yellow-100 text-yellow-800",
    barn: "bg-red-100 text-red-800",
    shed: "bg-gray-100 text-gray-800",
    fence: "bg-blue-100 text-blue-800",
    garden_bed: "bg-emerald-100 text-emerald-800",
    compost_bin: "bg-orange-100 text-orange-800",
    water_system: "bg-cyan-100 text-cyan-800",
    solar_panel: "bg-amber-100 text-amber-800",
    other: "bg-purple-100 text-purple-800"
  };

  const priorityColors = {
    low: "bg-gray-100 text-gray-800",
    medium: "bg-amber-100 text-amber-800",
    high: "bg-orange-100 text-orange-800",
    urgent: "bg-red-100 text-red-800"
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <Calculator className="w-6 h-6 text-blue-600" />
        Cost Analysis & Budgeting
      </h2>

      {/* Budget Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Budget</p>
                <p className="text-xl font-bold text-blue-900">${costAnalysis.totalBudget.toLocaleString()}</p>
              </div>
              <DollarSign className="w-6 h-6 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Planned</p>
                <p className="text-xl font-bold text-gray-900">${costAnalysis.plannedCosts.toLocaleString()}</p>
              </div>
              <div className="text-xs text-gray-500">
                {costAnalysis.totalBudget > 0 ? Math.round((costAnalysis.plannedCosts / costAnalysis.totalBudget) * 100) : 0}%
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-600">In Progress</p>
                <p className="text-xl font-bold text-amber-900">${costAnalysis.inProgressCosts.toLocaleString()}</p>
              </div>
              <div className="text-xs text-amber-600">
                {costAnalysis.totalBudget > 0 ? Math.round((costAnalysis.inProgressCosts / costAnalysis.totalBudget) * 100) : 0}%
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Completed</p>
                <p className="text-xl font-bold text-green-900">${costAnalysis.completedCosts.toLocaleString()}</p>
              </div>
              <div className="text-xs text-green-600">
                {costAnalysis.totalBudget > 0 ? Math.round((costAnalysis.completedCosts / costAnalysis.totalBudget) * 100) : 0}%
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Budget Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Completed Projects</span>
              <span>${costAnalysis.completedCosts.toLocaleString()} / ${costAnalysis.totalBudget.toLocaleString()}</span>
            </div>
            <Progress 
              value={costAnalysis.totalBudget > 0 ? (costAnalysis.completedCosts / costAnalysis.totalBudget) * 100 : 0}
              className="h-3"
            />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Active Projects</span>
              <span>${costAnalysis.inProgressCosts.toLocaleString()}</span>
            </div>
            <Progress 
              value={costAnalysis.totalBudget > 0 ? (costAnalysis.inProgressCosts / costAnalysis.totalBudget) * 100 : 0}
              className="h-3"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Cost by Type */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-blue-600" />
              Cost by Infrastructure Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.entries(costAnalysis.byType).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(costAnalysis.byType)
                  .sort(([,a], [,b]) => b.cost - a.cost)
                  .map(([type, data]) => (
                    <div key={type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge className={`${typeColors[type]} text-xs`}>
                          {typeNames[type]}
                        </Badge>
                        <span className="text-sm text-gray-600">{data.count} project(s)</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${data.cost.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">
                          {costAnalysis.totalBudget > 0 ? Math.round((data.cost / costAnalysis.totalBudget) * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No infrastructure projects with cost estimates</p>
            )}
          </CardContent>
        </Card>

        {/* Cost by Priority */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              Budget by Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.entries(costAnalysis.byPriority).length > 0 ? (
              <div className="space-y-3">
                {['urgent', 'high', 'medium', 'low'].filter(priority => costAnalysis.byPriority[priority]).map(priority => {
                  const data = costAnalysis.byPriority[priority];
                  return (
                    <div key={priority} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge className={`${priorityColors[priority]} text-xs capitalize`}>
                          {priority}
                        </Badge>
                        <span className="text-sm text-gray-600">{data.count} project(s)</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${data.cost.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">
                          {costAnalysis.totalBudget > 0 ? Math.round((data.cost / costAnalysis.totalBudget) * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No infrastructure projects to analyze</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Cost Breakdown */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Detailed Cost Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {infrastructure.length > 0 ? (
            <div className="space-y-3">
              {infrastructure
                .filter(item => item.estimated_cost > 0)
                .sort((a, b) => (b.estimated_cost || 0) - (a.estimated_cost || 0))
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <div className="flex gap-2 mt-1">
                          <Badge className={`${typeColors[item.type]} text-xs`}>
                            {typeNames[item.type]}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {item.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">${(item.estimated_cost || 0).toLocaleString()}</p>
                      {item.size_description && (
                        <p className="text-xs text-gray-500">{item.size_description}</p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No infrastructure projects with cost estimates</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}