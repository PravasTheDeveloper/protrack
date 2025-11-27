'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Montserrat } from "next/font/google";
import "./globals.css";
import { FirestoreProvider } from "@/components/providers/FirestoreProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import Sidebar from "@/components/layout/Sidebar";
import MobileHeader from '@/components/layout/Navbar';
import OnboardingModal from '@/components/features/OnboardingModal';
import { X } from 'lucide-react';
import Button from '@/components/ui/Button';

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  return (
    <html lang="en">
      <body
        className={`${montserrat.variable} antialiased bg-[#020817] text-[#f8fafc] font-sans selection:bg-[#28C76A] selection:text-[#020817]`}
      >
        <FirestoreProvider>
          <ToastProvider>
            <div className="flex min-h-screen bg-[#020817]">
              {/* Sidebar (Desktop) */}
              {!isAuthPage && (
                <div className="hidden lg:block fixed inset-y-0 left-0 z-50">
                  <Sidebar className="w-64" />
                </div>
              )}

              {/* Mobile Menu Overlay */}
              {mobileMenuOpen && !isAuthPage && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setMobileMenuOpen(false)} />

                  <div className="relative flex w-[85%] max-w-[300px] flex-col bg-[#020817] shadow-2xl ring-1 ring-white/10 animate-in slide-in-from-left duration-300">
                    <div className="absolute top-4 right-4 z-50">
                      <Button variant="ghost" className="h-9 w-9 p-0" onClick={() => setMobileMenuOpen(false)}>
                        <X className="h-5 w-5 text-slate-400" />
                      </Button>
                    </div>
                    <Sidebar onNavigate={() => setMobileMenuOpen(false)} className="border-none w-full" />
                  </div>
                </div>
              )}

              {/* Main Content */}
              <div className={`flex-1 ${!isAuthPage ? 'lg:pl-64' : ''} flex flex-col min-h-screen`}>
                {!isAuthPage && <MobileHeader onMenuClick={() => setMobileMenuOpen(true)} />}

                <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
                  {children}
                </main>
              </div>
              <OnboardingModal />
            </div>
          </ToastProvider>
        </FirestoreProvider>
      </body>
    </html>
  );
}
