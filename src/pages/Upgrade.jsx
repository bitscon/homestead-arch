
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '../components/subscription/SubscriptionProvider';
import { createLemonSqueezyCheckout } from '@/api/functions'; // Keep this for now, though it might become obsolete if createCheckout fully replaces it.
import { createCheckout } from '@/api/functions'; // New import for the multi-provider checkout function
import { validateLemonSqueezySubscription } from '@/api/functions';
import { Loader2, Check, CreditCard, Zap, Shield, Users, Clock, Star, AlertTriangle, Sparkles } from 'lucide-react';

export default function Upgrade() {
  const { user, subscriptionStatus, trialDaysRemaining, isTrialActive, refreshUserData } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingPlan, setProcessingPlan] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubscribe = async (planType) => {
    setIsProcessing(true);
    setProcessingPlan(planType);
    setErrorMessage('');

    try {
      const successUrl = `${window.location.origin}/Dashboard?payment=success`;
      const cancelUrl = `${window.location.origin}/Upgrade?payment=canceled`;

      console.log('Creating checkout for plan:', planType);
      
      // CORRECTION: Use the universal createCheckout function
      // This automatically handles primary/fallback provider logic
      const response = await createCheckout({
        plan_type: planType,
        success_url: successUrl,
        cancel_url: cancelUrl
      });

      console.log('Checkout response received:', response);
      
      if (response.data?.checkout_url) {
        console.log(`Redirecting to ${response.data.provider_used} checkout:`, response.data.checkout_url);
        window.location.href = response.data.checkout_url;
        return;
      } else {
        throw new Error('No checkout URL received. Please try again.');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      // Display user-friendly error message
      const errorMessage = error.response?.data?.error || error.message || 'Unable to process subscription at this time. Please try again later.';
      setErrorMessage(errorMessage);
    }

    setIsProcessing(false);
    setProcessingPlan(null);
  };

  const handleManualRefresh = async () => {
    try {
      setIsProcessing(true);
      const response = await validateLemonSqueezySubscription();
      if (response.data.valid) {
        alert('Subscription status refreshed successfully!');
      } else {
        alert('No active subscription found.');
      }
      refreshUserData();
    } catch (error) {
      console.error('Manual refresh failed:', error);
      alert('Failed to refresh subscription status: ' + error.message);
    }
    setIsProcessing(false);
  };

  const features = [
    { icon: <Zap className="w-5 h-5" />, text: "Unlimited properties and animals" },
    { icon: <Shield className="w-5 h-5" />, text: "Advanced crop rotation planning" },
    { icon: <Users className="w-5 h-5" />, text: "Community forum access" },
    { icon: <Clock className="w-5 h-5" />, text: "Automated reminders and alerts" },
    { icon: <Star className="w-5 h-5" />, text: "Priority customer support" },
    { icon: <Check className="w-5 h-5" />, text: "Export and backup features" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-orange-500" />
            <h1 className="text-4xl font-bold text-gray-900">
              {isTrialActive 
                ? `${trialDaysRemaining} Days Left in Your Trial` 
                : 'Upgrade to Homestead Architect Pro'
              }
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {isTrialActive 
              ? 'Continue enjoying full access to all features by subscribing today.'
              : 'Get unlimited access to all premium features and take your homesteading to the next level.'
            }
          </p>
        </div>

        {/* Trial Status */}
        {isTrialActive && (
          <div className="mb-8">
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-orange-600" />
                  <span className="text-lg font-semibold text-orange-800">
                    Your trial expires in {trialDaysRemaining} day{trialDaysRemaining !== 1 ? 's' : ''}
                  </span>
                </div>
                <p className="text-orange-700">
                  Subscribe now to continue using all features without interruption.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Error Message Display */}
        {errorMessage && (
          <div className="mb-8">
            <Card className="border-red-200 bg-red-50 text-red-800">
              <CardContent className="p-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5"/>
                <p>{errorMessage}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Features Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Everything You Need to Succeed</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-green-200">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="text-green-600">{feature.icon}</div>
                  <span className="font-medium text-gray-800">{feature.text}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Monthly Plan */}
          <Card className="border-2 border-blue-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 text-center">
              <CardTitle className="text-2xl font-bold text-gray-900">Monthly</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold text-blue-600">$29.99</span>
                <span className="text-gray-600">/month</span>
              </div>
              <p className="text-gray-600 mt-2">Perfect for getting started</p>
            </CardHeader>
            <CardContent className="p-6">
              <Button
                onClick={() => handleSubscribe('monthly')}
                disabled={isProcessing}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isProcessing && processingPlan === 'monthly' ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                ) : (
                  <><CreditCard className="w-4 h-4 mr-2" /> Subscribe Monthly</>
                )}
              </Button>
              <p className="text-sm text-gray-500 text-center mt-4">
                Cancel anytime. No questions asked.
              </p>
            </CardContent>
          </Card>

          {/* Yearly Plan */}
          <Card className="border-2 border-green-400 shadow-xl relative">
            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-1">
              Save $60/year
            </Badge>
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 text-center">
              <CardTitle className="text-2xl font-bold text-gray-900">Yearly</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold text-green-600">$299.99</span>
                <span className="text-gray-600">/year</span>
              </div>
              <p className="text-gray-600 mt-2">
                <span className="line-through text-gray-400">$359.88</span> - Save $59.89!
              </p>
              <p className="text-sm text-green-600 font-semibold">Best Value</p>
            </CardHeader>
            <CardContent className="p-6">
              <Button
                onClick={() => handleSubscribe('yearly')}
                disabled={isProcessing}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                {isProcessing && processingPlan === 'yearly' ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                ) : (
                  <><CreditCard className="w-4 h-4 mr-2" /> Subscribe Yearly</>
                )}
              </Button>
              <p className="text-sm text-gray-500 text-center mt-4">
                Cancel anytime. Prorated refunds available.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* FAQ/Support */}
        <div className="mt-16 text-center">
          <h3 className="text-xl font-semibold mb-4">Questions?</h3>
          <p className="text-gray-600 mb-6">
            We're here to help you make the right choice for your homestead.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" className="border-gray-300">
              View FAQ
            </Button>
            <Button variant="outline" className="border-gray-300">
              Contact Support
            </Button>
          </div>
        </div>
        
        {/* Debug Section */}
        <div className="mt-16 text-center">
          <h3 className="text-xl font-semibold mb-4">Debug Tools</h3>
          <Button 
            onClick={handleManualRefresh} 
            variant="outline"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Refreshing...</>
            ) : (
              'Manually Refresh Subscription Status'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
