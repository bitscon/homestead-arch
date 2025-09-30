import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Leaf, Snowflake, Sun, Flower } from "lucide-react";

const seasonalTasks = {
  spring: {
    icon: <Flower className="w-5 h-5 text-green-600" />,
    color: "border-green-200 bg-green-50",
    tasks: [
      { id: 1, task: "Test and amend garden soil", category: "Garden", completed: false },
      { id: 2, task: "Start seeds indoors for warm-season crops", category: "Garden", completed: false },
      { id: 3, task: "Clean and repair garden tools", category: "Maintenance", completed: false },
      { id: 4, task: "Check and repair fencing", category: "Infrastructure", completed: false },
      { id: 5, task: "Health check for all animals", category: "Animals", completed: false },
      { id: 6, task: "Set up rain collection system", category: "Water", completed: false },
      { id: 7, task: "Plan crop rotation for the year", category: "Planning", completed: false },
      { id: 8, task: "Order seeds and plants", category: "Supplies", completed: false }
    ]
  },
  summer: {
    icon: <Sun className="w-5 h-5 text-yellow-600" />,
    color: "border-yellow-200 bg-yellow-50",
    tasks: [
      { id: 9, task: "Water gardens consistently", category: "Garden", completed: false },
      { id: 10, task: "Harvest early crops", category: "Harvest", completed: false },
      { id: 11, task: "Monitor for pests and diseases", category: "Maintenance", completed: false },
      { id: 12, task: "Provide shade for animals", category: "Animals", completed: false },
      { id: 13, task: "Preserve and store harvested food", category: "Food Preservation", completed: false },
      { id: 14, task: "Maintain compost system", category: "Garden", completed: false },
      { id: 15, task: "Check water systems and irrigation", category: "Water", completed: false },
      { id: 16, task: "Plan fall planting", category: "Planning", completed: false }
    ]
  },
  fall: {
    icon: <Leaf className="w-5 h-5 text-orange-600" />,
    color: "border-orange-200 bg-orange-50",
    tasks: [
      { id: 17, task: "Harvest late-season crops", category: "Harvest", completed: false },
      { id: 18, task: "Plant cover crops", category: "Garden", completed: false },
      { id: 19, task: "Collect and store seeds", category: "Seeds", completed: false },
      { id: 20, task: "Winterize animal shelters", category: "Animals", completed: false },
      { id: 21, task: "Stack firewood", category: "Heating", completed: false },
      { id: 22, task: "Insulate water pipes", category: "Infrastructure", completed: false },
      { id: 23, task: "Final equipment maintenance", category: "Maintenance", completed: false },
      { id: 24, task: "Plan next year's garden", category: "Planning", completed: false }
    ]
  },
  winter: {
    icon: <Snowflake className="w-5 h-5 text-blue-600" />,
    color: "border-blue-200 bg-blue-50",
    tasks: [
      { id: 25, task: "Monitor animal health in cold weather", category: "Animals", completed: false },
      { id: 26, task: "Break ice on water sources", category: "Water", completed: false },
      { id: 27, task: "Plan next year's crops", category: "Planning", completed: false },
      { id: 28, task: "Order seeds for next season", category: "Seeds", completed: false },
      { id: 29, task: "Maintain equipment indoors", category: "Maintenance", completed: false },
      { id: 30, task: "Study and research new techniques", category: "Learning", completed: false },
      { id: 31, task: "Check stored food supplies", category: "Food Storage", completed: false },
      { id: 32, task: "Prune dormant fruit trees", category: "Orchard", completed: false }
    ]
  }
};

export default function SeasonalChecklists() {
  const [selectedSeason, setSelectedSeason] = useState("spring");
  const [completedTasks, setCompletedTasks] = useState(new Set());

  const toggleTask = (taskId) => {
    const newCompleted = new Set(completedTasks);
    if (newCompleted.has(taskId)) {
      newCompleted.delete(taskId);
    } else {
      newCompleted.add(taskId);
    }
    setCompletedTasks(newCompleted);
  };

  const currentSeason = seasonalTasks[selectedSeason];
  const completedCount = currentSeason.tasks.filter(task => completedTasks.has(task.id)).length;
  const totalTasks = currentSeason.tasks.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="flex bg-white rounded-lg border border-purple-200 p-1">
          {Object.entries(seasonalTasks).map(([season, data]) => (
            <Button
              key={season}
              variant={selectedSeason === season ? "secondary" : "ghost"}
              onClick={() => setSelectedSeason(season)}
              className="flex items-center gap-2 capitalize"
            >
              {data.icon}
              {season}
            </Button>
          ))}
        </div>
      </div>

      <Card className={`shadow-lg ${currentSeason.color}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-xl text-gray-900 capitalize">
              {currentSeason.icon}
              {selectedSeason} Checklist
            </CardTitle>
            <div className="text-sm text-gray-600">
              {completedCount}/{totalTasks} completed
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(completedCount / totalTasks) * 100}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {currentSeason.tasks.map((task) => {
            const isCompleted = completedTasks.has(task.id);
            return (
              <div 
                key={task.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                  isCompleted ? 'bg-white border-purple-300 opacity-75' : 'bg-white border-gray-200 hover:border-purple-300'
                }`}
                onClick={() => toggleTask(task.id)}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-purple-600" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
                <div className="flex-1">
                  <span className={`font-medium ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                    {task.task}
                  </span>
                  <div className="text-xs text-gray-500 mt-1">{task.category}</div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}