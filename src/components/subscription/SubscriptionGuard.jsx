import React from 'react';
import { useSubscription } from './SubscriptionProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

/**
 * Wrapper component that blocks access to features for expired users
 */
export default function SubscriptionGuard({ children, feature = "this feature" }) {
  const { loading, isSubscriptionActive, subscriptionStatus, trialDaysRemaining, isTrialActive, isPaidSubscriptionActive } = useSubscription();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  // Show trial warning if trial is ending soon (3 days or less) but still active
  const showTrialWarning = isTrialActive && trialDaysRemaining <= 3;

  // Block access ONLY if subscription is not active (no trial and no paid subscription)
  if (!isSubscriptionActive) {
    return (
      <div className="flex justify-center items-center min-h-[400px] p-8">
        <Card className="max-w-md w-full text-center border-red-200 shadow-lg">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl text-red-800">
              {subscriptionStatus === 'expired' ? 'Trial Expired' : 'Subscription Required'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6">
              {subscriptionStatus === 'expired' 
                ? `Your free trial has ended. Subscribe to continue using ${feature}.`
                : `You need an active subscription to access ${feature}.`
              }
            </p>
            <Link to={createPageUrl('Upgrade')}>
              <Button className="w-full bg-red-600 hover:bg-red-700">
                View Subscription Plans
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show trial warning banner for active trial users with few days left
  return (
    <div>
      {showTrialWarning && (
        <div className="mb-6">
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="font-semibold text-orange-800">
                      Trial ends in {trialDaysRemaining} day{trialDaysRemaining !== 1 ? 's' : ''}
                    </p>
                    <p className="text-sm text-orange-700">
                      Subscribe now to continue using all features.
                    </p>
                  </div>
                </div>
                <Link to={createPageUrl('Upgrade')}>
                  <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                    Upgrade Now
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      {children}
    </div>
  );
}