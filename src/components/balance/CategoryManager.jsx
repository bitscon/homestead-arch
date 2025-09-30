import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FinancialCategory } from "@/api/entities";
import { Plus, Edit, Trash2, Tags } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryManager({ categories, onUpdate, isLoading }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [editingCategory, setEditingCategory] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      if (editingCategory) {
        await FinancialCategory.update(editingCategory.id, { name, type });
      } else {
        await FinancialCategory.create({ name, type });
      }
      resetForm();
      onUpdate();
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const handleEdit = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setType(cat.type);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure? Deleting a category will not delete associated transactions, but they will become uncategorized.")) {
      await FinancialCategory.delete(id);
      onUpdate();
    }
  };

  const resetForm = () => {
    setName('');
    setType('expense');
    setEditingCategory(null);
  };
  
  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-1">
        <Card className="shadow-lg border-indigo-100">
          <CardHeader>
            <CardTitle>{editingCategory ? "Edit Category" : "Add Category"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Category Name *</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                 {editingCategory && <Button type="button" variant="outline" onClick={resetForm} className="flex-1">Cancel</Button>}
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 flex-1">{editingCategory ? "Update" : "Add"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <div className="md:col-span-2">
        <Card className="shadow-lg border-indigo-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Tags className="w-5 h-5 text-indigo-600" /> Your Categories</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">{Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2 text-red-600">Expenses</h3>
                  <div className="space-y-2">
                    {expenseCategories.map(cat => (
                      <div key={cat.id} className="flex items-center justify-between bg-gray-50 p-2 rounded-md">
                        <span>{cat.name}</span>
                        <div>
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(cat)}><Edit className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete(cat.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-green-600">Income</h3>
                   <div className="space-y-2">
                    {incomeCategories.map(cat => (
                      <div key={cat.id} className="flex items-center justify-between bg-gray-50 p-2 rounded-md">
                        <span>{cat.name}</span>
                        <div>
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(cat)}><Edit className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete(cat.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}