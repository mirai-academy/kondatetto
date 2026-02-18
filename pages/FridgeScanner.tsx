
import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, RefreshCw, ArrowLeft, Loader2, ListChecks, CheckCircle2, ChevronRight, Save } from 'lucide-react';
import { analyzeFridge } from '../services/geminiService';
import { FridgeAnalysisResponse, Recipe } from '../types';

const FridgeScanner: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FridgeAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (err) {
      setError('カメラへのアクセスが拒否されました。');
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setLoading(true);
    setError(null);
    
    const context = canvasRef.current.getContext('2d');
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      
      const base64Image = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
      
      try {
        const analysis = await analyzeFridge(base64Image);
        setResult(analysis);
        // Automatically save the detected items for shopping list comparison later
        localStorage.setItem('kondatetto_fridge_items', JSON.stringify(analysis.detectedIngredients || []));
        localStorage.setItem('kondatetto_last_fridge_scan', new Date().toISOString());
        stopCamera();
      } catch (err) {
        setError('分析中にエラーが発生しました。');
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Camera size={24} className="text-orange-200" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-neutral-800">AIが冷蔵庫を分析中...</p>
          <p className="text-sm text-neutral-500">食材を見つけ、保存しています</p>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-8 pb-10 animate-in fade-in duration-500">
        <header className="flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-neutral-500 hover:text-neutral-800">
            <ArrowLeft size={20} />
            <span>ホームへ</span>
          </button>
          <div className="flex gap-2">
             <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-lg flex items-center gap-1">
               <Save size={12} /> 冷蔵庫データを保存しました
             </div>
             <button onClick={() => { setResult(null); startCamera(); }} className="p-2 text-orange-500 hover:bg-orange-50 rounded-xl">
              <RefreshCw size={20} />
            </button>
          </div>
        </header>

        <section className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
          <h2 className="text-lg font-bold text-neutral-800 mb-4 flex items-center gap-2">
            <CheckCircle2 className="text-green-500" /> 今ある食材を分析しました
          </h2>
          <div className="flex flex-wrap gap-2">
            {(result.detectedIngredients || []).map((item, i) => (
              <span key={i} className="px-3 py-1.5 bg-neutral-100 text-neutral-600 rounded-full text-sm font-medium border border-neutral-200">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-neutral-800">すぐ作れる朝ごはん</h2>
          </div>
          <div className="space-y-6">
            {(result.suggestedRecipes || []).map((recipe, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-neutral-100 overflow-hidden shadow-sm">
                <div className="p-6 border-b border-neutral-50">
                  <h3 className="text-xl font-bold text-neutral-800 mb-2">{recipe.name}</h3>
                  <p className="text-sm text-neutral-500 mb-4">{recipe.description}</p>
                  
                  {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
                    <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                      <p className="text-xs font-bold text-orange-600 mb-2 flex items-center gap-1 uppercase tracking-wider">
                        <ListChecks size={14} /> 買い足しが必要なもの
                      </p>
                      <ul className="grid grid-cols-2 gap-2">
                        {(recipe.missingIngredients || []).map((item, i) => (
                          <li key={i} className="text-sm text-orange-800 flex items-center justify-between bg-white/50 px-3 py-1.5 rounded-lg border border-orange-50">
                            <span className="font-medium">{item.name}</span>
                            <span className="text-xs opacity-60">{item.amount}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="p-6 bg-neutral-50/50">
                  <button 
                    onClick={() => {
                      navigate(`/results/FAMILY?fromFridge=true`, { state: { recipe } });
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-2xl font-bold hover:bg-orange-600 transition-colors"
                  >
                    レシピを詳しく見る <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="h-[80vh] flex flex-col space-y-4">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 bg-white border border-neutral-200 rounded-xl hover:shadow-md transition-shadow">
          <ArrowLeft size={20} className="text-neutral-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold">冷蔵庫スキャン</h1>
          <p className="text-xs text-neutral-400">今の在庫をAIが記録します</p>
        </div>
      </header>

      <div className="flex-1 relative bg-neutral-900 rounded-[2.5rem] overflow-hidden shadow-2xl">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-white">
            <div className="max-w-xs">
              <p className="mb-4 opacity-80">{error}</p>
              <button onClick={startCamera} className="bg-orange-500 w-full py-3 rounded-2xl font-bold">再起動する</button>
            </div>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
        )}
        
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-[80%] h-[70%] border-2 border-dashed border-white/40 rounded-3xl" />
        </div>
        
        <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-4">
           <p className="text-white/80 text-sm font-medium bg-black/40 px-4 py-1 rounded-full backdrop-blur-md">
             冷蔵庫の中身が映るように撮ってください
           </p>
          <button 
            onClick={captureAndAnalyze}
            className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform group"
          >
            <div className="w-16 h-16 border-4 border-neutral-100 rounded-full flex items-center justify-center group-hover:border-orange-100 transition-colors">
              <div className="w-12 h-12 bg-orange-500 rounded-full" />
            </div>
          </button>
        </div>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default FridgeScanner;
