import Link from 'next/link';
import { Check } from 'lucide-react';

export default function Pricing() {
  const plans = [
    {
      name: 'Free',
      price: '₹0',
      period: 'forever',
      desc: 'Perfect for small kitchens getting started',
      color: 'border-white/10',
      badge: null,
      features: [
        'Up to 50 food logs/month',
        'Basic analytics dashboard',
        '5 AI predictions/month',
        'Email alerts',
        '1 user account',
      ],
      cta: 'Get started free',
      href: '/sign-up',
      ctaStyle: 'bg-white/5 hover:bg-white/10 border border-white/10 text-white',
    },
    {
      name: 'Pro',
      price: '₹999',
      period: 'per month',
      desc: 'For growing restaurants and canteens',
      color: 'border-violet-500/50',
      badge: 'Most Popular',
      features: [
        'Unlimited food logs',
        'Advanced analytics + export',
        'Unlimited AI predictions',
        'Computer vision (unlimited scans)',
        'AI chatbot assistant',
        'Up to 10 user accounts',
        'Priority email support',
      ],
      cta: 'Start Pro trial',
      href: '/sign-up',
      ctaStyle: 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30',
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: 'contact us',
      desc: 'For chains and large food operations',
      color: 'border-white/10',
      badge: null,
      features: [
        'Everything in Pro',
        'Unlimited users & branches',
        'Custom ML model training',
        'API access',
        'Dedicated account manager',
        'SLA guarantee',
        'On-premise deployment',
      ],
      cta: 'Contact sales',
      href: 'mailto:sales@foodsense.ai',
      ctaStyle: 'bg-white/5 hover:bg-white/10 border border-white/10 text-white',
    },
  ];

  return (
    <section id="pricing" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-violet-400 text-sm font-medium mb-3">PRICING</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
          <p className="text-gray-400 max-w-xl mx-auto">Start free, upgrade when you need more power</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-start">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-[#13131a] border ${plan.color} rounded-2xl p-6 ${plan.badge ? 'ring-1 ring-violet-500/30' : ''}`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-violet-600 text-white text-xs font-semibold rounded-full">
                  {plan.badge}
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                <p className="text-gray-500 text-sm mb-4">{plan.desc}</p>
                <div className="flex items-end gap-1">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-gray-500 text-sm mb-1">/{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`flex items-center justify-center w-full py-2.5 rounded-xl font-semibold text-sm transition-colors ${plan.ctaStyle}`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
