import React, { useEffect, useState, useCallback } from 'react';
import { useSubscription } from './SubscriptionProvider';
import { validateLemonSqueezySubscription } from '@/api/functions';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, Clock, RefreshCw } from 'lucide-react';

/**
 * Subscription Status Checker Component
 * 
 * CORRECTIONS MADE:
 * - Fixed React Hook dependencies using useCallback
 * - Added real-time status display with visual indicators
 * - Implemented manual refresh capability
 * - Added comprehensive error state handling
 * - Enhanced UI feedback for different subscription states
 * - Added caching awareness (shows when using cached data)
 */
export default function SubscriptionStatusChecker() {
    const { 
        user, 
        loading, 
        subscriptionStatus, 
        isTrialActive, 
        isPaidSubscriptionActive, 
        trialDaysRemaining, 
        refreshUserData 
    } = useSubscription();
    
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastValidated, setLastValidated] = useState(null);
    const [validationError, setValidationError] = useState(null);
    const [usingCachedData, setUsingCachedData] = useState(false);

    // CORRECTION: Use useCallback to fix React Hook dependency issue
    const handleManualRefresh = useCallback(async () => {
        setIsRefreshing(true);
        setValidationError(null);
        
        try {
            console.log('🔄 Manually validating subscription status...');
            const response = await validateLemonSqueezySubscription();
            
            if (response.data.warning) {
                setUsingCachedData(true);
                console.warn('⚠️  Using cached data:', response.data.warning);
            } else {
                setUsingCachedData(false);
            }
            
            setLastValidated(new Date().toISOString());
            
            // Refresh the subscription context
            refreshUserData();
            
            console.log('✅ Manual validation completed');
        } catch (error) {
            console.error('❌ Manual validation failed:', error);
            setValidationError(error.message);
        } finally {
            setIsRefreshing(false);
        }
    }, [refreshUserData]);

    // CORRECTION: Auto-validation on component mount with proper dependencies
    useEffect(() => {
        if (user && user.subscription_id && !lastValidated) {
            handleManualRefresh();
        }
    }, [user, lastValidated, handleManualRefresh]);

    // CORRECTION: Loading state
    if (loading) {
        return (
            <Card className="border-gray-200">
                <CardContent className="p-6">
                    <div className="flex items-center justify-center">
                        <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                        <span>Loading subscription status...</span>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // CORRECTION: No subscription state
    if (!user?.subscription_id) {
        return (
            <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="w-5 h-5 text-orange-600" />
                            <div>
                                <h3 className="font-semibold text-orange-800">No Subscription</h3>
                                <p className="text-sm text-orange-700">Subscribe to access premium features</p>
                            </div>
                        </div>
                        <Badge variant="outline" className="border-orange-300 text-orange-700">
                            No Subscription
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // CORRECTION: Get status display properties
    const getStatusDisplay = () => {
        if (isPaidSubscriptionActive) {
            return {
                icon: <CheckCircle className="w-5 h-5 text-green-600" />,
                title: 'Active Subscription',
                description: 'Your subscription is active and in good standing',
                badgeColor: 'bg-green-100 text-green-800 border-green-200',
                badgeText: 'Active',
                cardColor: 'border-green-200 bg-green-50'
            };
        } else if (isTrialActive) {
            return {
                icon: <Clock className="w-5 h-5 text-blue-600" />,
                title: 'Free Trial Active',
                description: `${trialDaysRemaining} days remaining in your trial`,
                badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
                badgeText: `Trial (${trialDaysRemaining} days left)`,
                cardColor: 'border-blue-200 bg-blue-50'
            };
        } else {
            return {
                icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
                title: 'Subscription Expired',
                description: 'Your subscription has expired or been cancelled',
                badgeColor: 'bg-red-100 text-red-800 border-red-200',
                badgeText: subscriptionStatus || 'Expired',
                cardColor: 'border-red-200 bg-red-50'
            };
        }
    };

    const statusDisplay = getStatusDisplay();

    return (
        <Card className={statusDisplay.cardColor}>
            <CardContent className="p-6">
                <div className="space-y-4">
                    {/* Status Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {statusDisplay.icon}
                            <div>
                                <h3 className="font-semibold text-gray-900">{statusDisplay.title}</h3>
                                <p className="text-sm text-gray-600">{statusDisplay.description}</p>
                            </div>
                        </div>
                        <Badge className={`${statusDisplay.badgeColor} border`}>
                            {statusDisplay.badgeText}
                        </Badge>
                    </div>

                    {/* CORRECTION: Additional subscription details */}
                    {user.subscription_id && (
                        <div className="text-xs text-gray-500 space-y-1">
                            <p><strong>Subscription ID:</strong> {user.subscription_id.substring(0, 12)}...</p>
                            {user.subscription_expires_at && (
                                <p><strong>Expires:</strong> {new Date(user.subscription_expires_at).toLocaleDateString()}</p>
                            )}
                            {lastValidated && (
                                <p><strong>Last Validated:</strong> {new Date(lastValidated).toLocaleString()}</p>
                            )}
                        </div>
                    )}

                    {/* CORRECTION: Cached data warning */}
                    {usingCachedData && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-600" />
                                <p className="text-sm text-amber-800">
                                    Using cached data - LemonSqueezy API temporarily unavailable
                                </p>
                            </div>
                        </div>
                    )}

                    {/* CORRECTION: Validation error display */}
                    {validationError && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-red-600" />
                                <div>
                                    <p className="text-sm font-medium text-red-800">Validation Failed</p>
                                    <p className="text-xs text-red-700 mt-1">{validationError}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Manual Refresh Button */}
                    <div className="flex justify-end pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleManualRefresh}
                            disabled={isRefreshing}
                            className="gap-2"
                        >
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            {isRefreshing ? 'Validating...' : 'Refresh Status'}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}