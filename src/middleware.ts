import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;

  if (!token) {
    return NextResponse.redirect(
      new URL(process.env.NEXT_PUBLIC_LOGIN_BASE_URL || '/admin-login', req.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/inventory/:path*',
    '/profile/:path*',
    '/raise-request/:path*',
    '/user-management/:path*',
    '/warehouse-management/:path*',
  ],
};
