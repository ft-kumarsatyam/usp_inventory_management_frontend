'use client';

import { useState, ReactNode, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAppSelector } from '@/store/hooks';
import { UserProfile } from '@/types/profile';
import { Toast } from './atoms';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { user } = useAppSelector((state) => state.profile);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const contentPaddingClass = collapsed ? 'sm:ml-16' : 'sm:ml-64';
  const navItems = user ? getNavItems(user) : [];
  const [hasMounted, setHasMounted] = useState(false);
  const [showToast, setShowToast] = useState<boolean>(false);

  useEffect(() => {
    setHasMounted(true);
    if (user && sessionStorage.getItem('hasWelcomed') !== 'true') {
      setShowToast(true);
      sessionStorage.setItem('hasWelcomed', 'true');
    } else {
      setShowToast(false);
    }
  }, [user]);

  useEffect(() => {
    const stored = localStorage.getItem('sidebarCollapsed');
    if (stored !== null) {
      setCollapsed(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(collapsed));
  }, [collapsed]);

  if (!hasMounted) return null;

  function getNavItems(user: UserProfile) {
    const allNavItems = [
      { path: '/dashboard', label: 'Dashboard', icon: 'DashboardSquare01Icon' },
      { path: '/inventory', label: 'Inventory', icon: 'CheckListIcon' },
      { path: '/requests', label: 'Requests', icon: 'UserQuestion01Icon' },
      { path: '/user-management', label: 'User Management', icon: 'UserCircle02Icon' },
      { path: '/orders-&-returns', label: 'Order & Return', icon: 'UserQuestion01Icon' },
      { path: '/warehouse-management', label: 'Warehouse Management', icon: 'WarehouseIcon' },
      { path: '/raise-request', label: 'Raise Request', icon: 'UserAdd01Icon' },
      { path: '/support', label: 'Support', icon: 'CustomerSupportIcon' },
    ];

    if (!user) return [];

    if (user.user_level === 2) {
      return allNavItems.filter((item) =>
        [
          '/dashboard',
          '/inventory',
          '/requests',
          '/user-management',
          '/warehouse-management',
          '/support',
        ].includes(item.path)
      );
    }

    if (user.user_level === 3) {
      if (user.category_id === 1) {
        return allNavItems.filter((item) =>
          [
            '/dashboard',
            '/inventory',
            '/requests',
            '/user-management',
            '/warehouse-management',
            '/raise-request',
            '/support',
          ].includes(item.path)
        );
      }

      if (user.category_id === 2) {
        return allNavItems.filter((item) =>
          [
            '/dashboard',
            '/inventory',
            '/orders-&-returns',
            '/warehouse-management',
            '/support',
          ].includes(item.path)
        );
      }
    }

    if (user.user_level === 5) {
      return allNavItems.filter((item) =>
        ['/dashboard', '/raise-request', '/support'].includes(item.path)
      );
    }

    return [];
  }

  return (
    <div className="h-screen flex overflow-hidden">
      {user && (
        <Toast
          visible={showToast}
          onClose={() => setShowToast(false)}
          name={user.name}
          message="Welcome back!"
        />
      )}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        navItems={navItems}
      />

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-silver bg-opacity-40 sm:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${contentPaddingClass}`}
      >
        <Navbar setMobileOpen={setMobileOpen} collapsed={collapsed} />
        <main className="flex-1 overflow-y-auto bg-cloud p-5">{children}</main>
      </div>
    </div>
  );
}
