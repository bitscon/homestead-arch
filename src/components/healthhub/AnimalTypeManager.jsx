import React, { useState } from 'react';
import { AnimalType } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, X } from 'lucide-react';

const colorOptions = [
    "bg-gray-200 text-gray-800", "bg-amber-200 text-amber-800", "bg-lime-200 text-lime-800",
    "bg-red-200 text-red-800", "bg-pink-200 text-pink-800", "bg-stone-200 text-stone-800",
    "bg-orange-200 text-orange-800", "bg-blue-200 text-blue-800", "bg-teal-200 text-teal-800",
    "bg-purple-200 text-purple-800", "bg-cyan-200 text-cyan-800", "bg-emerald-200 text-emerald-800"
];

const TypeForm = ({ item, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState(item || { name: '', icon: '', color_class: colorOptions[0] });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Card className="mb-4">
            <CardHeader>
                <CardTitle>{item ? 'Edit' : 'Add'} Animal Type</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="type-name">Name</Label>
                            <Input id="type-name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                        </div>
                        <div>
                            <Label htmlFor="type-icon">Icon (Emoji)</Label>
                            <Input id="type-icon" value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} required />
                        </div>
                    </div>
                    <div>
                        <Label>Color</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {colorOptions.map(color => (
                                <button type="button" key={color} onClick={() => setFormData({ ...formData, color_class: color })} className={`w-8 h-8 rounded-full ${color} ${formData.color_class === color ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}`}></button>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                        <Button type="submit">{item ? 'Update' : 'Add'}</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

export default function AnimalTypeManager({ animalTypes, onUpdate }) {
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const handleSubmit = async (formData) => {
        if (editingItem) {
            await AnimalType.update(editingItem.id, formData);
        } else {
            await AnimalType.create(formData);
        }
        setShowForm(false);
        setEditingItem(null);
        onUpdate();
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this animal type?')) {
            await AnimalType.delete(id);
            onUpdate();
        }
    };

    return (
        <div>
            {showForm ? (
                <TypeForm item={editingItem} onSubmit={handleSubmit} onCancel={() => { setShowForm(false); setEditingItem(null); }} />
            ) : (
                <Button onClick={() => { setShowForm(true); setEditingItem(null); }} className="w-full mb-4">
                    <Plus className="w-4 h-4 mr-2" /> Add New Animal Type
                </Button>
            )}
            <div className="space-y-2">
                {animalTypes.map(type => (
                    <div key={type.id} className="flex items-center justify-between p-2 border rounded-lg">
                        <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-md text-sm ${type.color_class}`}>
                                {type.icon} {type.name}
                            </span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setEditingItem(type); setShowForm(true); }}>
                                <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(type.id)}>
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}