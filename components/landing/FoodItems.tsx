export default function FoodItems() {
  const items = [
    { name: 'Pizza',         emoji: '🍕' },
    { name: 'Burger',        emoji: '🍔' },
    { name: 'Fried Rice',    emoji: '🍚' },
    { name: 'Samosa',        emoji: '🥟' },
    { name: 'Idli',          emoji: '🫓' },
    { name: 'Masala Dosa',   emoji: '🫔' },
    { name: 'Chicken Curry', emoji: '🍛' },
    { name: 'Dal Makhani',   emoji: '🫕' },
    { name: 'Momos',         emoji: '🥟' },
    { name: 'Jalebi',        emoji: '🍩' },
    { name: 'Chai',          emoji: '☕' },
    { name: 'Cheesecake',    emoji: '🍰' },
    { name: 'Ice Cream',     emoji: '🍦' },
    { name: 'Sushi',         emoji: '🍱' },
    { name: 'Hot Dog',       emoji: '🌭' },
    { name: 'Sandwich',      emoji: '🥪' },
    { name: 'Fries',         emoji: '🍟' },
    { name: 'Taco',          emoji: '🌮' },
    { name: 'Omelette',      emoji: '🍳' },
    { name: 'Pakode',        emoji: '🧆' },
    { name: 'Pav Bhaji',     emoji: '🍲' },
    { name: 'Chole Bhature', emoji: '🫓' },
    { name: 'Kadai Paneer',  emoji: '🍛' },
    { name: 'Butter Naan',   emoji: '🫓' },
    { name: 'Chapati',       emoji: '🫓' },
    { name: 'Dhokla',        emoji: '🟡' },
    { name: 'Kulfi',         emoji: '🍦' },
    { name: 'Paani Puri',    emoji: '🫙' },
    { name: 'Apple Pie',     emoji: '🥧' },
    { name: 'Donut',         emoji: '🍩' },
    { name: 'Baked Potato',  emoji: '🥔' },
    { name: 'Crispy Chicken',emoji: '🍗' },
    { name: 'Kaathi Rolls',  emoji: '🌯' },
    { name: 'Taquito',       emoji: '🌮' },
  ];

  return (
    <section className="py-24 px-6 bg-white/[0.01]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-cyan-400 text-sm font-medium mb-3">COMPUTER VISION</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">34 food classes supported</h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Our MobileNetV2 model recognizes 34 food types with <span className="text-white font-medium">75.26% accuracy</span> and <span className="text-white font-medium">95% Top-5 accuracy</span>
          </p>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
          {items.map((item) => (
            <div
              key={item.name}
              className="group flex flex-col items-center gap-1.5 p-2 bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-white/15 rounded-xl transition-all cursor-default"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">{item.emoji}</span>
              <span className="text-[10px] text-gray-500 text-center leading-tight">{item.name}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            Model trained on 23,873 images
          </span>
        </div>
      </div>
    </section>
  );
}
