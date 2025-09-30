import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, User, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';

const categoryColors = {
  general: "bg-gray-100 text-gray-800",
  animals: "bg-red-100 text-red-800",
  crops: "bg-green-100 text-green-800",
  infrastructure: "bg-blue-100 text-blue-800",
  expert_qa: "bg-purple-100 text-purple-800"
};

export default function ForumPostList({ posts, onSelectPost, getReplyCount, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array(5).fill(0).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.length > 0 ? (
        posts.map((post) => (
          <Card 
            key={post.id} 
            className="cursor-pointer hover:shadow-md transition-shadow duration-200 border-green-100"
            onClick={() => onSelectPost(post)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                    {post.content.substring(0, 150)}...
                  </p>
                </div>
                <Badge className={categoryColors[post.category]}>
                  {post.category.replace('_', ' ')}
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{post.author_name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(post.created_date), 'MMM d, yyyy')}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>{getReplyCount(post.id)} replies</span>
                </div>
                {post.tags && post.tags.length > 0 && (
                  <div className="flex gap-1">
                    {post.tags.slice(0, 2).map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No posts in this category yet</p>
            <p className="text-sm text-gray-500">Be the first to start a discussion!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}