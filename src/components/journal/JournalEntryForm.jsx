import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { JournalEntry } from '@/api/entities';

export default function JournalEntryForm({ entry, properties, onSubmit, onCancel }) {
    const [formData, setFormData] = useState(entry || {
        date: new Date().toISOString().split('T')[0],
        title: '',
        content: '',
        tags: [],
        image_urls: [],
        property_id: ''
    });

    const [newTag, setNewTag] = useState('');
    const [newImageUrl, setNewImageUrl] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (entry) {
                await JournalEntry.update(entry.id, formData);
            } else {
                await JournalEntry.create(formData);
            }
            onSubmit();
        } catch (error) {
            console.error("Error saving journal entry:", error);
        }
    };

    const addTag = () => {
        if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, newTag.trim()]
            }));
            setNewTag('');
        }
    };

    const removeTag = (tagToRemove) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const addImageUrl = () => {
        if (newImageUrl.trim()) {
            setFormData(prev => ({
                ...prev,
                image_urls: [...prev.image_urls, newImageUrl.trim()]
            }));
            setNewImageUrl('');
        }
    };

    const removeImageUrl = (urlToRemove) => {
        setFormData(prev => ({
            ...prev,
            image_urls: prev.image_urls.filter(url => url !== urlToRemove)
        }));
    };

    return (
        <Card className="shadow-lg border-amber-100 mb-6">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-yellow-100 border-b border-amber-200">
                <CardTitle>{entry ? 'Edit Journal Entry' : 'New Journal Entry'}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="date">Date *</Label>
                            <Input 
                                id="date" 
                                type="date" 
                                value={formData.date} 
                                onChange={e => setFormData({...formData, date: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="property">Property (Optional)</Label>
                            <Select value={formData.property_id} onValueChange={v => setFormData({...formData, property_id: v})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select property..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={null}>No specific property</SelectItem>
                                    {properties.map(property => (
                                        <SelectItem key={property.id} value={property.id}>
                                            {property.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="title">Title *</Label>
                        <Input 
                            id="title" 
                            value={formData.title} 
                            onChange={e => setFormData({...formData, title: e.target.value})} 
                            placeholder="Brief title for your entry..."
                            required 
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Content *</Label>
                        <Textarea 
                            id="content" 
                            value={formData.content} 
                            onChange={e => setFormData({...formData, content: e.target.value})} 
                            placeholder="Write your observations, thoughts, and experiences..."
                            className="min-h-32"
                            required 
                        />
                        <p className="text-xs text-gray-500">Supports markdown formatting</p>
                    </div>

                    <div className="space-y-2">
                        <Label>Tags</Label>
                        <div className="flex gap-2 mb-2">
                            <Input 
                                value={newTag} 
                                onChange={e => setNewTag(e.target.value)}
                                placeholder="Add a tag..."
                                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                            />
                            <Button type="button" onClick={addTag} variant="outline">Add</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {formData.tags.map(tag => (
                                <span key={tag} className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-800 rounded-md text-sm">
                                    {tag}
                                    <button type="button" onClick={() => removeTag(tag)} className="text-amber-600 hover:text-amber-800">×</button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Photo URLs</Label>
                        <div className="flex gap-2 mb-2">
                            <Input 
                                value={newImageUrl} 
                                onChange={e => setNewImageUrl(e.target.value)}
                                placeholder="https://example.com/photo.jpg"
                                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addImageUrl())}
                            />
                            <Button type="button" onClick={addImageUrl} variant="outline">Add</Button>
                        </div>
                        <div className="space-y-2">
                            {formData.image_urls.map((url, index) => (
                                <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                    <span className="flex-1 text-sm truncate">{url}</span>
                                    <button type="button" onClick={() => removeImageUrl(url)} className="text-red-600 hover:text-red-800">×</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button type="submit" className="bg-amber-600 hover:bg-amber-700">
                            {entry ? 'Update Entry' : 'Save Entry'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}