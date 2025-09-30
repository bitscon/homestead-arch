

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Sprout, 
  Map, 
  Hammer, 
  Calendar,
  User as UserIcon, // Renamed to avoid conflict with the User entity
  Menu,
  HeartPulse,
  Scale,
  Heart,
  LayoutDashboard,
  BookOpen,
  Target,
  TrendingUp,
  Boxes,
  Users,
  Book as BookIcon,
  Star,
  UserCog
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useInactivityTimeout } from './components/membership/useInactivityTimeout';
import TimeoutWarningBanner from './components/membership/TimeoutWarningBanner';
import { SubscriptionProvider } from './components/subscription/SubscriptionProvider';
import SubscriptionGuard from './components/subscription/SubscriptionGuard';
import { User } from '@/api/entities'; // Import the User entity

const navigationItems = [
  {
    title: "Breeding Tracker",
    url: createPageUrl("BreedingTracker"),
    icon: Heart,
  },
  {
    title: "Community Forum",
    url: createPageUrl("CommunityForum"),
    icon: Users,
  },
  {
    title: "Crop Planner",
    url: createPageUrl("CropPlanner"),
    icon: Sprout,
  },
  {
    title: "Health Hub",
    url: createPageUrl("HealthHub"),
    icon: HeartPulse,
  },
  {
    title: "Homestead Balance",
    url: createPageUrl("HomesteadBalance"),
    icon: Scale,
  },
  {
    title: "Infrastructure",
    url: createPageUrl("Infrastructure"),
    icon: Hammer,
  },
  {
    title: "Inventory Management",
    url: createPageUrl("InventoryManagement"),
    icon: Boxes,
  },
  {
    title: "Knowledge Base",
    url: createPageUrl("KnowledgeBase"),
    icon: BookIcon,
  },
  {
    title: "Property Assessment",
    url: createPageUrl("PropertyAssessment"),
    icon: Map,
  },
  {
    title: "Seasonal Calendar",
    url: createPageUrl("SeasonalCalendar"),
    icon: Calendar,
  },
  {
    title: "Strategic Planner",
    url: createPageUrl("Dashboard"),
    icon: TrendingUp,
  },
].sort((a, b) => a.title.localeCompare(b.title));

const myHomesteadItems = [
  { title: "Overview", url: createPageUrl("MyHomestead"), icon: LayoutDashboard },
  { title: "Goals", url: createPageUrl("HomesteadGoals"), icon: Target },
  { title: "Journal", url: createPageUrl("HomesteadJournal"), icon: BookOpen },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const { showWarning, continueSession } = useInactivityTimeout();
  const [logoutMessage, setLogoutMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
        try {
            // User.me() now correctly refers to the imported User entity
            const currentUser = await User.me();
            setUser(currentUser);
        } catch(e) {
            console.error('Error fetching user:', e);
            setUser(null);
        }
    }
    fetchUser();
  }, [location]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reason') === 'inactivity') {
      setLogoutMessage('You have been logged out due to inactivity. Please log in again.');
      
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('reason');
      window.history.replaceState({}, document.title, newUrl.toString());
    }
  }, []);

  // Pages that don't need subscription protection
  const publicPages = ['Upgrade', 'UserProfile'];
  const isPublicPage = publicPages.includes(currentPageName);

  const pageContent = (
    <>
      {showWarning && <TimeoutWarningBanner onContinue={continueSession} />}
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-[var(--bg-main)]">
          <style>{`
            :root {
              /* Light Theme - Neutral & Clean */
              --bg-main: #f8fafc; /* slate-50 */
              --bg-sidebar: #ffffff;
              --bg-header: #ffffff;
              --bg-card: #ffffff;
              --bg-card-header: #f8fafc; /* slate-50 */
              --bg-hover: #f1f5f9; /* slate-100 */
              --bg-active: #e2e8f0; /* slate-200 */

              --border-primary: #e2e8f0; /* slate-200 */
              --border-secondary: #cbd5e1; /* slate-300 */

              --text-primary: #0f172a; /* slate-900 */
              --text-secondary: #475569; /* slate-600 */
              --text-brand: #15803d; /* green-700 */

              --brand-primary: #22c55e; /* green-500 */
              --brand-secondary: #86efac; /* green-300 */

              --accent-amber: #f59e0b;
              --accent-blue: #3b82f6;
            }
          `}</style>
          
          <Sidebar className="border-r border-[var(--border-primary)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)]">
            <SidebarHeader className="border-b border-[var(--border-primary)] p-4">
              <Link to={createPageUrl("MyHomestead")} className="flex items-center gap-3 group">
                <div className="w-10 h-10 bg-gradient-to-br from-[var(--brand-primary)] to-[var(--text-brand)] rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                  <Sprout className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-xl text-[var(--text-primary)]">Homestead</h2>
                  <h3 className="font-semibold text-lg text-[var(--text-brand)]">Architect</h3>
                  <p className="text-xs mt-1">Plan • Design • Grow</p>
                </div>
              </Link>
            </SidebarHeader>
            
            <SidebarContent className="p-3">
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider px-2 py-3">
                  My Homestead
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1">
                    {myHomesteadItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`hover:bg-[var(--bg-hover)] hover:text-[var(--text-brand)] transition-all duration-200 rounded-lg mb-1 ${
                            location.pathname === item.url ? 'bg-[var(--bg-active)] text-[var(--text-brand)] border-l-4 border-[var(--brand-primary)]' : ''
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-3 py-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium text-sm">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
              
              <SidebarGroup className="mt-6">
                <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider px-2 py-3">
                  Planning Tools
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1">
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`hover:bg-[var(--bg-hover)] hover:text-[var(--text-brand)] transition-all duration-200 rounded-lg mb-1 ${
                            location.pathname === item.url ? 'bg-[var(--bg-active)] text-[var(--text-brand)] border-l-4 border-[var(--brand-primary)]' : ''
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-3 py-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium text-sm">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

            </SidebarContent>

            <SidebarFooter className="border-t border-[var(--border-primary)] p-4">
              <div className="space-y-3">
                <Link to={createPageUrl("UserProfile")} className="w-full">
                    <div className="flex items-center gap-3 group">
                        <Avatar className="w-10 h-10 group-hover:ring-2 group-hover:ring-[var(--brand-primary)] transition-all">
                            <AvatarImage src={user?.avatar_url} alt={user?.display_name || user?.full_name} />
                            <AvatarFallback className="bg-[var(--bg-hover)] text-[var(--text-brand)] font-semibold">
                                {(user?.display_name || user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-[var(--text-primary)] text-sm truncate group-hover:text-[var(--text-brand)]">Your Profile</p>
                            <p className="text-xs truncate">Manage your account</p>
                        </div>
                    </div>
                </Link>
                
                {user?.role === 'admin' && (
                  <div className="pt-2 border-t border-[var(--border-primary)]">
                    <Link to={createPageUrl("Users")} className="block">
                      <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
                        <UserCog className="w-4 h-4 text-blue-500" />
                        <span className="text-xs font-medium text-blue-700">Manage Users</span>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col">
            <header className="bg-[var(--bg-header)] border-b border-[var(--border-primary)] px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-[var(--bg-hover)] p-2 rounded-lg transition-colors duration-200 md:hidden">
                  <Menu className="w-5 h-5 text-[var(--text-brand)]" />
                </SidebarTrigger>
              </div>
            </header>

            <div className="flex-1 overflow-auto">
              {logoutMessage && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative m-4" role="alert">
                  <span className="block sm:inline">{logoutMessage}</span>
                </div>
              )}
              {isPublicPage ? children : <SubscriptionGuard>{children}</SubscriptionGuard>}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </>
  );

  return (
    <SubscriptionProvider>
      {pageContent}
    </SubscriptionProvider>
  );
}

