import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Settings, Save, AlertTriangle, CheckCircle } from 'lucide-react';
import { SubscriptionConfig } from '@/api/entities';
import { User } from '@/api/entities';

export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const [config, setConfig] = useState({
        primary_provider: 'lemonsqueezy',
        fallback_provider: 'none',
        notes: ''
    });
    const [currentConfig, setCurrentConfig] = useState(null);
    const [isSaving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [isLoading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const currentUser = await User.me();
            setUser(currentUser);

            if (currentUser.role !== 'admin') {
                setMessage('Access denied. Admin privileges required.');
                return;
            }

            // Load current subscription configuration
            const configs = await SubscriptionConfig.filter({ is_active: true }, '-created_date', 1);
            if (configs.length > 0) {
                const activeConfig = configs[0];
                setCurrentConfig(activeConfig);
                setConfig({
                    primary_provider: activeConfig.primary_provider,
                    fallback_provider: activeConfig.fallback_provider,
                    notes: activeConfig.notes || ''
                });
            }
        } catch (error) {
            console.error('Error loading admin data:', error);
            setMessage('Error loading configuration');
        }
        setLoading(false);
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');

        try {
            // Validation
            if (config.primary_provider === config.fallback_provider && config.fallback_provider !== 'none') {
                setMessage('Primary and fallback providers cannot be the same');
                setSaving(false);
                return;
            }

            // Deactivate current config
            if (currentConfig) {
                await SubscriptionConfig.update(currentConfig.id, { is_active: false });
            }

            // Create new config
            const newConfig = await SubscriptionConfig.create({
                ...config,
                is_active: true,
                created_by_admin: user.email
            });

            setCurrentConfig(newConfig);
            setMessage('Configuration saved successfully!');
        } catch (error) {
            console.error('Error saving config:', error);
            setMessage('Error saving configuration');
        }
        setSaving(false);
    };

    const providerOptions = [
        { value: 'stripe', label: 'Stripe', color: 'bg-purple-100 text-purple-800' },
        { value: 'paypal', label: 'PayPal', color: 'bg-blue-100 text-blue-800' },
        { value: 'lemonsqueezy', label: 'LemonSqueezy', color: 'bg-yellow-100 text-yellow-800' }
    ];

    const fallbackOptions = [
        { value: 'none', label: 'None', color: 'bg-gray-100 text-gray-800' },
        ...providerOptions
    ];

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    if (!user || user.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <Card className="max-w-md w-full">
                    <CardContent className="p-6 text-center">
                        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
                        <p className="text-gray-600">Admin privileges required to access this page.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <Settings className="w-8 h-8 text-blue-600" />
                    <h1 className="text-3xl font-bold text-gray-900">Subscription Admin Dashboard</h1>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Configuration Panel */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Provider Configuration</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Primary Provider *</Label>
                                <Select 
                                    value={config.primary_provider} 
                                    onValueChange={(value) => setConfig({...config, primary_provider: value})}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select primary provider" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {providerOptions.map(option => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-sm text-gray-500">
                                    Primary provider will be used for all subscription requests
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label>Fallback Provider</Label>
                                <Select 
                                    value={config.fallback_provider} 
                                    onValueChange={(value) => setConfig({...config, fallback_provider: value})}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select fallback provider" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {fallbackOptions.map(option => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-sm text-gray-500">
                                    Fallback provider will be used if primary fails
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label>Admin Notes</Label>
                                <Textarea 
                                    value={config.notes}
                                    onChange={(e) => setConfig({...config, notes: e.target.value})}
                                    placeholder="Optional notes about this configuration..."
                                    rows={3}
                                />
                            </div>

                            <Button 
                                onClick={handleSave} 
                                disabled={isSaving || config.primary_provider === config.fallback_provider}
                                className="w-full"
                            >
                                {isSaving ? 'Saving...' : 'Save Configuration'}
                                <Save className="w-4 h-4 ml-2" />
                            </Button>

                            {message && (
                                <div className={`p-3 rounded-lg ${
                                    message.includes('success') 
                                        ? 'bg-green-50 text-green-800' 
                                        : 'bg-red-50 text-red-800'
                                }`}>
                                    {message.includes('success') && <CheckCircle className="w-4 h-4 inline mr-2" />}
                                    {message.includes('Error') && <AlertTriangle className="w-4 h-4 inline mr-2" />}
                                    {message}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Current Status Panel */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Current Configuration</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {currentConfig ? (
                                <>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Primary Provider:</span>
                                        <Badge className={providerOptions.find(p => p.value === currentConfig.primary_provider)?.color}>
                                            {providerOptions.find(p => p.value === currentConfig.primary_provider)?.label}
                                        </Badge>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Fallback Provider:</span>
                                        <Badge className={fallbackOptions.find(p => p.value === currentConfig.fallback_provider)?.color}>
                                            {fallbackOptions.find(p => p.value === currentConfig.fallback_provider)?.label}
                                        </Badge>
                                    </div>

                                    <div className="pt-4 border-t">
                                        <p className="text-xs text-gray-500">
                                            Created: {new Date(currentConfig.created_date).toLocaleDateString()}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            By: {currentConfig.created_by_admin}
                                        </p>
                                    </div>

                                    {currentConfig.notes && (
                                        <div className="p-3 bg-gray-50 rounded-lg">
                                            <p className="text-sm">{currentConfig.notes}</p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-center py-8 text-gray-500">
                                    <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                    <p>No configuration set</p>
                                    <p className="text-sm">System will use default settings</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Test Cases Panel */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Test Scenarios</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                            <div className="p-3 bg-green-50 rounded-lg">
                                <h4 className="font-medium text-green-800 mb-2">✅ Primary Success</h4>
                                <p className="text-green-700">Primary provider works normally, fallback is unused</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <h4 className="font-medium text-blue-800 mb-2">🔄 Fallback Used</h4>
                                <p className="text-blue-700">Primary fails, system automatically tries fallback</p>
                            </div>
                            <div className="p-3 bg-red-50 rounded-lg">
                                <h4 className="font-medium text-red-800 mb-2">❌ Both Fail</h4>
                                <p className="text-red-700">Both providers fail, user gets clear error message</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}