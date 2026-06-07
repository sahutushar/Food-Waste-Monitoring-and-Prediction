'use client';

import { useEffect, useRef, useState } from 'react';

function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const steps = 60;
        const increment = target / steps;
        let current = 0;
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) { setCount(target); clearInterval(timer); }
          else setCount(Math.floor(current));
        }, 2000 / steps);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function AnimatedStats() {
  const stats = [
    { target: 40, suffix: '%',   label: 'Waste Reduction',  color: 'from-violet-400 to-purple-400' },
    { target: 34, suffix: '+',   label: 'Food Classes',      color: 'from-blue-400 to-cyan-400' },
    { target: 75, suffix: '%',   label: 'CV Accuracy',       color: 'from-green-400 to-emerald-400' },
    { target: 99, suffix: '.9%', label: 'Uptime',            color: 'from-orange-400 to-yellow-400' },
  ];

  return (
    <section className="py-16 px-6 border-y border-white/5 bg-white/[0.01]">
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {stats.map((s) => (
          <div key={s.label}>
            <p className={`text-4xl md:text-5xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
              <Counter target={s.target} suffix={s.suffix} />
            </p>
            <p className="text-gray-500 text-sm mt-2">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
