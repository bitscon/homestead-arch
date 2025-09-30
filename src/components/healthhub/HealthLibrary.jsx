import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BookHeart, Search, Info } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import ReactMarkdown from 'react-markdown';

export default function HealthLibrary({ healthIssues, isLoading, animalTypes }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIssue, setSelectedIssue] = useState(null);

  const filteredIssues = healthIssues.filter(issue => 
    issue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    issue.common_symptoms.some(symptom => symptom.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const getTypeInfo = (typeName) => animalTypes.find(t => t.name === typeName) || { color_class: 'bg-gray-200 text-gray-800' };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="shadow-lg border-red-100">
          <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100 border-b border-red-200">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <BookHeart className="w-5 h-5 text-red-600" />
              Health & Disease Library
            </CardTitle>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by issue or symptom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${selectedIssue?.id === issue.id ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
                    onClick={() => setSelectedIssue(issue)}
                  >
                    <h3 className="font-semibold text-gray-900">{issue.name}</h3>
                    <p className="text-sm text-gray-600 truncate">Symptoms: {issue.common_symptoms.join(', ')}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <Card className="shadow-lg border-red-100 sticky top-4">
          <CardHeader className="bg-gradient-to-r from-red-50 to-rose-100 border-b border-red-200">
            <CardTitle>Issue Details</CardTitle>
          </CardHeader>
          <CardContent className="p-6 max-h-[80vh] overflow-y-auto">
            {selectedIssue ? (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">{selectedIssue.name}</h3>
                <div className="flex flex-wrap gap-1">
                  {selectedIssue.target_animals.map(animalName => {
                      if (animalName === 'all') {
                          return <Badge key={animalName} variant="secondary" className="bg-blue-200 text-blue-800 text-xs">All Animals</Badge>
                      }
                      const typeInfo = getTypeInfo(animalName);
                      return <Badge key={animalName} variant="secondary" className={`${typeInfo.color_class} text-xs`}>{animalName}</Badge>
                  })}
                </div>
                <div className="prose prose-sm max-w-none">
                  <ReactMarkdown>{selectedIssue.description}</ReactMarkdown>
                  
                  <h4>Symptoms</h4>
                  <ul>{selectedIssue.common_symptoms.map(s => <li key={s}>{s}</li>)}</ul>

                  <h4>Treatment</h4>
                  <ReactMarkdown>{selectedIssue.treatment_options}</ReactMarkdown>

                  <h4>Prevention</h4>
                  <ReactMarkdown>{selectedIssue.preventative_measures}</ReactMarkdown>
                </div>
                
                {selectedIssue.image_urls && selectedIssue.image_urls.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {selectedIssue.image_urls.map(url => <img key={url} src={url} alt={selectedIssue.name} className="rounded-lg object-cover" />)}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Info className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Select an issue to see details.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}