
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MODES, TRENDING_DISHES, WORLD_CUISINE_CONFIG } from '../constants';
import { AppMode } from '../types';
import { ChevronRight, ChefHat, Camera, ListChecks, Calendar } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [lastScan, setLastScan] = useState<string | null>(null);

  useEffect(() => {
    const scanTime = localStorage.getItem('kondatetto_last_fridge_scan');
    if (scanTime) {
      const date = new Date(scanTime);
      setLastScan(`${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`);
    }
  }, []);

  const handleModeSelect = (mode: AppMode) => {
    if (mode === AppMode.CHEAT_DAY) {
      navigate('/cheat-day');
    } else if (mode === AppMode.WORLD_CUISINE) {
      navigate('/world-cuisine');
    } else {
      navigate(`/survey/${mode}`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-orange-500/20">
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-2 bg-white/20 w-fit px-3 py-1 rounded-full backdrop-blur-md">
            <Calendar size={14} className="text-orange-100" />
            <span className="text-[10px] font-bold tracking-widest uppercase">朝の更新</span>
          </div>
          <h2 className="text-3xl font-bold mb-3">おはようございます！</h2>
          <p className="text-orange-50 opacity-90 text-sm mb-8 leading-relaxed max-w-[240px]">
            冷蔵庫の写真を撮って、<br/>
            今の在庫から最適な朝食を見つけましょう。
          </p>
          
          <div className="mt-auto space-y-4">
            <button 
              onClick={() => navigate('/fridge-scanner')}
              className="w-full bg-white text-orange-600 px-6 py-4 rounded-2xl font-bold text-sm shadow-xl flex items-center justify-center gap-3 hover:bg-orange-50 transition-all active:scale-95 group"
            >
              <Camera size={22} className="group-hover:rotate-12 transition-transform" />
              冷蔵庫をスキャンする
            </button>
            
            {lastScan && (
              <p className="text-center text-[10px] text-orange-100 font-medium">
                最終スキャン: {lastScan}
              </p>
            )}
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 opacity-10 rotate-12 scale-150">
          <ChefHat size={200} />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-neutral-800">今のトレンド</h2>
          <button className="text-xs font-bold text-orange-500 hover:underline px-3 py-1 rounded-full bg-orange-50">すべて見る</button>
        </div>
        <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar -mx-4 px-4">
          {TRENDING_DISHES.map((dish) => (
            <div key={dish.id} className="min-w-[200px] flex-shrink-0 relative rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer border border-neutral-100">
              <img src={dish.image} alt={dish.name} className="w-full h-52 object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="bg-orange-500 text-white text-[9px] font-black px-2 py-0.5 rounded-md mb-2 inline-block uppercase tracking-widest">
                  {dish.tag}
                </span>
                <p className="text-white font-bold text-sm leading-tight group-hover:text-orange-200 transition-colors">{dish.name}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-neutral-800 mb-5">モードを選ぶ</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              onClick={() => handleModeSelect(mode.id)}
              className={`flex items-center gap-4 p-5 border rounded-3xl transition-all hover:shadow-md hover:scale-[1.01] active:scale-[0.98] text-left ${mode.color}`}
            >
              <div className="p-4 bg-white rounded-2xl shadow-sm group-hover:shadow-md transition-shadow">
                {mode.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-neutral-800 text-base">{mode.title}</h3>
                <p className="text-[11px] text-neutral-500 leading-relaxed mt-1">{mode.description}</p>
              </div>
              <ChevronRight className="text-neutral-300 w-5 h-5" />
            </button>
          ))}
          
          <button
            onClick={() => handleModeSelect(WORLD_CUISINE_CONFIG.id)}
            className={`flex items-center gap-4 p-5 border rounded-3xl transition-all hover:shadow-md hover:scale-[1.01] active:scale-[0.98] text-left sm:col-span-2 ${WORLD_CUISINE_CONFIG.color}`}
          >
            <div className="p-4 bg-white rounded-2xl shadow-sm">
              {WORLD_CUISINE_CONFIG.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-neutral-800 text-base">{WORLD_CUISINE_CONFIG.title}</h3>
              <p className="text-[11px] text-neutral-500 leading-relaxed mt-1">{WORLD_CUISINE_CONFIG.description}</p>
            </div>
            <ChevronRight className="text-neutral-300 w-5 h-5" />
          </button>
        </div>
      </section>

      <section className="bg-neutral-900 rounded-[2rem] p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-neutral-800 rounded-2xl border border-neutral-700 shadow-inner">
            <ListChecks className="text-orange-400" size={28} />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-bold">買い物リスト</h3>
            <p className="text-xs text-neutral-400 mt-1">AIが分析した「足りない食材」を確認</p>
          </div>
        </div>
        <button className="bg-orange-500 hover:bg-orange-600 px-8 py-3 rounded-2xl font-bold text-sm transition-all active:scale-95 shadow-lg shadow-orange-500/20">
          リストを表示
        </button>
      </section>
    </div>
  );
};

export default Home;
