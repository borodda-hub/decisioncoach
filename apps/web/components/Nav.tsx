'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BookOpen, Compass, Menu, Network, Sparkles, Target, TrendingUp, Users, X } from 'lucide-react';
import { SignInButton, UserButton, useAuth } from '@clerk/nextjs';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  match: (pathname: string) => boolean;
}

const items: NavItem[] = [
  {
    label: 'Practice',
    href: '/practice',
    icon: <Target size={16} />,
    match: (p) => p.startsWith('/practice'),
  },
  {
    label: 'Get Coached',
    href: '/coach',
    icon: <Sparkles size={16} />,
    match: (p) => p.startsWith('/coach'),
  },
  {
    label: 'Studio',
    href: '/studio',
    icon: <Network size={16} />,
    match: (p) => p.startsWith('/studio'),
  },
  {
    label: 'Cohort',
    href: '/cohort',
    icon: <Users size={16} />,
    match: (p) => p.startsWith('/cohort'),
  },
  {
    label: 'Progress',
    href: '/dashboard',
    icon: <TrendingUp size={16} />,
    match: (p) => p.startsWith('/dashboard'),
  },
  {
    label: 'About DQ',
    href: '/about',
    icon: <BookOpen size={16} />,
    match: (p) => p.startsWith('/about'),
  },
];

export function Nav() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const { isSignedIn } = useAuth();

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: 'rgba(11,26,46,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg,#FF6B4A,#F59E0B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Compass size={18} color="white" />
          </div>
          <span
            style={{
              color: 'white',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            DecisionCoach<span style={{ color: '#FF6B4A' }}>.io</span>
          </span>
        </Link>

        <div className="dk" style={{ gap: 4, alignItems: 'center' }}>
          {items.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  background: active ? 'rgba(255,107,74,0.15)' : 'transparent',
                  color: active ? '#FF6B4A' : 'rgba(255,255,255,0.7)',
                  fontSize: 14,
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {item.icon} {item.label}
              </Link>
            );
          })}
          <div style={{ marginLeft: 8 }}>
            {isSignedIn ? (
              <UserButton afterSignOutUrl="/" />
            ) : (
              <SignInButton mode="modal">
                <button
                  style={{
                    padding: '8px 18px',
                    borderRadius: 8,
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: 'transparent',
                    color: 'rgba(255,255,255,0.85)',
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Sign in
                </button>
              </SignInButton>
            )}
          </div>
        </div>

        <button
          className="mb"
          onClick={() => setOpen(!open)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: 8,
          }}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div style={{ background: '#0B1A2E', padding: '8px 24px 16px' }}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{
                display: 'block',
                padding: '12px 0',
                color: 'rgba(255,255,255,0.8)',
                textDecoration: 'none',
                fontSize: 16,
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
