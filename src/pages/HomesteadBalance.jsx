import React, { useState, useEffect, useCallback } from "react";
import { Transaction, FinancialCategory, Property } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Scale } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import BalanceDashboard from "../components/balance/BalanceDashboard";
import TransactionManager from "../components/balance/TransactionManager";
import CategoryManager from "../components/balance/CategoryManager";

export default function HomesteadBalance() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [transData, catData, propData] = await Promise.all([
        Transaction.list("-date"),
        FinancialCategory.list("name"),
        Property.list("-created_date"),
      ]);
      setTransactions(transData);
      setCategories(catData);
      setProperties(propData);

      if (propData.length > 0 && !selectedProperty) {
        setSelectedProperty(propData[0]);
      }
    } catch (error) {
      console.error("Error loading financial data:", error);
    }
    setIsLoading(false);
  }, [selectedProperty]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTransactions = selectedProperty
    ? transactions.filter(item => !item.property_id || item.property_id === selectedProperty.id)
    : transactions;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="border-indigo-300 hover:bg-indigo-50">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Scale className="w-8 h-8 text-indigo-600" />
                Homestead Balance
              </h1>
              <p className="text-gray-600 mt-1">Track your homestead's financial health.</p>
            </div>
          </div>
          {properties.length > 1 && (
            <select
              className="px-3 py-2 border border-indigo-300 rounded-lg bg-white"
              value={selectedProperty?.id || ""}
              onChange={(e) => {
                const property = properties.find((p) => p.id === e.target.value);
                setSelectedProperty(property);
              }}
            >
              <option value="">All Properties</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-indigo-50 border border-indigo-200">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Dashboard</TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Transactions</TabsTrigger>
            <TabsTrigger value="categories" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Categories</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <BalanceDashboard transactions={filteredTransactions} categories={categories} isLoading={isLoading} />
          </TabsContent>
          <TabsContent value="transactions">
            <TransactionManager
              transactions={filteredTransactions}
              categories={categories}
              properties={properties}
              onUpdate={loadData}
              isLoading={isLoading}
            />
          </TabsContent>
          <TabsContent value="categories">
            <CategoryManager categories={categories} onUpdate={loadData} isLoading={isLoading} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}