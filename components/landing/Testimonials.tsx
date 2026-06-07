export default function Testimonials() {
  const testimonials = [
    {
      quote: "Reduced our kitchen waste by 35% in the first month. The AI predictions are surprisingly accurate for our menu.",
      name: "Priya Sharma",
      role: "Head Chef, The Grand Kitchen",
      avatar: "PS",
      color: "bg-violet-600/30 text-violet-300",
    },
    {
      quote: "The computer vision feature saves us 2 hours daily. Just snap a photo and it tells us exactly what's being wasted.",
      name: "Rahul Mehta",
      role: "Operations Manager, FoodCourt Plus",
      avatar: "RM",
      color: "bg-blue-600/30 text-blue-300",
    },
    {
      quote: "Admin dashboard gives me a bird's eye view of all 5 branches. We saved ₹1.8L last month alone.",
      name: "Anita Desai",
      role: "Restaurant Chain Owner",
      avatar: "AD",
      color: "bg-green-600/30 text-green-300",
    },
  ];

  return (
    <section className="py-24 px-6 bg-white/[0.02]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-violet-400 text-sm font-medium mb-3">TESTIMONIALS</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by food businesses</h2>
          <p className="text-gray-400 max-w-xl mx-auto">Real results from restaurants and canteens using FoodSense AI</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-[#13131a] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-colors">
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-sm">★</span>
                ))}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${t.color}`}>
                  {t.avatar}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{t.name}</p>
                  <p className="text-gray-500 text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
