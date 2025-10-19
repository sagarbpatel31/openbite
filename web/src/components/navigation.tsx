'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function Navigation() {
  const { user, isLoading } = useUser();

  return (
    <nav className="nav-glass sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-primary">
          OpenBite
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <Link href="/upload" className="hover:text-primary">
            Upload
          </Link>
          <Link href="/dashboard" className="hover:text-primary">
            Dashboard
          </Link>
          <Link href="/browse" className="hover:text-primary">
            Browse
          </Link>

          {!isLoading && (
            <>
              {user ? (
                <>
                  <Link href="/history" className="hover:text-primary">
                    History
                  </Link>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                      Welcome, {user.name || user.email}
                    </span>
                    <Button asChild variant="outline" size="sm">
                      <a href="/api/auth/logout">Logout</a>
                    </Button>
                  </div>
                </>
              ) : (
                <Button asChild size="sm">
                  <a href="/api/auth/login">Login</a>
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}