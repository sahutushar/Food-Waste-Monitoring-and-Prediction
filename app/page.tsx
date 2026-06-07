import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { UserButton } from '@clerk/nextjs';
import { getRole } from '@/lib/roles';
import {
  BarChart3, Brain, Bell, ShieldCheck, Users, Camera,
  ArrowRight, Check, Zap, TrendingDown, ChefHat,
} from 'lucide-react';
import AnimatedStats from '@/components/landing/AnimatedStats';
import DashboardMockup from '@/components/landing/DashboardMockup';
import Testimonials from '@/components/landing/Testimonials';
import Pricing from '@/components/landing/Pricing';

export default async function Home() {
  const { userId } = await auth();
  const role = userId ? await getRole() : null;
  const dashHref = role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span className="text-2xl">🍽️</span> FoodSense
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground font-medium">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-4">
            {userId ? (
              <>
                <Link href={dashHref} className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
                <UserButton afterSignOutUrl="/" />
              </>
            ) : (
              <>
                <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
                  Log in
                </Link>
                <Link href="/sign-up" className="h-9 px-4 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-40 pb-20 px-6 overflow-hidden">
        {/* Subtle Background Elements */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-1/2 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground border border-border text-xs font-medium mb-8 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            AI-Powered Intelligence · MobileNetV2 + LSTM
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tighter mb-8">
            Predict & Eliminate <br />
            <span className="text-muted-foreground">Food Waste Before It Happens</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Track preparation, analyze consumption, and use deep learning to predict demand. Upload images for instant AI waste detection across 34 categories.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            {userId ? (
              <Link href={dashHref} className="h-12 px-8 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors shadow-lg">
                Open Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            ) : (
              <>
                <Link href="/sign-up" className="h-12 px-8 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors shadow-lg">
                  Start for free
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground font-medium">
            {['No credit card required', 'Free tier available', 'LSTM + MobileNetV2 AI'].map((t) => (
              <span key={t} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" /> {t}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <DashboardMockup />
        </div>
      </section>

      {/* ── Animated Stats ── */}
      <AnimatedStats />

      {/* ── Features ── */}
      <section id="features" className="py-24 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Everything you need</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">One unified platform for complete food waste intelligence.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: BarChart3, title: 'Real-time Analytics', desc: 'Live dashboards with daily trends, most wasted items, waste rate tracking, and CSV export.' },
              { icon: Brain, title: 'LSTM Predictions', desc: 'Deep learning model trained on your data predicts tomorrow\'s demand and waste with confidence scores.' },
              { icon: Bell, title: 'Smart Alerts', desc: 'Instant email alerts via Resend when predicted waste crosses your custom threshold.' },
              { icon: Camera, title: 'Computer Vision', desc: 'Upload food images — MobileNetV2 identifies the dish and predicts waste level with 75% accuracy.' },
              { icon: ShieldCheck, title: 'Role-Based Access', desc: 'Separate dashboards for admins (email/password) and staff (Clerk auth) with full access control.' },
              { icon: Users, title: 'Team Management', desc: 'Admins monitor all users\' logs, system-wide analytics, peak waste days, and per-user breakdown.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card text-card-foreground border border-border/50 rounded-2xl p-8 hover:border-border transition-colors group">
                <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-xl mb-3 tracking-tight">{title}</h3>
                <p className="text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-24 px-6 bg-secondary/30 border-y border-border/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">From data to action</h2>
            <p className="text-muted-foreground text-lg">Simple workflow, powerful results</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              { step: '01', icon: ChefHat, title: 'Log food data', desc: 'Staff enter daily prepared, sold, and waste quantities per food item. Edit or delete anytime.' },
              { step: '02', icon: BarChart3, title: 'Analyze patterns', desc: 'Dashboard auto-generates charts, weekly summaries, most wasted items, and waste rate trends.' },
              { step: '03', icon: Brain, title: 'Run AI prediction', desc: 'LSTM model processes historical data and predicts next-day demand, waste %, and gives recommendations.' },
              { step: '04', icon: Bell, title: 'Get alerts & act', desc: 'Email alerts fire automatically. Admin sees system-wide view. Staff reduce prep quantities.' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="flex gap-6 p-6 bg-card border border-border/50 rounded-2xl hover:border-border transition-colors">
                <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-secondary flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold text-muted-foreground tracking-widest">{step}</span>
                    <h3 className="font-semibold text-lg">{title}</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <Testimonials />

      {/* ── Pricing ── */}
      <Pricing />


      {/* ── CTA Banner ── */}
      <section className="py-24 px-6 border-t border-border/50 bg-secondary/30">
        <div className="max-w-3xl mx-auto text-center">
          <Zap className="w-12 h-12 text-primary mx-auto mb-6" />
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">Ready to reduce food waste?</h2>
          <p className="text-muted-foreground mb-10 text-lg max-w-xl mx-auto">
            Join modern kitchens saving thousands monthly with AI-powered predictions.
          </p>
          {userId ? (
            <Link href={dashHref} className="inline-flex h-12 items-center gap-2 px-8 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors shadow-lg">
              Open Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link href="/sign-up" className="inline-flex h-12 items-center gap-2 px-8 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors shadow-lg">
              Get started free <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-1">
              <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight mb-4">
                <span className="text-2xl">🍽️</span> FoodSense
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed">
                AI-powered food waste monitoring and prediction platform for restaurants and canteens.
              </p>
            </div>
            {[
              { title: 'Product', links: [{ l: 'Features', h: '#features' }, { l: 'Pricing', h: '#pricing' }, { l: 'How it works', h: '#how-it-works' }, { l: 'CV Model', h: '#' }] },
              { title: 'Portals', links: [{ l: 'User Sign In', h: '/sign-in' }, { l: 'User Sign Up', h: '/sign-up' }, { l: 'Admin Register', h: '/admin-invite' }] },
              { title: 'Technology', links: [{ l: 'Next.js', h: '#' }, { l: 'Python FastAPI', h: '#' }, { l: 'LSTM Model', h: '#' }, { l: 'MobileNetV2', h: '#' }] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-semibold mb-4 text-sm">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.l}>
                      <Link href={link.h} className="text-muted-foreground text-sm hover:text-foreground transition-colors">
                        {link.l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/50 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">© 2024 FoodSense AI · All rights reserved</p>
            <p className="text-muted-foreground text-sm">Enterprise Grade Infrastructure</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
