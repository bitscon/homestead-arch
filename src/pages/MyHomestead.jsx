import React, { useState, useEffect } from 'react';
import { User, Task, Animal, Transaction, Infrastructure } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Plus } from 'lucide-react';

import AnimalHealthWidget from '../components/myhomestead/AnimalHealthWidget';
import FinancialSnapshotWidget from '../components/myhomestead/FinancialSnapshotWidget';
import UpcomingTasksWidget from '../components/myhomestead/UpcomingTasksWidget';
import ActiveProjectsWidget from '../components/myhomestead/ActiveProjectsWidget';
import EnhancedQuickActionsWidget from '../components/myhomestead/EnhancedQuickActionsWidget';
import WeatherWidget from '../components/dashboard/WeatherWidget';

export default function MyHomestead() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [userData, tasksData, animalsData, transactionsData, projectsData] = await Promise.all([
          User.me(),
          Task.filter({ status: { $ne: 'completed' } }, '-due_date', 10),
          Animal.list(),
          Transaction.list('-date', 50),
          Infrastructure.filter({ status: 'in_progress' })
        ]);

        setUser(userData);
        setTasks(tasksData);
        setAnimals(animalsData);
        setTransactions(transactionsData);
        setProjects(projectsData);

      } catch (error) {
        console.error("Error loading homestead overview data:", error);
      }
      setIsLoading(false);
    };
    loadData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-white shadow-md">
              <AvatarImage src={user?.avatar_url} alt={user?.full_name} />
              <AvatarFallback>{user?.full_name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                {getGreeting()}, {user?.full_name?.split(' ')[0] || 'Homesteader'}!
              </h1>
              <p className="text-gray-600 text-lg mt-1">Here's a snapshot of your homestead today.</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 xl:col-span-3 space-y-6">
            <EnhancedQuickActionsWidget />
            <UpcomingTasksWidget tasks={tasks} isLoading={isLoading} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FinancialSnapshotWidget transactions={transactions} isLoading={isLoading} />
              <ActiveProjectsWidget projects={projects} isLoading={isLoading} />
            </div>
          </div>

          {/* Side Column */}
          <div className="lg:col-span-1 xl:col-span-1 space-y-6">
            <AnimalHealthWidget animals={animals} tasks={tasks} isLoading={isLoading} />
            <WeatherWidget />
          </div>
        </div>
      </div>
    </div>
  );
}