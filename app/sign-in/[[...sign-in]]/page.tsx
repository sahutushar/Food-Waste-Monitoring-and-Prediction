'use client';

import { SignIn } from '@clerk/nextjs';
import { Suspense } from 'react';

function SignInContent() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 bg-secondary/50 border-r border-border flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute top-0 left-0 w-full h-full bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
        
        <a href="/" className="relative flex items-center gap-2 font-bold text-xl tracking-tight text-foreground z-10">
          <span className="text-2xl">🍽️</span> FoodSense
        </a>
        
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-4 tracking-tight">Predict demand.<br/>Eliminate waste.</h2>
          <p className="text-muted-foreground text-lg max-w-md">
            Join forward-thinking kitchens using AI to accurately forecast food preparation, saving thousands of dollars monthly.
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
            <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back</h1>
            <p className="text-muted-foreground">Sign in to your account to continue</p>
          </div>

          <SignIn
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
            <a
              href="/admin-auth/login"
              className="text-primary hover:underline font-medium"
            >
              Sign in as Admin
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInContent />
    </Suspense>
  );
}