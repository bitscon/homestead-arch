import React, { useState, useEffect, useCallback } from 'react';
import { HomesteadGoal, GoalUpdate } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, Target, CheckCircle, Archive, TrendingUp } from 'lucide-react';
import GoalForm from '../components/goals/GoalForm';
import GoalList from '../components/goals/GoalList';
import GoalUpdateModal from '../components/goals/GoalUpdateModal';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function HomesteadGoals() {
    const [goals, setGoals] = useState([]);
    const [updates, setUpdates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [goalToUpdate, setGoalToUpdate] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [goalsData, updatesData] = await Promise.all([
                HomesteadGoal.list('-created_date'),
                GoalUpdate.list()
            ]);
            setGoals(goalsData);
            setUpdates(updatesData);
        } catch (error) {
            console.error("Error loading goals data:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFormSubmit = () => {
        setShowForm(false);
        setEditingGoal(null);
        loadData();
    };

    const handleEdit = (goal) => {
        setEditingGoal(goal);
        setShowForm(true);
    };

    const handleStatusChange = async (goal, status) => {
        await HomesteadGoal.update(goal.id, { ...goal, status });
        loadData();
    };
    
    const handleAddUpdate = (goal) => {
        setGoalToUpdate(goal);
        setIsUpdateModalOpen(true);
    };
    
    const handleUpdateSubmit = () => {
        setIsUpdateModalOpen(false);
        setGoalToUpdate(null);
        loadData();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div className="flex items-center gap-4">
                        <Target className="w-10 h-10 text-teal-600" />
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Homestead Goals</h1>
                            <p className="text-gray-600 mt-1">Define your vision and track your progress.</p>
                        </div>
                    </div>
                    <Button onClick={() => { setEditingGoal(null); setShowForm(!showForm); }} className="bg-teal-600 hover:bg-teal-700">
                        <Plus className="w-4 h-4 mr-2" />
                        {showForm ? "Close Form" : "New Goal"}
                    </Button>
                </header>

                {showForm && (
                    <GoalForm
                        goal={editingGoal}
                        onSubmit={handleFormSubmit}
                        onCancel={() => { setShowForm(false); setEditingGoal(null); }}
                    />
                )}

                <div className="mt-8 space-y-6">
                    <GoalList 
                        title="Active Goals"
                        goals={goals.filter(g => g.status === 'active')}
                        updates={updates}
                        isLoading={isLoading}
                        onEdit={handleEdit}
                        onStatusChange={handleStatusChange}
                        onAddUpdate={handleAddUpdate}
                        icon={<TrendingUp className="w-6 h-6 text-teal-600" />}
                    />
                    <GoalList 
                        title="Achieved Goals"
                        goals={goals.filter(g => g.status === 'achieved')}
                        updates={updates}
                        isLoading={isLoading}
                        onEdit={handleEdit}
                        onStatusChange={handleStatusChange}
                        onAddUpdate={handleAddUpdate}
                        icon={<CheckCircle className="w-6 h-6 text-green-600" />}
                        isInitiallyCollapsed
                    />
                    <GoalList 
                        title="Archived Goals"
                        goals={goals.filter(g => g.status === 'archived')}
                        updates={updates}
                        isLoading={isLoading}
                        onEdit={handleEdit}
                        onStatusChange={handleStatusChange}
                        onAddUpdate={handleAddUpdate}
                        icon={<Archive className="w-6 h-6 text-gray-500" />}
                        isInitiallyCollapsed
                    />
                </div>
            </div>

            {isUpdateModalOpen && (
                <GoalUpdateModal 
                    goal={goalToUpdate}
                    onClose={() => setIsUpdateModalOpen(false)}
                    onSubmit={handleUpdateSubmit}
                />
            )}
        </div>
    );
}