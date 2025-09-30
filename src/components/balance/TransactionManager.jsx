
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Transaction } from "@/api/entities";
import { Plus, Edit, Trash2, ListChecks, DollarSign } from "lucide-react";
import { format, parseISO } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";

const TransactionForm = ({ item, onSubmit, onCancel, categories, properties }) => {
  const [formData, setFormData] = useState(item || {
    date: format(new Date(), 'yyyy-MM-dd'), type: 'expense', amount: '', description: '', notes: '', category_id: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, amount: parseFloat(formData.amount) });
  };
  
  const filteredCategories = categories.filter(c => c.type === formData.type);

  return (
    <Card className="shadow-lg border-indigo-100 mb-6">
      <CardHeader><CardTitle>{item ? "Edit Transaction" : "Add New Transaction"}</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input type="date" id="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v, category_id: ''})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount ($) *</Label>
              <Input type="number" id="amount" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category_id">Category *</Label>
              <Select value={formData.category_id} onValueChange={v => setFormData({...formData, category_id: v})} required>
                <SelectTrigger><SelectValue placeholder="Select a category..." /></SelectTrigger>
                <SelectContent>{filteredCategories.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="property_id">Property (Optional)</Label>
              <Select value={formData.property_id} onValueChange={v => setFormData({...formData, property_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select a property..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>None</SelectItem>
                  {properties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Input id="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">{item ? "Update" : "Save"} Transaction</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default function TransactionManager({ transactions, categories, properties, onUpdate, isLoading }) {
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const handleSubmit = async (formData) => {
    try {
      if (editingItem) {
        await Transaction.update(editingItem.id, formData);
      } else {
        await Transaction.create(formData);
      }
      resetForm();
      onUpdate();
    } catch (error) {
      console.error("Error saving transaction:", error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  const handleEdit = (item) => {
    setEditingItem({ ...item, date: format(parseISO(item.date), 'yyyy-MM-dd') });
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Are you sure? This will delete the transaction permanently.")) {
      await Transaction.delete(itemId);
      onUpdate();
    }
  };

  const getCategoryName = (id) => categories.find(c => c.id === id)?.name || 'Uncategorized';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ListChecks className="w-6 h-6 text-indigo-600" /> Transactions
        </h2>
        <Button onClick={() => { setEditingItem(null); setShowForm(!showForm); }} className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="w-4 h-4 mr-2" /> Add Transaction
        </Button>
      </div>

      {showForm && (
        <TransactionForm
          item={editingItem}
          onSubmit={handleSubmit}
          onCancel={resetForm}
          categories={categories}
          properties={properties}
        />
      )}

      {isLoading ? (
        <div className="space-y-3">{Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : transactions.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left">Date</th>
                    <th className="p-3 text-left">Description</th>
                    <th className="p-3 text-left">Category</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id} className="border-b">
                      <td className="p-3">{format(parseISO(t.date), 'MMM d, yyyy')}</td>
                      <td className="p-3">{t.description}</td>
                      <td className="p-3">{getCategoryName(t.category_id)}</td>
                      <td className={`p-3 text-right font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(t)}><Edit className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(t.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-12">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No transactions recorded yet.</p>
        </Card>
      )}
    </div>
  );
}
