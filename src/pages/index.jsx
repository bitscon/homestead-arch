import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import PropertyAssessment from "./PropertyAssessment";

import CropPlanner from "./CropPlanner";

import Infrastructure from "./Infrastructure";

import SeasonalCalendar from "./SeasonalCalendar";

import HealthHub from "./HealthHub";

import HomesteadBalance from "./HomesteadBalance";

import BreedingTracker from "./BreedingTracker";

import MyHomestead from "./MyHomestead";

import HomesteadJournal from "./HomesteadJournal";

import HomesteadGoals from "./HomesteadGoals";

import InventoryManagement from "./InventoryManagement";

import CommunityForum from "./CommunityForum";

import KnowledgeBase from "./KnowledgeBase";

import UserProfile from "./UserProfile";

import Users from "./Users";

import Upgrade from "./Upgrade";

import AdminDashboard from "./AdminDashboard";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    PropertyAssessment: PropertyAssessment,
    
    CropPlanner: CropPlanner,
    
    Infrastructure: Infrastructure,
    
    SeasonalCalendar: SeasonalCalendar,
    
    HealthHub: HealthHub,
    
    HomesteadBalance: HomesteadBalance,
    
    BreedingTracker: BreedingTracker,
    
    MyHomestead: MyHomestead,
    
    HomesteadJournal: HomesteadJournal,
    
    HomesteadGoals: HomesteadGoals,
    
    InventoryManagement: InventoryManagement,
    
    CommunityForum: CommunityForum,
    
    KnowledgeBase: KnowledgeBase,
    
    UserProfile: UserProfile,
    
    Users: Users,
    
    Upgrade: Upgrade,
    
    AdminDashboard: AdminDashboard,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/PropertyAssessment" element={<PropertyAssessment />} />
                
                <Route path="/CropPlanner" element={<CropPlanner />} />
                
                <Route path="/Infrastructure" element={<Infrastructure />} />
                
                <Route path="/SeasonalCalendar" element={<SeasonalCalendar />} />
                
                <Route path="/HealthHub" element={<HealthHub />} />
                
                <Route path="/HomesteadBalance" element={<HomesteadBalance />} />
                
                <Route path="/BreedingTracker" element={<BreedingTracker />} />
                
                <Route path="/MyHomestead" element={<MyHomestead />} />
                
                <Route path="/HomesteadJournal" element={<HomesteadJournal />} />
                
                <Route path="/HomesteadGoals" element={<HomesteadGoals />} />
                
                <Route path="/InventoryManagement" element={<InventoryManagement />} />
                
                <Route path="/CommunityForum" element={<CommunityForum />} />
                
                <Route path="/KnowledgeBase" element={<KnowledgeBase />} />
                
                <Route path="/UserProfile" element={<UserProfile />} />
                
                <Route path="/Users" element={<Users />} />
                
                <Route path="/Upgrade" element={<Upgrade />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}