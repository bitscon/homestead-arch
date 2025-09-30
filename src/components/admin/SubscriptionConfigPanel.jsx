import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Settings, Check, AlertTriangle, Info } from 'lucide-react';
import { SubscriptionConfig } from '@/api/entities';

/**
 * Admin Panel for Managing Payment Provider Configuration
 * Allows setting primary and fallback providers with validation
 */
export default function SubscriptionConfigPanel() {
    const [config, setConfig] = useState({
        primary_provider: '',
        fallback_provider: 'none',
        notes: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [currentConfig, setCurrentConfig] = useState(null);

    const providerOptions = [
        { value: 'stripe', label: 'Stripe', status: '🟢 Ready' },
        { value: 'paypal', label: 'PayPal', status: '🟡 In Development' },
        { value: 'lemonsqueezy', label: 'LemonSqueezy', status: '🟢 Ready' }
    ];

    const fallbackOptions = [
        { value: 'none', label: 'None (No Fallback)' },
        ...providerOptions
    ];

    useEffect(() => {
        loadCurrentConfig();
    }, []);

    const loadCurrentConfig = async () => {
        try {
            setLoading(true);
            const configs = await SubscriptionConfig.filter({ is_active: true }, '-created_date', 1);
            
            if (configs.length > 0) {
                const current = configs[0];
                setCurrentConfig(current);
                setConfig({
                    primary_provider: current.primary_provider,
                    fallback_provider: current.fallback_provider || 'none',
                    notes: current.notes || ''
                });
            }
        } catch (err) {
            console.error('Failed to load subscription config:', err);
            setError('Failed to load current configuration');
        }
        setLoading(false);
    };

    const validateConfiguration = () => {
        if (!config.primary_provider) {
            return 'Primary provider is required';
        }

        if (config.primary_provider === config.fallback_provider) {
            return 'Primary and fallback providers cannot be the same';
        }

        if (config.primary_provider === 'paypal' || config.fallback_provider === 'paypal') {
            return 'PayPal provider is not yet fully implemented';
        }

        return null;
    };

    const handleSave = async () => {
        const validationError = validateConfiguration();
        if (validationError) {
            setError(validationError);
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            // Deactivate current config if it exists
            if (currentConfig) {
                await SubscriptionConfig.update(currentConfig.id, { is_active: false });
            }

            // Create new active configuration
            const newConfig = await SubscriptionConfig.create({
                primary_provider: config.primary_provider,
                fallback_provider: config.fallback_provider === 'none' ? 'none' : config.fallback_provider,
                is_active: true,
                notes: config.notes,
                created_by_admin: 'current_admin' // In real app, get from user context
            });

            setCurrentConfig(newConfig);
            setSuccess('Subscription configuration updated successfully');
            
            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(''), 3000);
            
        } catch (err) {
            console.error('Failed to save subscription config:', err);
            setError('Failed to save configuration. Please try again.');
        }

        setSaving(false);
    };

    const getProviderStatus = (provider) => {
        const option = providerOptions.find(opt => opt.value === provider);
        return option ? option.status : '❓ Unknown';
    };

    if (loading) {
        return (
            <Card>
                <CardContent className="p-6 text-center">
                    <div className="animate-pulse">Loading configuration...</div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Subscription Provider Configuration
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Current Configuration Display */}
                {currentConfig && (
                    <Alert>
                        <Info className="w-4 h-4" />
                        <AlertDescription>
                            <strong>Current Setup:</strong> Primary = {currentConfig.primary_provider.toUpperCase()}, 
                            Fallback = {(currentConfig.fallback_provider || 'none').toUpperCase()}
                            <br />
                            <small>Last updated: {new Date(currentConfig.created_date).toLocaleString()}</small>
                        </AlertDescription>
                    </Alert>
                )}

                {/* Primary Provider Selection */}
                <div className="space-y-2">
                    <Label htmlFor="primary_provider">Primary Payment Provider *</Label>
                    <Select 
                        value={config.primary_provider} 
                        onValueChange={(value) => setConfig({...config, primary_provider: value})}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select primary provider..." />
                        </SelectTrigger>
                        <SelectContent>
                            {providerOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label} - {option.status}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-600">
                        This provider will handle all subscription requests by default.
                    </p>
                </div>

                {/* Fallback Provider Selection */}
                <div className="space-y-2">
                    <Label htmlFor="fallback_provider">Fallback Payment Provider</Label>
                    <Select 
                        value={config.fallback_provider} 
                        onValueChange={(value) => setConfig({...config, fallback_provider: value})}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select fallback provider..." />
                        </SelectTrigger>
                        <SelectContent>
                            {fallbackOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label} {option.status && `- ${option.status}`}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-600">
                        If the primary provider fails, this provider will be used automatically.
                    </p>
                </div>

                {/* Provider Status Display */}
                {config.primary_provider && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Configuration Preview:</h4>
                        <div className="text-sm space-y-1">
                            <div>Primary: <strong>{config.primary_provider.toUpperCase()}</strong> {getProviderStatus(config.primary_provider)}</div>
                            <div>Fallback: <strong>{config.fallback_provider.toUpperCase()}</strong> 
                                {config.fallback_provider !== 'none' && ` ${getProviderStatus(config.fallback_provider)}`}
                            </div>
                        </div>
                    </div>
                )}

                {/* Admin Notes */}
                <div className="space-y-2">
                    <Label htmlFor="notes">Admin Notes (Optional)</Label>
                    <Textarea
                        id="notes"
                        value={config.notes}
                        onChange={(e) => setConfig({...config, notes: e.target.value})}
                        placeholder="Add notes about this configuration change..."
                        rows={3}
                    />
                </div>

                {/* Error Display */}
                {error && (
                    <Alert variant="destructive">
                        <AlertTriangle className="w-4 h-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {/* Success Display */}
                {success && (
                    <Alert>
                        <Check className="w-4 h-4" />
                        <AlertDescription className="text-green-800">{success}</AlertDescription>
                    </Alert>
                )}

                {/* Save Button */}
                <div className="flex justify-end">
                    <Button 
                        onClick={handleSave} 
                        disabled={saving || !config.primary_provider}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {saving ? 'Saving...' : 'Save Configuration'}
                    </Button>
                </div>

                {/* Info Box */}
                <Alert>
                    <Info className="w-4 h-4" />
                    <AlertDescription>
                        <strong>How it works:</strong> When users subscribe, the system will try the primary provider first. 
                        If it fails (API down, network error, etc.), it will automatically retry with the fallback provider.
                        This ensures maximum uptime for your subscription system.
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    );
}