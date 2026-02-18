
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppMode } from '../types';
import { ArrowLeft, Send } from 'lucide-react';
import { MODES } from '../constants';

const Survey: React.FC = () => {
  const { mode } = useParams<{ mode: string }>();
  const navigate = useNavigate();
  const currentMode = MODES.find(m => m.id === mode);

  const [peopleCount, setPeopleCount] = useState('2');
  const [flavorStyle, setFlavorStyle] = useState('さっぱり系');
  const [timeConstraint, setTimeConstraint] = useState('短く簡単に');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams({
      people: peopleCount,
      style: flavorStyle,
      time: timeConstraint
    }).toString();
    navigate(`/results/${mode}?${query}`);
  };

  if (!currentMode) return null;

  return (
    <div className="max-w-md mx-auto animate-in slide-in-from-bottom duration-500">
      <button 
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-2 text-neutral-500 hover:text-neutral-800"
      >
        <ArrowLeft size={20} />
        <span>戻る</span>
      </button>

      <div className={`p-6 rounded-3xl border mb-8 ${currentMode.color}`}>
        <div className="flex items-center gap-3 mb-2">
          {currentMode.icon}
          <h1 className="text-2xl font-bold text-neutral-800">{currentMode.title}</h1>
        </div>
        <p className="text-sm text-neutral-600">{currentMode.description}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <label className="block text-sm font-bold text-neutral-700 mb-3">
            何人分の料理を作りますか？
          </label>
          <div className="grid grid-cols-4 gap-2">
            {['1', '2', '3', '4+'].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPeopleCount(num)}
                className={`py-3 rounded-xl border-2 transition-all font-bold ${
                  peopleCount === num 
                  ? 'border-orange-500 bg-orange-50 text-orange-600' 
                  : 'border-neutral-100 bg-white text-neutral-400'
                }`}
              >
                {num}人
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-neutral-700 mb-3">
            今日はどんな気分の味付けですか？
          </label>
          <div className="flex flex-wrap gap-2">
            {['さっぱり系', 'ガッツリ・濃厚系', 'ピリ辛・スパイシー', '家庭的な味'].map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setFlavorStyle(style)}
                className={`px-4 py-2 rounded-full border-2 transition-all text-sm font-medium ${
                  flavorStyle === style 
                  ? 'border-orange-500 bg-orange-50 text-orange-600' 
                  : 'border-neutral-100 bg-white text-neutral-400'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-neutral-700 mb-3">
            調理時間はどれくらいかけられますか？
          </label>
          <div className="space-y-2">
            {[
              { id: '短く簡単に', label: '短く簡単に (15分以内)', sub: 'パパッと手軽に作りたいとき' },
              { id: '長く美味しく', label: 'じっくり美味しく (30分〜)', sub: '時間をかけて本格的に作りたいとき' }
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setTimeConstraint(option.id)}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                  timeConstraint === option.id 
                  ? 'border-orange-500 bg-orange-50' 
                  : 'border-neutral-100 bg-white'
                }`}
              >
                <p className={`font-bold ${timeConstraint === option.id ? 'text-orange-600' : 'text-neutral-700'}`}>
                  {option.label}
                </p>
                <p className="text-xs text-neutral-400 mt-1">{option.sub}</p>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-200 transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <Send size={20} />
          <span>この条件で献立を提案してもらう</span>
        </button>
      </form>
    </div>
  );
};

export default Survey;
