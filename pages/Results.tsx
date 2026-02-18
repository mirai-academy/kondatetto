
import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { getRecipeSuggestions, generateCookingTutorialVideo, generateShoppingList, generateDishImage } from '../services/geminiService';
import { Recipe, AppMode, MissingIngredient } from '../types';
import { ArrowLeft, Clock, Flame, CheckCircle, RefreshCw, Play, X, Loader2, Info, ShoppingCart, ListChecks, ChevronDown, ChevronUp, Image as ImageIcon, Sparkles } from 'lucide-react';

const Results: React.FC = () => {
  const { mode } = useParams<{ mode: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Video tutorial state
  const [activeVideo, setActiveVideo] = useState<{ url: string, name: string, step: string } | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);

  // Dish image state
  const [recipeImages, setRecipeImages] = useState<{ [key: number]: string }>({});
  const [imageLoading, setImageLoading] = useState<{ [key: number]: boolean }>({});

  // Shopping list state
  const [shoppingList, setShoppingList] = useState<{ [key: number]: MissingIngredient[] }>({});
  const [shoppingLoading, setShoppingLoading] = useState<{ [key: number]: boolean }>({});
  const [openShoppingList, setOpenShoppingList] = useState<{ [key: number]: boolean }>({});

  const fetchRecipes = async () => {
    if (location.state?.recipe) {
      setRecipes([location.state.recipe]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const suggestions = await getRecipeSuggestions(
        mode as AppMode,
        {
          peopleCount: searchParams.get('people') || '2',
          flavorStyle: searchParams.get('style') || 'さっぱり',
          timeConstraint: searchParams.get('time') || '短い'
        }
      );
      setRecipes(suggestions || []);
    } catch (err) {
      console.error(err);
      setError('献立の生成中にエラーが発生しました。もう一度お試しください。');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async (recipeIndex: number, name: string, description: string) => {
    setImageLoading(prev => ({ ...prev, [recipeIndex]: true }));
    try {
      const imageUrl = await generateDishImage(name, description);
      setRecipeImages(prev => ({ ...prev, [recipeIndex]: imageUrl }));
    } catch (err) {
      console.error(err);
      alert("画像の生成に失敗しました。");
    } finally {
      setImageLoading(prev => ({ ...prev, [recipeIndex]: false }));
    }
  };

  const handleCreateShoppingList = async (recipeIndex: number, ingredients: string[]) => {
    const savedFridgeData = localStorage.getItem('kondatetto_fridge_items');
    const fridgeItems = savedFridgeData ? JSON.parse(savedFridgeData) : [];
    
    if (fridgeItems.length === 0) {
      const confirm = window.confirm("冷蔵庫のデータがありません。まず冷蔵庫をスキャンしますか？\n（スキップすると全ての材料をリストアップします）");
      if (confirm) {
        navigate('/fridge-scanner');
        return;
      }
    }

    setShoppingLoading(prev => ({ ...prev, [recipeIndex]: true }));
    try {
      const list = await generateShoppingList(ingredients, fridgeItems);
      setShoppingList(prev => ({ ...prev, [recipeIndex]: list || [] }));
      setOpenShoppingList(prev => ({ ...prev, [recipeIndex]: true }));
    } catch (err) {
      alert("買い物リストの生成に失敗しました。");
    } finally {
      setShoppingLoading(prev => ({ ...prev, [recipeIndex]: false }));
    }
  };

  const handleWatchVideo = async (recipeName: string, stepText: string) => {
    if (!(window as any).aistudio?.hasSelectedApiKey || !await (window as any).aistudio.hasSelectedApiKey()) {
      const confirm = window.confirm("AI動画生成には有料プロジェクトのAPIキー設定が必要です。設定画面を開きますか？");
      if (confirm && (window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
      }
      return;
    }

    setVideoLoading(true);
    try {
      const videoUrl = await generateCookingTutorialVideo(recipeName, stepText);
      setActiveVideo({ url: videoUrl, name: recipeName, step: stepText });
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found")) {
        alert("APIキーが正しくない可能性があります。再度選択してください。");
        (window as any).aistudio?.openSelectKey();
      } else {
        alert("動画の生成に失敗しました。少し時間をおいて再度お試しください。");
      }
    } finally {
      setVideoLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [mode, location.state]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
          <Flame size={20} className="absolute inset-0 m-auto text-orange-500 animate-pulse" />
        </div>
        <p className="text-neutral-500 font-medium">最高の献立を構築中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 px-1">
      {/* Video Modal */}
      {videoLoading && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-white rounded-3xl p-8 max-w-xs w-full shadow-2xl border border-white/20">
             <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
             <p className="text-neutral-800 font-bold text-lg leading-tight">AIがこの工程の<br/>解説動画を作成しています</p>
             <p className="text-neutral-400 text-xs mt-3">生成には1〜2分かかります。<br/>画面を閉じずにお待ちください。</p>
          </div>
        </div>
      )}

      {activeVideo && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-3xl relative">
            <button 
              onClick={() => setActiveVideo(null)}
              className="absolute -top-12 right-0 text-white hover:text-orange-500 flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full transition-colors"
            >
              <X size={20} /> 閉じる
            </button>
            <div className="aspect-video bg-neutral-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
              <video src={activeVideo.url} controls autoPlay className="w-full h-full" />
            </div>
            <div className="mt-6 text-center text-white space-y-2">
              <p className="text-orange-400 font-bold text-sm uppercase tracking-widest">AI解説動画</p>
              <h3 className="text-xl font-bold">{activeVideo.name}</h3>
              <p className="text-neutral-400 text-sm italic">「{activeVideo.step}」</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-neutral-500 hover:text-neutral-800 bg-white px-3 py-1.5 rounded-xl border border-neutral-100 shadow-sm transition-all active:scale-95"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">条件を変更</span>
        </button>
        <button onClick={fetchRecipes} className="p-2 text-neutral-400 hover:text-orange-500 transition-colors">
          <RefreshCw size={20} />
        </button>
      </div>

      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-neutral-800">提案された献立</h1>
        <p className="text-sm text-neutral-500">
          {location.state?.fromFridge ? '冷蔵庫の写真を分析して考案しました' : 'あなたの好みに最適化されたメニューです'}
        </p>
      </header>

      <div className="space-y-10">
        {(recipes || []).map((recipe, idx) => (
          <div key={idx} className="bg-white rounded-[2.5rem] border border-neutral-100 shadow-sm overflow-hidden hover:shadow-lg transition-all group/card">
            
            {/* AI Generated Image Header */}
            <div className="relative aspect-[16/7] bg-neutral-100 overflow-hidden">
              {recipeImages[idx] ? (
                <img src={recipeImages[idx]} alt={recipe.name} className="w-full h-full object-cover animate-in fade-in duration-1000" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-neutral-50 to-neutral-100">
                  {imageLoading[idx] ? (
                    <>
                      <Loader2 className="w-8 h-8 text-orange-400 animate-spin mb-3" />
                      <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest">AIで画像を生成中...</p>
                    </>
                  ) : (
                    <button 
                      onClick={() => handleGenerateImage(idx, recipe.name, recipe.description)}
                      className="flex flex-col items-center gap-2 group/img-btn hover:scale-105 transition-transform"
                    >
                      <div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center text-orange-400 group-hover/img-btn:bg-orange-500 group-hover/img-btn:text-white transition-all">
                        <ImageIcon size={28} />
                      </div>
                      <p className="text-xs font-bold text-neutral-400 group-hover/img-btn:text-orange-500 transition-colors">AIで完成イメージを生成</p>
                    </button>
                  )}
                </div>
              )}
              {recipeImages[idx] && (
                <div className="absolute top-4 right-4">
                  <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 text-white text-[10px] font-bold">
                    <Sparkles size={12} className="text-orange-400" /> AI生成イメージ
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 md:p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                {(recipe.nutrients || []).map((n, i) => (
                  <span key={i} className="text-[10px] font-bold bg-orange-50 text-orange-600 px-3 py-1 rounded-full border border-orange-100">
                    {n.label}: {n.value}
                  </span>
                ))}
              </div>
              <h2 className="text-2xl font-bold text-neutral-800 mb-2">{recipe.name}</h2>
              <p className="text-sm text-neutral-600 leading-relaxed mb-6">{recipe.description}</p>
              
              <div className="flex items-center gap-6 text-sm text-neutral-500 mb-8 pb-8 border-b border-neutral-50">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-orange-400" />
                  <span>{recipe.prepTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Flame size={18} className="text-orange-400" />
                  <span>{recipe.calories}</span>
                </div>
              </div>

              {/* Shopping List Button Section */}
              <div className="mb-8">
                <button
                  onClick={() => handleCreateShoppingList(idx, recipe.ingredients)}
                  disabled={shoppingLoading[idx]}
                  className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all shadow-sm active:scale-[0.98] ${
                    shoppingList[idx] 
                    ? 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200' 
                    : 'bg-neutral-800 text-white hover:bg-neutral-900'
                  }`}
                >
                  {shoppingLoading[idx] ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      冷蔵庫の写真と照合中...
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={20} />
                      {shoppingList[idx] ? '買い物リストを更新' : '足りないものをAI分析してリスト化'}
                    </>
                  )}
                </button>

                {shoppingList[idx] && (
                  <div className="mt-4 bg-orange-50/50 rounded-2xl border border-orange-100 overflow-hidden transition-all animate-in slide-in-from-top-2">
                    <button 
                      onClick={() => setOpenShoppingList(prev => ({ ...prev, [idx]: !prev[idx] }))}
                      className="w-full p-4 flex items-center justify-between text-orange-800 font-bold text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <ListChecks size={18} />
                        <span>AIが分析した買い物リスト</span>
                      </div>
                      {openShoppingList[idx] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    {openShoppingList[idx] && (
                      <div className="p-4 pt-0 space-y-2">
                        {shoppingList[idx].length > 0 ? (
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {shoppingList[idx].map((item, i) => (
                              <li key={i} className="bg-white px-4 py-2 rounded-xl flex items-center justify-between shadow-sm border border-orange-50">
                                <span className="text-sm font-bold text-neutral-700">{item.name}</span>
                                <span className="text-xs text-orange-500 font-medium">{item.amount}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-center py-4 text-sm text-green-600 font-bold bg-white rounded-xl shadow-sm border border-green-50">
                            冷蔵庫の中身だけで作れそうです！ 🎉
                          </p>
                        )}
                        <button className="w-full text-center text-xs text-orange-600 font-bold py-2 hover:underline">
                          すべてリマインダーに登録
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div>
                  <h3 className="font-bold text-neutral-800 mb-4 flex items-center gap-2 text-lg">
                    <div className="w-2 h-2 bg-orange-500 rounded-full" />
                    材料
                  </h3>
                  <ul className="space-y-3">
                    {(recipe.ingredients || []).map((ing, i) => (
                      <li key={i} className="text-sm text-neutral-600 flex items-start gap-3 bg-neutral-50 px-4 py-2.5 rounded-xl border border-neutral-100/50">
                        <div className="mt-1.5 w-1 h-1 bg-neutral-300 rounded-full" />
                        {ing}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-neutral-800 mb-4 flex items-center gap-2 text-lg">
                    <div className="w-2 h-2 bg-orange-500 rounded-full" />
                    作り方
                    <span className="text-[10px] font-medium text-neutral-400 ml-auto flex items-center gap-1 bg-neutral-50 px-2 py-1 rounded-md">
                      <Play size={10} className="fill-orange-500 text-orange-500" /> クリックでAI動画再生
                    </span>
                  </h3>
                  <div className="space-y-4">
                    {(recipe.steps || []).map((step, i) => (
                      <div 
                        key={i} 
                        className="group flex gap-4 p-4 rounded-2xl hover:bg-orange-50 cursor-pointer transition-all border border-transparent hover:border-orange-100 relative"
                        onClick={() => handleWatchVideo(recipe.name, step)}
                      >
                        <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center text-xs font-bold text-neutral-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                          {i + 1}
                        </span>
                        <p className="text-sm text-neutral-700 leading-relaxed pr-6">{step}</p>
                        <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play size={16} className="text-orange-500 fill-orange-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 text-white rounded-[2.5rem] p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-500/10 rounded-full -ml-16 -mb-16 blur-3xl" />
        
        <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-white/10 shadow-inner">
          <CheckCircle className="text-orange-400" size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold">最高の献立が見つかりましたか？</h3>
          <p className="text-neutral-400 text-sm max-w-xs mx-auto">AIが提案したレシピはマイページに保存して後で確認できます。</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
           <button className="flex-1 max-w-xs bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-orange-500/20 transition-all active:scale-95">
             レシピを保存
           </button>
           <button className="flex-1 max-w-xs bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl font-bold border border-white/10 transition-all active:scale-95">
             シェアする
           </button>
        </div>
      </div>
    </div>
  );
};

export default Results;
