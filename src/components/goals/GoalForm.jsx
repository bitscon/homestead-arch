import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HomesteadGoal } from '@/api/entities';

export default function GoalForm({ goal, onSubmit, onCancel }) {
    const [formData, setFormData] = useState(goal || {
        title: '',
        description: '',
        category: 'production',
        target_metric: '',
        start_value: 0,
        target_value: 0,
        target_date: '',
        status: 'active'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (goal) {
                await HomesteadGoal.update(goal.id, formData);
            } else {
                await HomesteadGoal.create(formData);
            }
            onSubmit();
        } catch (error) {
            console.error("Error saving goal:", error);
        }
    };

    return (
        <Card className="shadow-lg border-teal-100 mb-6">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-100 border-b border-teal-200">
                <CardTitle>{goal ? 'Edit Goal' : 'New Homestead Goal'}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Goal Title *</Label>
                        <Input 
                            id="title" 
                            value={formData.title} 
                            onChange={e => setFormData({...formData, title: e.target.value})} 
                            placeholder="e.g., Increase egg production"
                            required 
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea 
                            id="description" 
                            value={formData.description} 
                            onChange={e => setFormData({...formData, description: e.target.value})} 
                            placeholder="Describe your goal in more detail..."
                            className="min-h-20"
                        />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="category">Category *</Label>
                            <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="financial">Financial</SelectItem>
                                    <SelectItem value="production">Production</SelectItem>
                                    <SelectItem value="sustainability">Sustainability</SelectItem>
                                    <SelectItem value="infrastructure">Infrastructure</SelectItem>
                                    <SelectItem value="learning">Learning</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="target_date">Target Date *</Label>
                            <Input 
                                id="target_date" 
                                type="date" 
                                value={formData.target_date} 
                                onChange={e => setFormData({...formData, target_date: e.target.value})} 
                                required 
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="target_metric">What are you measuring? *</Label>
                        <Input 
                            id="target_metric" 
                            value={formData.target_metric} 
                            onChange={e => setFormData({...formData, target_metric: e.target.value})} 
                            placeholder="e.g., Eggs per week, Dollars saved, Pounds harvested"
                            required 
                        />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="start_value">Starting Value</Label>
                            <Input 
                                id="start_value" 
                                type="number" 
                                step="0.01"
                                value={formData.start_value} 
                                onChange={e => setFormData({...formData, start_value: parseFloat(e.target.value) || 0})} 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="target_value">Target Value *</Label>
                            <Input 
                                id="target_value" 
                                type="number" 
                                step="0.01"
                                value={formData.target_value} 
                                onChange={e => setFormData({...formData, target_value: parseFloat(e.target.value) || 0})} 
                                required 
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                            {goal ? 'Update Goal' : 'Create Goal'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}