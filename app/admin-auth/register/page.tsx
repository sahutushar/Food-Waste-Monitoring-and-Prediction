'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ShieldAlert, ShieldCheck, ArrowRight } from 'lucide-react';

export default function AdminRegister() {
  const [step, setStep] = useState<'secret' | 'register'>('secret');
  const [secretCode, setSecretCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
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
      setStep('register');
    } else {
      const data = await res.json();
      setError(data.error || 'Invalid secret code');
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, secretCode }),
    });

    if (res.ok) {
      // Registration done — now sign up via Clerk so they can log in
      router.push(`/sign-up?redirect_url=/admin-callback`);
    } else {
      const data = await res.json();
      setError(data.error || 'Registration failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-border shadow-lg">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            {step === 'secret' ? (
              <ShieldAlert className="w-6 h-6 text-primary" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-green-500" />
            )}
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            {step === 'secret' ? 'Admin Registration' : 'Create Admin Account'}
          </CardTitle>
          <CardDescription className="text-muted-foreground mt-2">
            {step === 'secret'
              ? 'Enter the admin secret code to get access'
              : 'Secret verified ✓ — Set up your admin credentials'}
          </CardDescription>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className={`w-2 h-2 rounded-full ${step === 'secret' ? 'bg-primary' : 'bg-green-500'}`} />
            <div className={`w-8 h-px ${step === 'register' ? 'bg-green-500' : 'bg-border'}`} />
            <div className={`w-2 h-2 rounded-full ${step === 'register' ? 'bg-primary' : 'bg-border'}`} />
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
            <form onSubmit={handleRegister} className="space-y-4">
              <Input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="h-12"
                autoFocus
              />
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
              <Input
                type="password"
                placeholder="Confirm Password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
                className="h-12"
              />
              {error && (
                <p className="text-destructive text-sm font-medium bg-destructive/10 p-3 rounded border border-destructive/20">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={loading} className="w-full h-12 font-semibold">
                {loading ? 'Creating account...' : 'Create Admin Account'}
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
            Already have an admin account?{' '}
            <Link href="/admin-auth/login" className="text-primary hover:underline font-medium">
              Sign In
            </Link>
          </p>
          <p className="mt-2 text-center text-muted-foreground text-sm">
            Regular user?{' '}
            <Link href="/sign-up" className="text-primary hover:underline font-medium">
              Sign up here
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
