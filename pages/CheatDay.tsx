
import React from 'react';
import { ArrowLeft, ExternalLink, Star, Timer, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CheatDay: React.FC = () => {
  const navigate = useNavigate();

  const mockShops = [
    { name: 'プレミアム バーガーハウス', rating: 4.8, time: '20-30分', category: 'ハンバーガー', image: 'https://picsum.photos/seed/burger/400/300' },
    { name: '特製 濃厚つけ麺 極', rating: 4.6, time: '30-45分', category: 'ラーメン', image: 'https://picsum.photos/seed/ramen/400/300' },
    { name: 'ピッツァ・デリ・ミラノ', rating: 4.5, time: '15-25分', category: 'イタリアン', image: 'https://picsum.photos/seed/pizza/400/300' },
    { name: '本格派インドカレー・ムンバイ', rating: 4.7, time: '25-40分', category: 'カレー', image: 'https://picsum.photos/seed/curry/400/300' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 bg-white border border-neutral-200 rounded-xl">
          <ArrowLeft size={20} className="text-neutral-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">チートデイ！</h1>
          <p className="text-sm text-neutral-500 flex items-center gap-1">
            <MapPin size={14} /> 現在地周辺のおすすめデリバリー
          </p>
        </div>
      </header>

      <div className="bg-purple-600 rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-xl font-bold mb-2">今日は頑張ったご褒美！</h2>
          <p className="text-purple-100 text-sm mb-4">お料理はお休みして、美味しいものを頼んじゃいましょう。</p>
          <button className="bg-white text-purple-600 px-6 py-2 rounded-xl font-bold text-sm shadow-xl flex items-center gap-2">
            Uber Eats を開く <ExternalLink size={16} />
          </button>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-20">
          <Star size={120} strokeWidth={1} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockShops.map((shop, i) => (
          <div key={i} className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm group">
            <div className="relative h-40 overflow-hidden">
              <img src={shop.image} alt={shop.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                <Star size={12} className="text-yellow-500 fill-yellow-500" /> {shop.rating}
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-neutral-800">{shop.name}</h3>
              </div>
              <p className="text-xs text-neutral-400 mb-3">{shop.category}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-500 flex items-center gap-1">
                  <Timer size={14} /> {shop.time}
                </span>
                <button className="text-xs font-bold text-purple-600 hover:underline">注文する</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CheatDay;
