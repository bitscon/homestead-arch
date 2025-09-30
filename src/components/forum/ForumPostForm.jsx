import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ForumPostForm({ onSubmit, onCancel, category }) {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    tags: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : []
    });
  };

  return (
    <Card className="shadow-lg border-green-100">
      <CardHeader>
        <CardTitle>Create New Post</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Post Title *</Label>
            <Input 
              id="title" 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
              required 
              placeholder="What would you like to discuss?"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="content">Content *</Label>
            <Textarea 
              id="content" 
              value={formData.content} 
              onChange={e => setFormData({...formData, content: e.target.value})} 
              required 
              rows={6}
              placeholder="Share your question, experience, or knowledge..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (optional)</Label>
            <Input 
              id="tags" 
              value={formData.tags} 
              onChange={e => setFormData({...formData, tags: e.target.value})} 
              placeholder="chickens, organic, beginner (separated by commas)"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              Create Post
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}