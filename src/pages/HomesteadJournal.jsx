
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { JournalEntry, Property } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen, Filter } from 'lucide-react';
import JournalEntryForm from '../components/journal/JournalEntryForm';
import JournalEntryList from '../components/journal/JournalEntryList';
import { Input } from '@/components/ui/input';

export default function HomesteadJournal() {
    const [entries, setEntries] = useState([]);
    const [properties, setProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [filters, setFilters] = useState({ query: '', tags: [] });

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [entriesData, propertiesData] = await Promise.all([
                JournalEntry.list('-date'),
                Property.list()
            ]);
            setEntries(entriesData);
            setProperties(propertiesData);
        } catch (error) {
            console.error("Error loading journal data:", error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFormSubmit = () => {
        setShowForm(false);
        setEditingEntry(null);
        loadData();
    };

    const handleEdit = (entry) => {
        setEditingEntry(entry);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this journal entry?")) {
            await JournalEntry.delete(id);
            loadData();
        }
    };
    
    const allTags = useMemo(() => {
        const tagSet = new Set();
        entries.forEach(entry => {
            entry.tags?.forEach(tag => tagSet.add(tag));
        });
        return Array.from(tagSet);
    }, [entries]);

    const filteredEntries = useMemo(() => {
        return entries.filter(entry => {
            const queryLower = filters.query.toLowerCase();
            const queryMatch = entry.title.toLowerCase().includes(queryLower) || entry.content.toLowerCase().includes(queryLower);
            const tagsMatch = filters.tags.length === 0 || filters.tags.every(tag => entry.tags?.includes(tag));
            return queryMatch && tagsMatch;
        });
    }, [entries, filters]);

    const toggleTagFilter = (tag) => {
        setFilters(prev => {
            const newTags = prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag];
            return { ...prev, tags: newTags };
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-amber-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div className="flex items-center gap-4">
                        <BookOpen className="w-10 h-10 text-amber-700" />
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Homestead Journal</h1>
                            <p className="text-gray-600 mt-1">Record your daily observations, progress, and memories.</p>
                        </div>
                    </div>
                    <Button onClick={() => { setEditingEntry(null); setShowForm(!showForm); }} className="bg-amber-600 hover:bg-amber-700">
                        <Plus className="w-4 h-4 mr-2" />
                        {showForm ? "Close Form" : "New Entry"}
                    </Button>
                </header>

                {showForm && (
                    <JournalEntryForm
                        entry={editingEntry}
                        properties={properties}
                        onSubmit={handleFormSubmit}
                        onCancel={() => { setShowForm(false); setEditingEntry(null); }}
                    />
                )}

                <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-gray-200 mt-8">
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                        <div className="relative flex-grow">
                             <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input 
                                placeholder="Search entries..." 
                                value={filters.query} 
                                onChange={e => setFilters(f => ({...f, query: e.target.value}))}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium">Filter by tag:</span>
                            {allTags.map(tag => (
                                <Button 
                                    key={tag} 
                                    variant={filters.tags.includes(tag) ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => toggleTagFilter(tag)}
                                    className={filters.tags.includes(tag) ? 'bg-amber-600' : ''}
                                >
                                    {tag}
                                </Button>
                            ))}
                        </div>
                    </div>
                    <JournalEntryList
                        entries={filteredEntries}
                        isLoading={isLoading}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            </div>
        </div>
    );
}
