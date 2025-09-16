'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { fetchProfile } from '@/store/slices/profileSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Loader } from '@/components';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.profile);

  useEffect(() => {
    const url = new URL(window.location.href);
    const accessToken = searchParams.get('access_token');

    if (accessToken) {
      localStorage.setItem('token', accessToken);
      document.cookie = `token=${accessToken}; path=/`;
      url.searchParams.delete('access_token');
      window.history.replaceState({}, document.title, url.toString());
      dispatch(fetchProfile());
    } else {
      const tokenFromCookie = document.cookie.includes('token=');
      if (!tokenFromCookie) {
        router.replace(process.env.NEXT_PUBLIC_LOGIN_BASE_URL || '/login');
      } else {
        dispatch(fetchProfile());
      }
    }
  }, [dispatch, searchParams, router]);

  useEffect(() => {
    if (!user) return;

    if (user.user_level) {
      router.push('/dashboard');
    }
  }, [router, user]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      {loading ? <Loader size="lg" /> : error ? <h1>Error: {error}</h1> : null}
    </div>
  );
}
