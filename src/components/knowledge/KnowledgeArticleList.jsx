
import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button"; // Added Button import
import { Book, Clock, User } from "lucide-react";

// Curated knowledge base articles
const knowledgeArticles = {
  'getting-started': [
    {
      id: 1,
      title: "Planning Your First Homestead",
      excerpt: "Essential considerations when starting your homesteading journey, from property selection to initial livestock choices.",
      readTime: "8 min read",
      author: "Sarah Johnson",
      tags: ["beginner", "planning", "property"],
      content: `# Planning Your First Homestead

Starting a homestead is an exciting journey that requires careful planning and consideration. Here's a comprehensive guide to help you get started on the right foot.

## Property Selection
When choosing your homestead property, consider:
- Water sources and rights
- Soil quality and drainage
- Zoning restrictions
- Access to markets and services
- Climate and growing season

## Initial Livestock Considerations
Start small with easy-to-manage animals:
- Chickens: Great for beginners, provide eggs and meat
- Goats: Excellent for milk and land management
- Rabbits: Space-efficient protein source

## Infrastructure Planning
Essential infrastructure for new homesteaders:
- Reliable water system
- Basic shelter for animals
- Storage for feed and tools
- Composting system
- Garden beds and fencing

Remember: Start small, learn as you go, and gradually expand your operations as you gain experience and confidence.`
    },
    {
      id: 2,
      title: "Soil Testing and Amendment Basics",
      excerpt: "Learn how to test your soil and make appropriate amendments for optimal crop growth.",
      readTime: "6 min read",
      author: "Mike Peterson",
      tags: ["soil", "testing", "gardening"],
      content: `# Soil Testing and Amendment Basics

Healthy soil is the foundation of any successful homestead. Understanding your soil composition and pH is crucial for growing healthy crops.

## Why Test Your Soil?
- Determines pH levels
- Identifies nutrient deficiencies
- Helps plan appropriate amendments
- Prevents over-fertilization

## Common Soil Amendments
- Compost: Improves structure and adds nutrients
- Lime: Raises pH in acidic soils
- Sulfur: Lowers pH in alkaline soils
- Bone meal: Adds phosphorus
- Wood ash: Provides potassium (use sparingly)`
    },
    {
      id: 3,
      title: "Starting Your First Vegetable Garden",
      excerpt: "A beginner's guide to planning, planting, and maintaining a productive vegetable garden.",
      readTime: "10 min read",
      author: "Emily Chen",
      tags: ["vegetables", "gardening", "beginner"],
      content: `# Starting Your First Vegetable Garden

A vegetable garden is often the heart of a homestead, providing fresh, nutritious food for your family.

## Planning Your Garden
- Choose a sunny location (6-8 hours of direct sunlight)
- Start small (4x8 feet is plenty for beginners)
- Plan for succession planting
- Consider companion planting

## Easy Vegetables for Beginners
- Lettuce and leafy greens
- Radishes and carrots
- Tomatoes and peppers
- Beans and peas
- Herbs like basil and parsley

## Garden Maintenance
- Water consistently
- Mulch to retain moisture
- Monitor for pests and diseases
- Harvest regularly to encourage production`
    }
  ],
  'advanced': [
    {
      id: 4,
      title: "Rotational Grazing Systems",
      excerpt: "Implement sustainable grazing practices to improve pasture health and animal nutrition.",
      readTime: "12 min read",
      author: "David Ranch",
      tags: ["grazing", "pasture", "livestock"],
      content: `# Rotational Grazing Systems

Rotational grazing is a sustainable practice that benefits both your animals and your land.

## Benefits of Rotational Grazing
- Improves pasture health
- Increases carrying capacity
- Reduces parasite loads
- Improves soil health
- Better animal nutrition

## Planning Your System
- Divide pastures into paddocks
- Calculate proper stocking rates
- Plan water access for all paddocks
- Consider seasonal growth patterns

## Implementation Tips
- Move animals before overgrazing occurs
- Allow adequate rest periods
- Monitor pasture conditions
- Adjust based on weather and growth rates`
    },
    {
      id: 5,
      title: "Water Harvesting and Conservation",
      excerpt: "Techniques for capturing and conserving water on your homestead for maximum efficiency.",
      readTime: "15 min read",
      author: "Lisa Waters",
      tags: ["water", "conservation", "sustainability"],
      content: `# Water Harvesting and Conservation

Water is a precious resource on any homestead. Learn techniques to capture, store, and conserve water effectively.

## Rainwater Harvesting
- Calculate your roof catchment area
- Install gutters and downspouts
- Choose appropriate storage containers
- Consider first-flush diverters

## Greywater Systems
- Understand local regulations
- Design simple laundry-to-landscape systems
- Use appropriate plants for greywater
- Maintain proper system hygiene

## Conservation Techniques
- Mulching to reduce evaporation
- Drip irrigation systems
- Drought-tolerant plant selection
- Efficient watering schedules`
    }
  ]
};

export default function KnowledgeArticleList({ category, searchQuery }) {
  const [selectedArticle, setSelectedArticle] = React.useState(null);

  const filteredArticles = useMemo(() => {
    // knowledgeArticles is a static constant defined outside the component,
    // so it doesn't need to be in the dependency array.
    const articles = knowledgeArticles[category] || []; 
    if (!searchQuery) return articles;
    
    return articles.filter(article => 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [category, searchQuery]); // Dependencies are correctly listed

  if (selectedArticle) {
    return (
      <Card className="shadow-lg border-purple-100">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-100 border-b border-purple-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl text-gray-900">{selectedArticle.title}</CardTitle>
            <Button variant="outline" onClick={() => setSelectedArticle(null)}>
              Back to Articles
            </Button>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span>{selectedArticle.author}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{selectedArticle.readTime}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="prose max-w-none">
            {/* The content is markdown, consider a markdown renderer if advanced formatting is needed */}
            <div className="whitespace-pre-wrap">{selectedArticle.content}</div>
          </div>
          {selectedArticle.tags && (
            <div className="flex gap-2 mt-6 pt-6 border-t">
              {selectedArticle.tags.map(tag => (
                <Badge key={tag} variant="outline">#{tag}</Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {filteredArticles.length > 0 ? (
        filteredArticles.map((article) => (
          <Card 
            key={article.id} 
            className="cursor-pointer hover:shadow-md transition-shadow duration-200 border-purple-100"
            onClick={() => setSelectedArticle(article)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{article.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{article.excerpt}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>{article.author}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{article.readTime}</span>
                    </div>
                  </div>
                </div>
                <Book className="w-6 h-6 text-purple-600 ml-4" />
              </div>
              
              {article.tags && (
                <div className="flex gap-2 mt-4">
                  {article.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <Book className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-2">No articles found</p>
            <p className="text-sm text-gray-500">Try adjusting your search terms</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
