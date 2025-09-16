import './globals.css';
import type { Metadata } from 'next';
import { ReduxProvider } from '../components/ReduxProvider';

export const metadata: Metadata = {
  title: 'Inventory Management System',
  description: 'Manage and view all inventory.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
