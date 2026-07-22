'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Menu, 
  X, 
  LogOut,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  Megaphone,
  Tags,
  BarChart2,
  UserCircle,
  Store,
  Search,
  Truck,
  Bell,
  BookOpen,
  Bot,
  MessageCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isStoreSetup, setIsStoreSetup] = useState(true);
  const { user, logout } = useAuthStore();

  useEffect(() => {
    async function checkStore() {
      try {
        const res = await fetch('/api/store');
        if (res.ok) {
          const data = await res.json();
          if (!data.id) {
            setIsStoreSetup(false);
            // Optionally redirect to store setup if they are not already there
            if (pathname !== '/dashboard/store') {
              router.push('/dashboard/store');
            }
          } else {
            setIsStoreSetup(true); // Unlock immediately if they just saved
          }
        }
      } catch (error) {
        console.error('Failed to check store:', error);
      }
    }
    
    // Only check if we have a user
    if (user) {
      checkStore();
    }

    // Listen for custom event from the store settings page to unlock instantly
    window.addEventListener('store-updated', checkStore);
    return () => window.removeEventListener('store-updated', checkStore);
  }, [pathname, router, user]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuCategories = [
    {
      title: "Overview",
      links: [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/dashboard/store', label: 'Store', icon: Store },
      ]
    },
    {
      title: "Catalog",
      links: [
        { href: '/dashboard/categories', label: 'Categories', icon: Tags },
        { href: '/dashboard/products', label: 'Products', icon: Package },
        { href: '/dashboard/catalogue-builder', label: 'Catalogue Builder', icon: BookOpen },
      ]
    },
    {
      title: "Sales & Operations",
      links: [
        { href: '/dashboard/delivery-tariffs', label: 'Delivery Tariffs', icon: Truck },
      ]
    },
    {
      title: "AI & Automation",
      links: [
        { href: '/dashboard/bot-config', label: 'Bot Config', icon: Bot },
        { href: '/dashboard/whatsapp', label: 'WhatsApp', icon: MessageCircle },
      ]
    }
  ];

  const searchResults = menuCategories
    .flatMap(cat => cat.links)
    .filter(link => link.label.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans flex overflow-hidden print:overflow-visible print:h-auto print:block">
      
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden backdrop-blur-sm print:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 print:hidden",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Sidebar Header (Logo) */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <Link href="/dashboard" className="flex items-center">
            <img src="/logo/logo1.png" alt="Logo" className="h-40 w-auto object-contain" />
          </Link>
          <button className="lg:hidden text-gray-500 hover:text-gray-900" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 custom-scrollbar">
          {menuCategories.map((category) => (
            <div key={category.title}>
              <h3 className="px-3 text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">{category.title}</h3>
              <nav className="space-y-0.5">
                {category.links.map((link) => {
                  const isActive = pathname === link.href || (link.href !== '#' && pathname.startsWith(link.href) && link.href !== '/dashboard');
                  const Icon = link.icon;
                  
                  // If store is not setup, disable all links EXCEPT /dashboard/store
                  const isDisabled = !isStoreSetup && link.href !== '/dashboard/store';
                  
                  return (
                    <Link 
                      key={link.label} 
                      href={isDisabled ? '#' : link.href}
                      onClick={(e) => {
                        if (isDisabled) {
                          e.preventDefault();
                        } else {
                          setIsMobileMenuOpen(false);
                        }
                      }}
                      className={cn(
                        "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group",
                        isActive 
                          ? "bg-brand-3 text-white shadow-md font-medium" 
                          : isDisabled
                            ? "text-gray-400 bg-gray-50 cursor-not-allowed opacity-50"
                            : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={cn("w-4 h-4", isActive ? "text-white" : isDisabled ? "text-gray-400" : "text-gray-400 group-hover:text-gray-600")} strokeWidth={isActive ? 2.5 : 2} />
                        {link.label}
                      </div>
                      {isDisabled && (
                        <span className="text-[10px] font-medium text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded">Locked</span>
                      )}
                      {link.badge && !isDisabled && (
                        <span className="text-[10px] font-medium text-gray-500">{link.badge}</span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Sidebar Footer (User Profile) */}
        <div className="p-4 border-t border-gray-200">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left group">
            <div className="w-8 h-8 rounded-full bg-brand-1/20 border border-brand-1/30 flex items-center justify-center shrink-0">
              <span className="text-brand-3 text-xs font-bold">{user?.email ? user.email.substring(0, 2).toUpperCase() : 'SO'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user ? (user.role === 'admin' ? 'Administrator' : 'Store Owner') : 'Loading...'}</p>
              <p className="text-[10px] text-gray-500 truncate">{user?.email || 'Please log in'}</p>
            </div>
            <LogOut className="w-4 h-4 text-gray-400 group-hover:text-red-500 transition-colors" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen min-w-0 relative print:h-auto print:block">
        
        {/* Top Navbar */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 border-b border-gray-200 bg-white/80 backdrop-blur-md z-30 sticky top-0 print:hidden">
          
          <div className="flex items-center gap-4 flex-1">
            <button 
              className="lg:hidden text-gray-500 hover:text-gray-900"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Global Search Overlay */}
            {isSearchFocused && (
              <div 
                className="fixed inset-0 bg-transparent z-40"
                onClick={() => {
                  setIsSearchFocused(false);
                  setSearchQuery('');
                }}
              />
            )}

            {/* Global Search */}
            <div className="relative max-w-md w-full ml-2 hidden sm:block z-50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="Search pages..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-3 focus:bg-white transition-all shadow-sm"
                />
              </div>
              
              {isSearchFocused && searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-lg shadow-lg overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    searchResults.map(link => (
                      <button
                        key={link.href}
                        onClick={() => {
                          router.push(link.href);
                          setSearchQuery('');
                          setIsSearchFocused(false);
                        }}
                        className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <link.icon className="w-4 h-4 text-brand-3" />
                        <span className="text-sm font-medium text-gray-900">{link.label}</span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-sm text-gray-500 text-center">No pages found</div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="text-gray-400 hover:text-gray-600 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-brand-3 border-2 border-white"></span>
            </button>
            
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar relative z-10">
          <div className="max-w-7xl mx-auto">
            {!isStoreSetup && pathname !== '/dashboard/store' ? (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Store className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Store Setup Required</h2>
                <p className="text-sm text-gray-500 mb-6 max-w-md">
                  Please configure your store identity and settings before accessing the rest of the dashboard.
                </p>
                <Button 
                  onClick={() => router.push('/dashboard/store')}
                  className="bg-brand-3 text-white hover:bg-brand-4"
                >
                  Configure Store
                </Button>
              </div>
            ) : (
              children
            )}
          </div>
        </div>
      </main>

    </div>
  );
}
