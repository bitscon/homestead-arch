import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Edit, Trash2, Calendar, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';

export default function JournalEntryList({ entries, isLoading, onEdit, onDelete }) {
    if (isLoading) {
        return (
            <div className="space-y-4">
                {Array(5).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full" />
                ))}
            </div>
        );
    }

    if (entries.length === 0) {
        return (
            <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No journal entries found</h3>
                <p className="text-gray-600">Start documenting your homestead journey by creating your first entry!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {entries.map(entry => (
                <Card key={entry.id} className="shadow-md border-amber-100">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-1">{entry.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        <span>{format(new Date(entry.date), 'EEEE, MMMM d, yyyy')}</span>
                                    </div>
                                    {entry.property_id && (
                                        <div className="flex items-center gap-1">
                                            <MapPin className="w-4 h-4" />
                                            <span>Property-specific</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <Button size="icon" variant="outline" onClick={() => onEdit(entry)}>
                                    <Edit className="w-4 h-4" />
                                </Button>
                                <Button size="icon" variant="destructive" onClick={() => onDelete(entry.id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        <div className="prose prose-sm max-w-none mb-4">
                            <ReactMarkdown>{entry.content}</ReactMarkdown>
                        </div>

                        {entry.tags && entry.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {entry.tags.map(tag => (
                                    <Badge key={tag} variant="secondary" className="bg-amber-100 text-amber-800">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                        )}

                        {entry.image_urls && entry.image_urls.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {entry.image_urls.map((url, index) => (
                                    <img 
                                        key={index} 
                                        src={url} 
                                        alt={`${entry.title} - ${index + 1}`}
                                        className="w-full h-32 object-cover rounded-lg border border-gray-200"
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}