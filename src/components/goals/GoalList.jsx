import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Edit, TrendingUp, Calendar, Target, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

const categoryColors = {
    financial: "bg-green-100 text-green-800",
    production: "bg-blue-100 text-blue-800",
    sustainability: "bg-emerald-100 text-emerald-800",
    infrastructure: "bg-purple-100 text-purple-800",
    learning: "bg-amber-100 text-amber-800"
};

export default function GoalList({ title, goals, updates, isLoading, onEdit, onStatusChange, onAddUpdate, icon, isInitiallyCollapsed = false }) {
    const [isCollapsed, setIsCollapsed] = useState(isInitiallyCollapsed);

    const getLatestUpdate = (goalId) => {
        const goalUpdates = updates.filter(u => u.goal_id === goalId);
        return goalUpdates.sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    };

    const calculateProgress = (goal) => {
        const latestUpdate = getLatestUpdate(goal.id);
        const currentValue = latestUpdate ? latestUpdate.current_value : goal.start_value;
        const range = goal.target_value - goal.start_value;
        const progress = range !== 0 ? ((currentValue - goal.start_value) / range) * 100 : 0;
        return Math.max(0, Math.min(100, progress));
    };

    const getDaysRemaining = (targetDate) => {
        return differenceInDays(new Date(targetDate), new Date());
    };

    if (isLoading) {
        return (
            <Card className="shadow-lg border-teal-100">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        {icon}
                        {title}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        {Array(3).fill(0).map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-lg border-teal-100">
            <CardHeader 
                className="bg-gradient-to-r from-teal-50 to-cyan-100 border-b border-teal-200 cursor-pointer"
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {icon}
                        {title} ({goals.length})
                    </div>
                    {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </CardTitle>
            </CardHeader>
            {!isCollapsed && (
                <CardContent className="p-6">
                    {goals.length > 0 ? (
                        <div className="space-y-4">
                            {goals.map(goal => {
                                const progress = calculateProgress(goal);
                                const latestUpdate = getLatestUpdate(goal.id);
                                const daysRemaining = getDaysRemaining(goal.target_date);
                                
                                return (
                                    <div key={goal.id} className="p-4 border border-teal-200 rounded-lg bg-teal-50">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex-1">
                                                <h4 className="font-bold text-gray-900 mb-1">{goal.title}</h4>
                                                {goal.description && (
                                                    <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                                                )}
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Badge className={categoryColors[goal.category]}>
                                                        {goal.category}
                                                    </Badge>
                                                    <div className="flex items-center gap-1 text-sm text-gray-600">
                                                        <Calendar className="w-3 h-3" />
                                                        <span>{format(new Date(goal.target_date), 'MMM d, yyyy')}</span>
                                                        {daysRemaining >= 0 && (
                                                            <span className={`ml-1 ${daysRemaining <= 30 ? 'text-orange-600' : 'text-gray-500'}`}>
                                                                ({daysRemaining} days left)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button size="icon" variant="outline" onClick={() => onEdit(goal)}>
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                {goal.status !== 'achieved' && (
                                                    <Button size="icon" variant="outline" onClick={() => onAddUpdate(goal)}>
                                                        <Plus className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span>Progress: {latestUpdate ? latestUpdate.current_value : goal.start_value} / {goal.target_value} {goal.target_metric}</span>
                                                <span className="font-semibold">{progress.toFixed(1)}%</span>
                                            </div>
                                            <Progress value={progress} className="h-2" />
                                        </div>

                                        {latestUpdate && (
                                            <div className="mt-3 p-2 bg-teal-100 rounded text-sm">
                                                <span className="font-semibold">Latest update ({format(new Date(latestUpdate.date), 'MMM d')}):</span>
                                                <p className="text-gray-700">{latestUpdate.notes}</p>
                                            </div>
                                        )}

                                        {goal.status === 'active' && (
                                            <div className="flex gap-2 mt-3">
                                                <Button size="sm" variant="outline" onClick={() => onStatusChange(goal, 'achieved')}>
                                                    Mark Achieved
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => onStatusChange(goal, 'archived')}>
                                                    Archive
                                                </Button>
                                            </div>
                                        )}

                                        {goal.status === 'achieved' && (
                                            <div className="flex gap-2 mt-3">
                                                <Button size="sm" variant="outline" onClick={() => onStatusChange(goal, 'active')}>
                                                    Mark Active
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => onStatusChange(goal, 'archived')}>
                                                    Archive
                                                </Button>
                                            </div>
                                        )}

                                        {goal.status === 'archived' && (
                                            <div className="flex gap-2 mt-3">
                                                <Button size="sm" variant="outline" onClick={() => onStatusChange(goal, 'active')}>
                                                    Reactivate
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-600">No goals in this category yet.</p>
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    );
}