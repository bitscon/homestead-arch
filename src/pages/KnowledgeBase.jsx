import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Book, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import KnowledgeArticleList from "../components/knowledge/KnowledgeArticleList";
import SeasonalChecklists from "../components/knowledge/SeasonalChecklists";
import TroubleshootingGuide from "../components/knowledge/TroubleshootingGuide";

export default function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("getting-started");

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-purple-300 hover:bg-purple-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Book className="w-8 h-8 text-purple-600" />
                Knowledge Base
              </h1>
              <p className="text-gray-600 mt-1">Learn homesteading best practices and troubleshoot common issues</p>
            </div>
          </div>
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Search articles..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-purple-50 border border-purple-200">
            <TabsTrigger value="getting-started" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">Getting Started</TabsTrigger>
            <TabsTrigger value="seasonal" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">Seasonal Tasks</TabsTrigger>
            <TabsTrigger value="troubleshooting" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">Troubleshooting</TabsTrigger>
            <TabsTrigger value="advanced" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">Advanced Topics</TabsTrigger>
          </TabsList>

          <TabsContent value="getting-started">
            <KnowledgeArticleList category="getting-started" searchQuery={searchQuery} />
          </TabsContent>
          <TabsContent value="seasonal">
            <SeasonalChecklists />
          </TabsContent>
          <TabsContent value="troubleshooting">
            <TroubleshootingGuide searchQuery={searchQuery} />
          </TabsContent>
          <TabsContent value="advanced">
            <KnowledgeArticleList category="advanced" searchQuery={searchQuery} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}