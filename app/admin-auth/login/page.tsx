'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Shield, ShieldCheck, ArrowRight } from 'lucide-react';

export default function AdminLogin() {
  const [step, setStep] = useState<'secret' | 'credentials'>('secret');
  const [secretCode, setSecretCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSecretVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/verify-secret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secretCode }),
    });

    if (res.ok) {
      setStep('credentials');
    } else {
      const data = await res.json();
      setError(data.error || 'Invalid secret code');
    }
    setLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, secretCode }),
    });

    if (res.ok) {
      router.push('/admin');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-border shadow-lg">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            {step === 'secret' ? (
              <Shield className="w-6 h-6 text-primary" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-green-500" />
            )}
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            {step === 'secret' ? 'Admin Access' : 'Admin Login'}
          </CardTitle>
          <CardDescription className="text-muted-foreground mt-2">
            {step === 'secret'
              ? 'Enter the admin secret code to proceed'
              : 'Secret verified ✓ — Enter your admin credentials'}
          </CardDescription>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className={`w-2 h-2 rounded-full ${step === 'secret' ? 'bg-primary' : 'bg-green-500'}`} />
            <div className={`w-8 h-px ${step === 'credentials' ? 'bg-green-500' : 'bg-border'}`} />
            <div className={`w-2 h-2 rounded-full ${step === 'credentials' ? 'bg-primary' : 'bg-border'}`} />
          </div>
        </CardHeader>

        <CardContent>
          {step === 'secret' ? (
            <form onSubmit={handleSecretVerify} className="space-y-4">
              <Input
                type="password"
                placeholder="Admin Secret Code"
                value={secretCode}
                onChange={e => setSecretCode(e.target.value)}
                required
                className="h-12"
                autoFocus
              />
              {error && (
                <p className="text-destructive text-sm font-medium bg-destructive/10 p-3 rounded border border-destructive/20">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={loading} className="w-full h-12 font-semibold">
                {loading ? 'Verifying...' : (
                  <span className="flex items-center gap-2">
                    Verify Code <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="email"
                placeholder="Admin Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="h-12"
                autoFocus
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="h-12"
              />
              {error && (
                <p className="text-destructive text-sm font-medium bg-destructive/10 p-3 rounded border border-destructive/20">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={loading} className="w-full h-12 font-semibold">
                {loading ? 'Signing in...' : 'Sign In to Admin Dashboard'}
              </Button>
              <button
                type="button"
                onClick={() => { setStep('secret'); setError(''); }}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors text-center"
              >
                ← Change secret code
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-muted-foreground text-sm">
            No admin account?{' '}
            <Link href="/admin-auth/register" className="text-primary hover:underline font-medium">
              Register as Admin
            </Link>
          </p>
          <p className="mt-2 text-center text-muted-foreground text-sm">
            Regular user?{' '}
            <Link href="/sign-in" className="text-primary hover:underline font-medium">
              Sign in here
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
