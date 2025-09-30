import React, { useState, useEffect } from "react";
import { ForumPost, ForumReply, User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import ForumPostList from "../components/forum/ForumPostList";
import ForumPostForm from "../components/forum/ForumPostForm";
import ForumPostDetail from "../components/forum/ForumPostDetail";

export default function CommunityForum() {
  const [posts, setPosts] = useState([]);
  const [replies, setReplies] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeCategory, setActiveCategory] = useState("general");

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [postsData, repliesData, userData] = await Promise.all([
        ForumPost.list("-created_date"),
        ForumReply.list("-created_date"),
        User.me().catch(() => null)
      ]);

      setPosts(postsData);
      setReplies(repliesData);
      setUser(userData);
    } catch (error) {
      console.error("Error loading forum data:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitPost = async (postData) => {
    try {
      await ForumPost.create({
        ...postData,
        author_name: user?.full_name || "Anonymous",
        category: activeCategory
      });
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  const handleSubmitReply = async (replyData) => {
    try {
      await ForumReply.create({
        ...replyData,
        author_name: user?.full_name || "Anonymous"
      });
      loadData();
    } catch (error) {
      console.error("Error creating reply:", error);
    }
  };

  const filteredPosts = posts.filter(post => post.category === activeCategory);
  const getPostReplies = (postId) => replies.filter(reply => reply.post_id === postId);

  if (selectedPost) {
    return (
      <ForumPostDetail 
        post={selectedPost}
        replies={getPostReplies(selectedPost.id)}
        onBack={() => setSelectedPost(null)}
        onSubmitReply={handleSubmitReply}
        currentUser={user}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-green-300 hover:bg-green-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-8 h-8 text-green-600" />
                Community Forum
              </h1>
              <p className="text-gray-600 mt-1">Connect, share knowledge, and learn from fellow homesteaders</p>
            </div>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" /> New Post
          </Button>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-green-50 border border-green-200">
            <TabsTrigger value="general" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">General</TabsTrigger>
            <TabsTrigger value="animals" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">Animals</TabsTrigger>
            <TabsTrigger value="crops" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">Crops</TabsTrigger>
            <TabsTrigger value="infrastructure" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">Infrastructure</TabsTrigger>
            <TabsTrigger value="expert_qa" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">Expert Q&A</TabsTrigger>
          </TabsList>

          {showForm && (
            <ForumPostForm
              onSubmit={handleSubmitPost}
              onCancel={() => setShowForm(false)}
              category={activeCategory}
            />
          )}

          <TabsContent value={activeCategory}>
            <ForumPostList 
              posts={filteredPosts}
              onSelectPost={setSelectedPost}
              getReplyCount={(postId) => getPostReplies(postId).length}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}