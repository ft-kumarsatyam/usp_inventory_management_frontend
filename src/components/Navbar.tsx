'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { NotificationModal, SearchBar } from './molecules';
import { usePathname, useRouter } from 'next/navigation';
import { deleteCookie } from 'cookies-next';
import { Row, Button, Typography, Column, Divider, Icon } from './atoms';
import { useAppSelector } from '@/store/hooks';

interface NavbarProps {
  setMobileOpen: (value: boolean | ((prev: boolean) => boolean)) => void;
  collapsed: boolean;
}

export default function Navbar({ setMobileOpen, collapsed }: NavbarProps) {
  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [previousPath, setPreviousPath] = useState<string>('');
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAppSelector((state) => state.profile);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const title = (() => {
    if (pathname === '/' || pathname === '') return 'Home';

    const segments = pathname.split('/').filter(Boolean);
    const lastSegment = decodeURIComponent(segments[segments.length - 1]);

    return lastSegment
      .split(/[\s-]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  })();

  const handleImageClick = () => {
    setPreviousPath(pathname);
    setShowDropdown((prev) => !prev);
  };

  const performLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    deleteCookie('token');
    router.push(process.env.NEXT_PUBLIC_LOGIN_BASE_URL || '');
  };

  const handleCancel = () => {
    setShowModal(false);
    router.push(previousPath || '/');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex items-center justify-between h-15 px-4 bg-white border-b border-fog">
      <Row className="gap-4 md:ms-2">
        <Button
          className="sm:hidden p-1.5 mr-2 border border-silver"
          variant="ghost"
          onClick={() => setMobileOpen((prev) => !prev)}
          icon="Menu01Icon"
          iconClassName="m-0"
          ariaLabel={`${collapsed && 'hambugger-menu'}`}
        />
        <Typography
          className="hidden md:block mt-1 border-b-4 border-secondary px-0.5 py-4.5 text-nowrap"
          variant="sm"
        >
          {title}
        </Typography>
        <Link
          href={'/'}
          className="hidden md:block text-sm text-stone hover:text-secondary text-nowrap"
        >
          Documentation
        </Link>
        <Link
          href={'/'}
          className="hidden md:block text-sm text-stone hover:text-secondary text-nowrap"
        >
          Terms & Conditions
        </Link>
        <Button className="hidden md:block py-1.5 text-nowrap" text="Contact Us" />
      </Row>
      <Row className="gap-2">
        <SearchBar className="m-0" />
        <Button
          className="md:ml-3 p-1.5 border border-cloud"
          variant="ghost"
          icon="Settings02Icon"
          iconSize={20}
          iconClassName="m-0"
          ariaLabel="notification"
        />
        <Button
          className="md:mr-3 p-1.5 border border-cloud"
          variant="ghost"
          icon="Notification03Icon"
          iconClassName="m-0"
          ariaLabel="notification"
        />

        <div className="relative" ref={dropdownRef}>
          <Image
            src="/hero.png"
            width={34}
            height={34}
            alt="hero-icon"
            className="transition-transform hover:scale-110 cursor-pointer"
            onClick={handleImageClick}
          />

          {showDropdown && (
            <Column className="absolute right-0 mt-4 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-4">
              <Row className="justify-start gap-3">
                <Image src="/hero.png" width={46} height={46} alt="profile" />
                <Column>
                  <Typography variant="base">
                    {user?.name ? user.name.charAt(0).toUpperCase() + user.name.slice(1) : '-'}
                  </Typography>
                  <Typography variant="xs" color="text-stone">
                    {user?.email}
                  </Typography>
                </Column>
              </Row>
              <Divider className="my-3" />
              <Link href="/profile">
                <Row
                  className="justify-start gap-2 py-2.5 hover:bg-cloud rounded-md"
                  onClick={() => {
                    setShowDropdown(false);
                    router.push('/profile');
                  }}
                >
                  <Icon name="User03Icon" className="text-stone ml-2" />
                  <Typography variant="sm" color="text-stone">
                    My Profile
                  </Typography>
                </Row>
              </Link>
              <Row
                className="justify-start gap-2 py-2.5 cursor-pointer hover:bg-cloud rounded-md"
                onClick={() => {
                  setShowDropdown(false);
                  setShowModal(true);
                }}
              >
                <Icon name="Logout03Icon" className="text-alert ml-2" />
                <Typography variant="sm" color="text-alert">
                  Logout
                </Typography>
              </Row>
            </Column>
          )}
        </div>

        <NotificationModal
          show={showModal}
          type="logout"
          onConfirm={performLogout}
          onCancel={handleCancel}
          onClose={() => setShowModal(false)}
        />
      </Row>
    </header>
  );
}
