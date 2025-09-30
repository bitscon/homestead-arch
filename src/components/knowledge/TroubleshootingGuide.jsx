import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ChevronDown, ChevronRight, Bug, Leaf, Wrench } from "lucide-react";

const troubleshootingGuides = [
  {
    id: 1,
    category: "Animals",
    icon: <Bug className="w-4 h-4" />,
    title: "Chicken Not Laying Eggs",
    symptoms: ["Decreased egg production", "No eggs for several days", "Hens acting normally otherwise"],
    causes: [
      { cause: "Stress from changes", solution: "Minimize disruptions to routine, provide consistent feeding schedule" },
      { cause: "Poor nutrition", solution: "Ensure high-quality layer feed with adequate protein (16-18%)" },
      { cause: "Insufficient daylight", solution: "Provide 14-16 hours of light daily, especially in winter" },
      { cause: "Age (too young or old)", solution: "Young hens start at 18-24 weeks, older hens lay less frequently" },
      { cause: "Broody behavior", solution: "Break broodiness by removing from nest box repeatedly" }
    ],
    tags: ["chickens", "eggs", "production"]
  },
  {
    id: 2,
    category: "Crops",
    icon: <Leaf className="w-4 h-4" />,
    title: "Tomato Plants Wilting",
    symptoms: ["Leaves wilting during day", "Yellowing lower leaves", "Stunted growth"],
    causes: [
      { cause: "Overwatering", solution: "Allow soil to dry between waterings, ensure good drainage" },
      { cause: "Underwatering", solution: "Water deeply but less frequently, mulch around plants" },
      { cause: "Root rot", solution: "Improve drainage, avoid overhead watering, remove affected plants" },
      { cause: "Fusarium wilt", solution: "Plant resistant varieties, rotate crops, improve soil drainage" },
      { cause: "Heat stress", solution: "Provide afternoon shade, maintain consistent moisture" }
    ],
    tags: ["tomatoes", "wilting", "disease"]
  },
  {
    id: 3,
    category: "Infrastructure",
    icon: <Wrench className="w-4 h-4" />,
    title: "Water Pressure Problems",
    symptoms: ["Low water pressure", "Inconsistent flow", "No water from certain outlets"],
    causes: [
      { cause: "Clogged filters", solution: "Clean or replace water filters regularly" },
      { cause: "Pipe blockages", solution: "Check for mineral buildup, flush system if needed" },
      { cause: "Pressure tank issues", solution: "Check pressure gauge, may need tank service" },
      { cause: "Pump problems", solution: "Inspect pump operation, check electrical connections" },
      { cause: "Leaks in system", solution: "Inspect visible pipes for leaks, repair as needed" }
    ],
    tags: ["water", "pressure", "plumbing"]
  },
  {
    id: 4,
    category: "Crops",
    icon: <Leaf className="w-4 h-4" />,
    title: "Poor Seed Germination",
    symptoms: ["Seeds not sprouting", "Patchy germination", "Weak seedlings"],
    causes: [
      { cause: "Old or expired seeds", solution: "Use fresh seeds, store properly in cool, dry place" },
      { cause: "Incorrect planting depth", solution: "Plant at depth 2-3 times seed diameter" },
      { cause: "Soil temperature too cold/hot", solution: "Check optimal temperature for species, use soil thermometer" },
      { cause: "Soil too wet or dry", solution: "Maintain consistent moisture without waterlogging" },
      { cause: "Poor soil contact", solution: "Ensure good seed-to-soil contact, firm gently after planting" }
    ],
    tags: ["seeds", "germination", "planting"]
  },
  {
    id: 5,
    category: "Animals",
    icon: <Bug className="w-4 h-4" />,
    title: "Goat Bloating",
    symptoms: ["Distended left side", "Difficulty breathing", "Loss of appetite", "Restlessness"],
    causes: [
      { cause: "Overeating grain", solution: "EMERGENCY: Call vet immediately, may need trocar" },
      { cause: "Eating too much rich pasture", solution: "Gradual transition to rich feeds, provide hay first" },
      { cause: "Eating inappropriate foods", solution: "Remove access to problematic plants/feeds" },
      { cause: "Lack of exercise", solution: "Encourage movement, walk the goat if possible" }
    ],
    tags: ["goats", "bloating", "emergency"],
    urgent: true
  }
];

export default function TroubleshootingGuide({ searchQuery }) {
  const [expandedItem, setExpandedItem] = useState(null);

  const filteredGuides = useMemo(() => {
    if (!searchQuery) return troubleshootingGuides;
    
    return troubleshootingGuides.filter(guide => 
      guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
      guide.symptoms.some(symptom => symptom.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [searchQuery]);

  const toggleExpanded = (id) => {
    setExpandedItem(expandedItem === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {filteredGuides.length > 0 ? (
        filteredGuides.map((guide) => (
          <Card key={guide.id} className="shadow-lg border-purple-100">
            <CardHeader 
              className="cursor-pointer hover:bg-purple-50 transition-colors duration-200"
              onClick={() => toggleExpanded(guide.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {guide.urgent && <AlertTriangle className="w-5 h-5 text-red-600" />}
                  {guide.icon}
                  <div>
                    <CardTitle className="text-lg">{guide.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{guide.category}</Badge>
                      {guide.urgent && <Badge variant="destructive">Urgent</Badge>}
                    </div>
                  </div>
                </div>
                {expandedItem === guide.id ? 
                  <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                }
              </div>
            </CardHeader>
            
            {expandedItem === guide.id && (
              <CardContent className="pt-0">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Common Symptoms:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {guide.symptoms.map((symptom, index) => (
                        <li key={index}>{symptom}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Possible Causes & Solutions:</h4>
                    <div className="space-y-3">
                      {guide.causes.map((item, index) => (
                        <div key={index} className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                          <div className="font-medium text-gray-900 mb-1">
                            Cause: {item.cause}
                          </div>
                          <div className="text-gray-700 text-sm">
                            Solution: {item.solution}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    {guide.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No troubleshooting guides found</p>
            <p className="text-sm text-gray-500">Try searching for specific problems or symptoms</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}