
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe } from 'lucide-react';

const WorldCuisine: React.FC = () => {
  const navigate = useNavigate();

  const countries = [
    { name: 'イタリア', flag: '🇮🇹', description: 'パスタやピザだけじゃない、地中海の恵み。', color: 'bg-green-50' },
    { name: 'タイ', flag: '🇹🇭', description: '辛・甘・酸の絶妙なバランスを楽しむ。', color: 'bg-red-50' },
    { name: 'メキシコ', flag: '🇲🇽', description: 'スパイシーでカラフルな伝統料理。', color: 'bg-yellow-50' },
    { name: 'フランス', flag: '🇫🇷', description: 'ソースの魔法と素材の味を大切にする。', color: 'bg-blue-50' },
    { name: '韓国', flag: '🇰🇷', description: '発酵食品と薬食同源のヘルシーな食文化。', color: 'bg-red-50' },
    { name: 'ベトナム', flag: '🇻🇳', description: '野菜たっぷりでヘルシー、優しい味わい。', color: 'bg-green-50' },
  ];

  const handleCountrySelect = (countryName: string) => {
    const query = new URLSearchParams({
      people: '2',
      style: `${countryName}料理`,
      time: '長く美味しく'
    }).toString();
    navigate(`/results/WORLD_CUISINE?${query}&country=${countryName}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 bg-white border border-neutral-200 rounded-xl">
          <ArrowLeft size={20} className="text-neutral-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">世界のごはん</h1>
          <p className="text-sm text-neutral-500">食卓で世界旅行を楽しみましょう</p>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {countries.map((country, i) => (
          <button
            key={i}
            onClick={() => handleCountrySelect(country.name)}
            className={`flex items-start gap-4 p-5 border border-neutral-100 rounded-3xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm ${country.color}`}
          >
            <div className="text-4xl">{country.flag}</div>
            <div>
              <h3 className="font-bold text-neutral-800 text-lg">{country.name}料理</h3>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{country.description}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="p-8 border-2 border-dashed border-neutral-200 rounded-3xl text-center space-y-3">
        <Globe className="mx-auto text-neutral-300" size={32} />
        <p className="text-neutral-400 font-medium">その他の国もリクエストできます</p>
        <button className="text-orange-500 font-bold hover:underline">カスタム提案を受ける</button>
      </div>
    </div>
  );
};

export default WorldCuisine;
