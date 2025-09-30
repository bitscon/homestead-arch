import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { validateLemonSqueezySubscription } from '@/api/functions';

const SubscriptionContext = createContext(null);

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
}

export function SubscriptionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [validationLoading, setValidationLoading] = useState(false);

  const fetchUserData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      // Always validate subscription with LemonSqueezy API on load
      if (currentUser.subscription_id) {
        setValidationLoading(true);
        try {
          const validation = await validateLemonSqueezySubscription();
          console.log('Subscription validation result:', validation);
          
          // If validation returned updated user data, refetch user
          if (validation.data?.user) {
            const updatedUser = await User.me();
            setUser(updatedUser);
          }
        } catch (validationError) {
          console.error('Subscription validation failed:', validationError);
          // Continue with cached data if validation fails
        }
        setValidationLoading(false);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Helper functions for LemonSqueezy subscription logic
  const isTrialActive = () => {
    if (!user?.trial_end_date) return false;
    if (user.subscription_status !== 'trial') return false;
    
    const trialEnd = new Date(user.trial_end_date);
    const now = new Date();
    return now < trialEnd;
  };

  const isPaidSubscriptionActive = () => {
    return user?.subscription_status === 'active';
  };

  const isSubscriptionActive = () => {
    // User has access if they have an active paid subscription OR an active trial
    return isPaidSubscriptionActive() || isTrialActive();
  };

  const getTrialDaysRemaining = () => {
    if (!user?.trial_end_date || user.subscription_status !== 'trial') return 0;
    
    const trialEnd = new Date(user.trial_end_date);
    const now = new Date();
    const diffTime = trialEnd - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };

  const refreshUserData = () => {
    setLoading(true);
    fetchUserData();
  };

  const subscriptionStatus = user?.subscription_status || 'expired';
  const trialDaysRemaining = getTrialDaysRemaining();
  const hasActiveAccess = isSubscriptionActive();

  const contextValue = {
    user,
    loading: loading || validationLoading,
    subscriptionStatus,
    isTrialActive: isTrialActive(),
    isPaidSubscriptionActive: isPaidSubscriptionActive(),
    isSubscriptionActive: hasActiveAccess,
    trialDaysRemaining,
    refreshUserData,
    isPro: isPaidSubscriptionActive(),
    needsUpgrade: !hasActiveAccess,
    validationLoading
  };

  return (
    <SubscriptionContext.Provider value={contextValue}>
      {children}
    </SubscriptionContext.Provider>
  );
}