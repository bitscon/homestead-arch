import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Task } from "@/api/entities";
import { format } from "date-fns";

export default function TaskModal({ isOpen, onClose, onSave, task, properties, defaultDate }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (task) {
      setFormData({
        ...task,
        due_date: task.due_date ? format(new Date(task.due_date), "yyyy-MM-dd") : '',
      });
    } else {
      setFormData({
        title: "",
        description: "",
        category: "maintenance",
        priority: "medium",
        status: "pending",
        due_date: defaultDate ? format(defaultDate, "yyyy-MM-dd") : "",
        property_id: properties.length > 0 ? properties[0].id : undefined
      });
    }
  }, [task, defaultDate, properties, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (task) {
        await Task.update(task.id, formData);
      } else {
        await Task.create(formData);
      }
      onSave();
    } catch (error) {
      console.error("Error saving task:", error);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={formData.title || ''} onChange={e => handleChange('title', e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={formData.description || ''} onChange={e => handleChange('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input id="due_date" type="date" value={formData.due_date || ''} onChange={e => handleChange('due_date', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={value => handleChange('category', value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Task.schema().properties.category.enum.map(cat => <SelectItem key={cat} value={cat}>{cat.replace('_', ' ')}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={formData.priority} onValueChange={value => handleChange('priority', value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Task.schema().properties.priority.enum.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {properties.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="property_id">Property</Label>
                <Select value={formData.property_id} onValueChange={value => handleChange('property_id', value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {properties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}