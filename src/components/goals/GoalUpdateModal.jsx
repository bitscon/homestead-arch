import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { GoalUpdate } from '@/api/entities';

export default function GoalUpdateModal({ goal, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        current_value: 0,
        notes: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await GoalUpdate.create({
                ...formData,
                goal_id: goal.id
            });
            onSubmit();
        } catch (error) {
            console.error("Error saving goal update:", error);
        }
    };

    return (
        <Dialog open={!!goal} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Update Progress: {goal?.title}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="date">Date</Label>
                        <Input 
                            id="date" 
                            type="date" 
                            value={formData.date} 
                            onChange={e => setFormData({...formData, date: e.target.value})} 
                            required 
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="current_value">Current Value ({goal?.target_metric})</Label>
                        <Input 
                            id="current_value" 
                            type="number" 
                            step="0.01"
                            value={formData.current_value} 
                            onChange={e => setFormData({...formData, current_value: parseFloat(e.target.value) || 0})} 
                            required 
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea 
                            id="notes" 
                            value={formData.notes} 
                            onChange={e => setFormData({...formData, notes: e.target.value})} 
                            placeholder="Any notes about this progress update..."
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" className="bg-teal-600 hover:bg-teal-700">Save Update</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}