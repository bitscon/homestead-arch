import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Plus, Calendar, DollarSign, Stethoscope, BookOpen, Zap, Users, Package } from 'lucide-react';

export default function EnhancedQuickActionsWidget() {
  const quickActions = [
    {
      title: "New Task",
      icon: <Calendar className="w-5 h-5" />,
      href: createPageUrl("SeasonalCalendar"),
      description: "Schedule homestead work",
      color: "bg-blue-500 hover:bg-blue-600"
    },
    {
      title: "Log Expense",
      icon: <DollarSign className="w-5 h-5" />,
      href: createPageUrl("HomesteadBalance"),
      description: "Record transaction",
      color: "bg-green-500 hover:bg-green-600"
    },
    {
      title: "Animal Care",
      icon: <Stethoscope className="w-5 h-5" />,
      href: createPageUrl("HealthHub"),
      description: "Check animal health",
      color: "bg-red-500 hover:bg-red-600"
    },
    {
      title: "Journal Entry",
      icon: <BookOpen className="w-5 h-5" />,
      href: createPageUrl("HomesteadJournal"),
      description: "Record observations",
      color: "bg-amber-500 hover:bg-amber-600"
    },
    {
      title: "Check Inventory",
      icon: <Package className="w-5 h-5" />,
      href: createPageUrl("InventoryManagement"),
      description: "Manage supplies",
      color: "bg-purple-500 hover:bg-purple-600"
    },
    {
      title: "Ask Community",
      icon: <Users className="w-5 h-5" />,
      href: createPageUrl("CommunityForum"),
      description: "Get help & advice",
      color: "bg-indigo-500 hover:bg-indigo-600"
    }
  ];

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-100 border-b border-blue-200">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <Zap className="w-6 h-6 text-blue-600" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link key={action.title} to={action.href}>
              <Button 
                className={`w-full h-auto p-4 flex flex-col items-center gap-2 text-white ${action.color}`}
                variant="default"
              >
                {action.icon}
                <span className="font-semibold text-sm">{action.title}</span>
                <span className="text-xs opacity-90">{action.description}</span>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}