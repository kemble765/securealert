import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Bell, Plus, List, Settings as SettingsIcon, ShieldAlert } from 'lucide-react';
import CreateNotification from './components/CreateNotification';
import NotificationList from './components/NotificationList';
import NotificationView from './components/NotificationView';
import Settings from './components/Settings';
import WelcomeGuide from './components/WelcomeGuide';
import { Notification, DEFAULT_ALERT_DURATION } from './types';

const App: React.FC = () => {
  // Persist notifications in localStorage
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('secure_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist settings in localStorage
  const [defaultDuration, setDefaultDuration] = useState<number>(() => {
    const saved = localStorage.getItem('secure_settings_duration');
    return saved ? Number(saved) : DEFAULT_ALERT_DURATION;
  });

  // State for Welcome Guide
  const [showGuide, setShowGuide] = useState(false);

  // Save to local storage whenever notifications change
  useEffect(() => {
    localStorage.setItem('secure_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Save settings when changed
  useEffect(() => {
    localStorage.setItem('secure_settings_duration', String(defaultDuration));
  }, [defaultDuration]);

  // Periodic cleanup of expired notifications
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setNotifications(prev => prev.filter(n => n.expiryDate > now));
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const addNotification = (notif: Notification) => {
    setNotifications(prev => [notif, ...prev]);
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };
  
  const incrementViewCount = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, viewCount: (n.viewCount || 0) + 1 } : n
    ));
  };

  const clearAllData = () => {
    localStorage.removeItem('secure_notifications');
    localStorage.removeItem('secure_settings_duration');
    setNotifications([]);
    setDefaultDuration(DEFAULT_ALERT_DURATION);
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col font-sans selection:bg-urgent selection:text-white pb-24 md:pb-0">
        
        {/* Welcome Guide Overlay */}
        <WelcomeGuide forceOpen={showGuide} onClose={() => setShowGuide(false)} />

        {/* Navigation */}
        <Navbar />

        {/* Main Content */}
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={
              <NotificationList 
                notifications={notifications} 
                onDelete={deleteNotification} 
              />
            } />
            <Route path="/create" element={<CreateNotification onSave={addNotification} defaultDuration={defaultDuration} />} />
            <Route path="/view/:id" element={<NotificationView notifications={notifications} onView={incrementViewCount} />} />
            <Route path="/settings" element={
              <Settings 
                defaultDuration={defaultDuration} 
                onUpdateDuration={setDefaultDuration} 
                onClearAllData={clearAllData}
                onOpenGuide={() => setShowGuide(true)} 
              />
            } />
          </Routes>
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileNav />

        {/* Footer */}
        <footer className="py-6 text-center text-slate-600 text-sm border-t border-slate-800/50 hidden md:block">
          <p>© {new Date().getFullYear()} 安全通知管理系统. 所有安全协议已激活.</p>
        </footer>
      </div>
    </HashRouter>
  );
};

const Navbar: React.FC = () => {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path 
    ? "text-blue-400 bg-blue-500/10" 
    : "text-slate-400 hover:text-slate-200 hover:bg-white/5";

  return (
    <nav className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-slate-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative">
            <Bell className="w-6 h-6 text-blue-500 transition-transform group-hover:rotate-12" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-urgent rounded-full animate-pulse"></span>
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-100">
            安全<span className="text-slate-500 font-light">通知</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2">
            <Link 
              to="/" 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${isActive('/')}`}
            >
              <List className="w-4 h-4" />
              我的通知
            </Link>
            <Link 
              to="/create" 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${isActive('/create')}`}
            >
              <Plus className="w-4 h-4" />
              创建通知
            </Link>
            <div className="w-px h-6 bg-slate-800 mx-2"></div>
            <Link 
              to="/settings"
              className={`p-2 rounded-full transition-colors ${location.pathname === '/settings' ? 'text-white bg-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <SettingsIcon className="w-5 h-5" />
            </Link>
          </div>
          
          {/* SOS Indicator - Refined & Animated */}
          <Link to="/settings" className="group relative flex items-center justify-center ml-4 cursor-pointer no-underline" title="紧急安全设置">
             <div className="absolute inset-0 bg-urgent rounded-md blur-md opacity-20 group-hover:opacity-60 animate-pulse transition-opacity duration-500"></div>
             <div className="relative h-9 px-4 rounded-md bg-gradient-to-b from-slate-900 to-black border border-urgent/40 group-hover:border-urgent text-urgent group-hover:text-white flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(239,68,68,0.15)] group-hover:shadow-[0_0_25px_rgba(239,68,68,0.5)] group-hover:bg-urgent group-active:scale-95 duration-300">
                <ShieldAlert className="w-4 h-4 animate-[pulse_3s_ease-in-out_infinite]" />
                <span className="font-black text-xs tracking-widest">SOS</span>
             </div>
          </Link>
        </div>
      </div>
    </nav>
  );
};

const MobileNav: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0B1120]/95 backdrop-blur-xl border-t border-slate-800 safe-area-bottom">
      <div className="flex justify-around items-end h-16 px-2 pb-2">
        
        {/* Alerts Tab */}
        <Link 
          to="/" 
          className={`flex flex-1 flex-col items-center justify-end pb-2 h-full transition-colors ${isActive('/') ? 'text-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <List className={`w-6 h-6 mb-1 ${isActive('/') ? 'stroke-[2.5px]' : ''}`} />
          <span className="text-[10px] font-medium tracking-wide">列表</span>
        </Link>
        
        {/* Create FAB */}
        <div className="relative -top-5 px-2">
          <Link 
            to="/create"
            className="flex flex-col items-center"
          >
             <div className="p-1 bg-[#0B1120] rounded-full border-t border-slate-800/50">
               <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all active:scale-95 border border-blue-400/20 ${isActive('/create') ? 'bg-blue-600 text-white scale-105' : 'bg-blue-600 text-white'}`}>
                 <Plus className="w-8 h-8" />
               </div>
             </div>
             <span className={`text-[10px] font-medium tracking-wide mt-1 ${isActive('/create') ? 'text-blue-500' : 'text-slate-500'}`}>创建</span>
          </Link>
        </div>

        {/* Settings Tab */}
        <Link
          to="/settings" 
          className={`flex flex-1 flex-col items-center justify-end pb-2 h-full transition-colors ${isActive('/settings') ? 'text-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <SettingsIcon className={`w-6 h-6 mb-1 ${isActive('/settings') ? 'stroke-[2.5px]' : ''}`} />
          <span className="text-[10px] font-medium tracking-wide">设置</span>
        </Link>
      </div>
    </div>
  );
};

export default App;