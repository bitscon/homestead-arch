import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Calendar, MessageCircle, Send } from "lucide-react";
import { format } from 'date-fns';

const categoryColors = {
  general: "bg-gray-100 text-gray-800",
  animals: "bg-red-100 text-red-800",
  crops: "bg-green-100 text-green-800",
  infrastructure: "bg-blue-100 text-blue-800",
  expert_qa: "bg-purple-100 text-purple-800"
};

export default function ForumPostDetail({ post, replies, onBack, onSubmitReply, currentUser }) {
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmitReply({
        post_id: post.id,
        content: replyContent
      });
      setReplyContent("");
    } catch (error) {
      console.error("Error submitting reply:", error);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="icon" onClick={onBack} className="border-green-300 hover:bg-green-50">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                <span>{post.author_name}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{format(new Date(post.created_date), 'MMM d, yyyy - h:mm a')}</span>
              </div>
              <Badge className={categoryColors[post.category]}>
                {post.category.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Original Post */}
          <Card className="shadow-lg border-green-100">
            <CardContent className="p-6">
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
              </div>
              {post.tags && post.tags.length > 0 && (
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  {post.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Replies Section */}
          <Card className="shadow-lg border-green-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-green-600" />
                Replies ({replies.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {replies.map((reply) => (
                <div key={reply.id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-4 mb-2 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span className="font-medium">{reply.author_name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{format(new Date(reply.created_date), 'MMM d, yyyy - h:mm a')}</span>
                    </div>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{reply.content}</p>
                </div>
              ))}

              {replies.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No replies yet. Be the first to respond!</p>
                </div>
              )}

              {/* Reply Form */}
              <form onSubmit={handleSubmitReply} className="mt-6 pt-6 border-t">
                <div className="space-y-3">
                  <Textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write your reply..."
                    rows={4}
                    required
                  />
                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={isSubmitting || !replyContent.trim()}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {isSubmitting ? "Posting..." : "Post Reply"}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}