'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCookie } from 'cookies-next';
import { Button, Column, Row } from '@/components';
import Image from 'next/image';

export default function NotFound() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = getCookie('token');

    if (!token) {
      const loginURL = process.env.NEXT_PUBLIC_LOGIN_BASE_URL || '/login';
      router.replace(loginURL);
    } else {
      setIsLoggedIn(true);
      setIsCheckingAuth(false);
    }
  }, [router]);

  if (isCheckingAuth) return null;

  if (!isLoggedIn) return null;

  return (
    <Row className="min-h-14 mt-16 overflow-y-hidden flex-col justify-center items-center text-center">
      <Column>
        <Image src="/not-found.png" alt="Not Found" width={520} height={400} />
        <Row className="text-sm flex items-center justify-center flex-col gap-4">
          <p>
            <span className="text-secondary">Oops! </span>This page isn&apos;t available.
          </p>
          <Button
            className="text-slate bg-white border-3 border-secondary hover:text-white"
            text="Go Home"
            onClick={() => router.push('/')}
          />
        </Row>
      </Column>
    </Row>
  );
}
