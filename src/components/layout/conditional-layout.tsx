"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  
  // Add '/admin' to the list
  const noNavbarRoutes = [
    '/dashboard',
    '/items-feed',
    '/items-list',
    '/profile',
    '/login',
    '/signup',
    '/auth',
    '/admin' // 👈 add this
  ];

  const shouldHideNavbar = noNavbarRoutes.some(route => pathname.startsWith(route));

  if (shouldHideNavbar) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  );
}