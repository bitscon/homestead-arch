
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User } from '@/api/entities';
import { ArrowLeft, Loader2, Upload, CreditCard, LogOut, Clock, Crown, AlertTriangle, Calendar, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useSubscription } from '../components/subscription/SubscriptionProvider';
import { cancelLemonSqueezySubscription } from '@/api/functions';

export default function UserProfile() {
  const { 
    user: subscriptionUser, 
    loading: subscriptionLoading,
    subscriptionStatus,
    trialDaysRemaining,
    isTrialActive,
    isPaidSubscriptionActive,
    refreshUserData 
  } = useSubscription();
  
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    display_name: '',
    bio: '',
    location: '',
    website_url: '',
    avatar_url: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        setFormData({
          display_name: currentUser.display_name || currentUser.full_name || '',
          bio: currentUser.bio || '',
          location: currentUser.location || '',
          website_url: currentUser.website_url || '',
          avatar_url: currentUser.avatar_url || ''
        });
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
      setIsLoading(false);
    };
    fetchUser();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await User.update(user.id, formData);
      // Refresh subscription data as well in case display name changed
      refreshUserData();
    } catch (error) {
      console.error("Error updating profile:", error);
    }
    setIsSaving(false);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await User.logout();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  const handleCancelSubscription = async () => {
    setIsCancelling(true);
    try {
      const response = await cancelLemonSqueezySubscription();
      if (response.data.success) {
        alert(response.data.message);
        refreshUserData(); // Refresh to show updated status
      }
    } catch (error) {
      console.error("Cancellation failed:", error);
      alert("Failed to cancel subscription. Please try again or contact support.");
    }
    setIsCancelling(false);
    setShowCancelConfirm(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading || subscriptionLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("MyHomestead")}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Your Profile</h1>
          </div>
        </header>

        <form onSubmit={handleFormSubmit}>
          <Card className="shadow-lg border-gray-100 mb-8">
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your public profile and account details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-24 h-24">
                  <AvatarImage src={formData.avatar_url} alt={formData.display_name} />
                  <AvatarFallback>{formData.display_name?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <Label htmlFor="avatar_url">Profile Picture URL</Label>
                  <Input 
                    id="avatar_url" 
                    name="avatar_url" 
                    value={formData.avatar_url} 
                    onChange={handleInputChange} 
                    placeholder="https://..."
                  />
                  <p className="text-sm text-gray-500">Enter a URL to an image for your profile picture.</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input id="display_name" name="display_name" value={formData.display_name} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" name="location" value={formData.location} onChange={handleInputChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="website_url">Website</Label>
                <Input id="website_url" name="website_url" value={formData.website_url} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea id="bio" name="bio" value={formData.bio} onChange={handleInputChange} />
              </div>
            </CardContent>
          </Card>
          
          <div className="mt-8 flex justify-end">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : 'Save Changes'}
            </Button>
          </div>
        </form>

        {/* Subscription Management Section */}
        <Card className="shadow-lg border-blue-100 mb-8">
          <CardHeader>
            <CardTitle className="text-blue-800 flex items-center gap-2">
              <Crown className="w-5 h-5" />
              Subscription Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {isTrialActive ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-6 h-6 text-amber-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-amber-800">Free Trial Active</h3>
                    <p className="text-amber-700">
                      You have <span className="font-bold">{trialDaysRemaining} days</span> remaining in your free trial.
                    </p>
                  </div>
                </div>
                <div className="text-sm text-amber-700 space-y-2">
                  <p><strong>Trial Started:</strong> {formatDate(subscriptionUser?.trial_start_date)}</p>
                  <p><strong>Trial Ends:</strong> {formatDate(subscriptionUser?.trial_end_date)}</p>
                </div>
                <div className="mt-4">
                  <Link to={createPageUrl("Upgrade")}>
                    <Button className="bg-amber-600 hover:bg-amber-700">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Upgrade to Pro
                    </Button>
                  </Link>
                </div>
              </div>
            ) : isPaidSubscriptionActive ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="w-6 h-6 text-green-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-green-800">Homestead Architect Pro</h3>
                    <p className="text-green-700">Your subscription is active and in good standing.</p>
                  </div>
                </div>
                <div className="text-sm text-green-700 space-y-2">
                  <p><strong>Plan:</strong> {subscriptionUser?.plan_type === 'yearly' ? 'Annual' : 'Monthly'} Subscription</p>
                  <p><strong>Provider:</strong> {subscriptionUser?.subscription_provider === 'stripe' ? 'Stripe' : 'PayPal'}</p>
                  {subscriptionUser?.subscription_expires_at && (
                    <p><strong>Next Billing:</strong> {formatDate(subscriptionUser.subscription_expires_at)}</p>
                  )}
                </div>
                <div className="mt-4 flex gap-3">
                  {!showCancelConfirm ? (
                    <Button 
                      variant="outline"
                      onClick={() => setShowCancelConfirm(true)}
                      className="border-red-200 text-red-700 hover:bg-red-50"
                    >
                      Cancel Subscription
                    </Button>
                  ) : (
                    <div className="space-y-4 p-4 bg-red-50 rounded-lg border border-red-200">
                      <p className="font-medium text-red-800">
                        Are you sure you want to cancel your subscription?
                      </p>
                      <p className="text-sm text-red-700">
                        You'll continue to have access until your current billing period ends.
                      </p>
                      <div className="flex gap-3">
                        <Button 
                          onClick={handleCancelSubscription}
                          disabled={isCancelling}
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          {isCancelling ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Cancelling...
                            </>
                          ) : (
                            'Confirm Cancellation'
                          )}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowCancelConfirm(false)}
                          disabled={isCancelling}
                        >
                          Keep Subscription
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-800">Subscription Required</h3>
                    <p className="text-red-700">Your trial has expired. Please upgrade to continue using Homestead Architect.</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link to={createPageUrl("Upgrade")}>
                    <Button className="bg-red-600 hover:bg-red-700">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Choose a Plan
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <Card className="shadow-lg border-red-100">
            <CardHeader>
              <CardTitle className="text-red-700 flex items-center gap-2">
                <LogOut className="w-5 h-5" />
                Account Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600">
                Need to sign out? You can securely log out of your account at any time.
              </p>
              
              {!showLogoutConfirm ? (
                <Button 
                  variant="outline"
                  onClick={() => setShowLogoutConfirm(true)}
                  className="bg-red-50 hover:bg-red-100 border-red-200 text-red-700 hover:text-red-800"
                  aria-label="Log out of your account"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              ) : (
                <div className="space-y-4 p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="font-medium text-red-800">
                    Are you sure you want to log out?
                  </p>
                  <p className="text-sm text-red-700">
                    You'll need to sign in again to access your account.
                  </p>
                  <div className="flex gap-3">
                    <Button 
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="bg-red-600 hover:bg-red-700 text-white"
                      aria-label="Confirm logout"
                    >
                      {isLoggingOut ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Logging Out...
                        </>
                      ) : (
                        <>
                          <LogOut className="w-4 h-4 mr-2" />
                          Yes, Log Out
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowLogoutConfirm(false)}
                      disabled={isLoggingOut}
                      aria-label="Cancel logout"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
