import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ArrowRight, Sprout, Map, Calendar, Heart } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

const onboardingSteps = [
  {
    id: 'property',
    title: 'Assess Your Property',
    description: 'Map your land, analyze soil, and identify resources',
    icon: Map,
    url: 'PropertyAssessment',
    color: 'bg-green-100 text-green-700'
  },
  {
    id: 'crops',
    title: 'Plan Your Crops',
    description: 'Set up rotation schedules and planting calendars',
    icon: Sprout,
    url: 'CropPlanner',
    color: 'bg-blue-100 text-blue-700'
  },
  {
    id: 'calendar',
    title: 'Create Your Calendar',
    description: 'Schedule seasonal tasks and maintenance',
    icon: Calendar,
    url: 'SeasonalCalendar',
    color: 'bg-purple-100 text-purple-700'
  },
  {
    id: 'animals',
    title: 'Track Your Animals',
    description: 'Set up breeding programs and health monitoring',
    icon: Heart,
    url: 'BreedingTracker',
    color: 'bg-pink-100 text-pink-700'
  }
];

export default function OnboardingFlow({ onComplete }) {
  const [completedSteps, setCompletedSteps] = useState(new Set());

  const handleStepComplete = (stepId) => {
    setCompletedSteps(prev => new Set([...prev, stepId]));
  };

  const progress = (completedSteps.size / onboardingSteps.length) * 100;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Homestead Architect!</h1>
        <p className="text-gray-600">Let's set up your homestead planning tools. Complete these steps to get the most out of your free trial.</p>
        
        <div className="mt-4">
          <div className="bg-gray-200 rounded-full h-2 mb-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-500">{completedSteps.size} of {onboardingSteps.length} steps completed</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {onboardingSteps.map((step) => {
          const isCompleted = completedSteps.has(step.id);
          const StepIcon = step.icon;
          
          return (
            <Card key={step.id} className={`relative ${isCompleted ? 'ring-2 ring-green-500' : ''}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${step.color}`}>
                    <StepIcon className="w-6 h-6" />
                  </div>
                  {isCompleted && (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Complete
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{step.description}</p>
                <Link to={createPageUrl(step.url)}>
                  <Button 
                    className="w-full"
                    variant={isCompleted ? "outline" : "default"}
                    onClick={() => handleStepComplete(step.id)}
                  >
                    {isCompleted ? 'Review Settings' : 'Get Started'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {progress === 100 && (
        <Card className="text-center bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Setup Complete!</h2>
            <p className="text-gray-600 mb-4">
              Your homestead is ready for planning. You now have full access to all features for the next 30 days.
            </p>
            <Button onClick={onComplete} className="bg-green-600 hover:bg-green-700">
              Start Planning My Homestead
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}