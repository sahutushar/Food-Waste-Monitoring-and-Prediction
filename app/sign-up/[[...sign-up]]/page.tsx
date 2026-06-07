'use client';

import { SignUp } from '@clerk/nextjs';
import Link from 'next/link';
import { Suspense } from 'react';

function SignUpContent() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 bg-secondary/50 border-r border-border flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute top-0 left-0 w-full h-full bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
        
        <Link href="/" className="relative flex items-center gap-2 font-bold text-xl tracking-tight text-foreground z-10">
          <span className="text-2xl">🍽️</span> FoodSense
        </Link>
        
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-4 tracking-tight">Stop guessing.<br/>Start knowing.</h2>
          <p className="text-muted-foreground text-lg max-w-md">
            Create an account to track your food logs, identify waste patterns, and get AI-powered insights instantly.
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground border border-border text-xs font-medium mb-4 shadow-sm">
              👤 User Portal
            </span>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Create an account</h1>
            <p className="text-muted-foreground">Get started with FoodSense today</p>
          </div>

          <SignUp
            forceRedirectUrl="/dashboard"
            appearance={{
              elements: {
                card: 'border border-border/50 shadow-none bg-card',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                socialButtonsBlockButton: 'border-border hover:bg-secondary transition-colors',
                socialButtonsBlockButtonText: 'text-foreground font-medium',
                formButtonPrimary: 'bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-black',
                footerActionLink: 'text-primary hover:text-primary/90',
              }
            }}
          />

          <p className="mt-8 text-center text-muted-foreground text-sm">
            Admin access?{' '}
            <a href="/admin-auth/register" className="text-primary hover:underline font-medium">
              Register as Admin
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense>
      <SignUpContent />
    </Suspense>
  );
}
