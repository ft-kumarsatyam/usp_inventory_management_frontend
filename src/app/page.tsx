import Login from './login';
import { Suspense } from 'react';

export const metadata = {
  title: 'Inventory Management System Roles',
  description: 'Manage role and raise request for inventory.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Login />
    </Suspense>
  );
}
