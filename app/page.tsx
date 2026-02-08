"use client";

import { useState, useEffect } from "react";
import { User } from 'firebase/auth';
import Image from "next/image";
import Auth from './components/Auth';
import { HistoryItem, saveSearchHistory, loadSearchHistory, clearUserHistory } from './lib/firestore';

import logoFile from "../images/logo.png";
import logoWhite from "../images/logo-white.png";

const Fireball = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 1000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-[9999]">
      <div className="animate-fireball relative">
        <div className="w-24 h-24 bg-yellow-200 rounded-full blur-md absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_100px_rgba(253,224,71,0.8)]"></div>
        <div className="w-40 h-40 bg-orange-500 rounded-full blur-xl opacity-80 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
        <div className="w-60 h-60 bg-purple-600 rounded-full blur-2xl opacity-60 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
      </div>
    </div>
  );
};

const MagicCursorTrail = () => {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const sparkle = document.createElement('div');
      sparkle.className = 'magic-sparkle';
      sparkle.style.left = e.pageX + 'px';
      sparkle.style.top = e.pageY + 'px';

      const colors = ['#e879f9', '#f472b6', '#fbbf24', '#a78bfa', '#fb923c'];
      sparkle.style.background = colors[Math.floor(Math.random() * colors.length)];

      document.body.appendChild(sparkle);

      setTimeout(() => {
        sparkle.remove();
      }, 1000);
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return null;
};

export default function Home() {
  const [user, setUser] = useState<User | null>(null);

  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showFireball, setShowFireball] = useState(false);

  const [isHistoryOpen, setIsHistoryOpen] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [theme, setTheme] = useState("light");

  const refreshHistory = async () => {
    if (user) {
      const items = await loadSearchHistory(user.uid);
      // Keep only the most recent entry per term
      const termMap = new Map<string, HistoryItem>();
      items.forEach(item => {
        const existing = termMap.get(item.term);
        if (!existing || item.timestamp.toMillis() > existing.timestamp.toMillis()) {
          termMap.set(item.term, item);
        }
      });
      setHistory(Array.from(termMap.values()));
    }
  };

  useEffect(() => {
    if (user) {
      refreshHistory();
    } else {
      setHistory([]);
    }
  }, [user]);

  const playMagicSound = () => {
    try {
      const audio = new Audio("https://cdn.freesound.org/previews/320/320655_5260872-lq.mp3");
      audio.volume = 0.6;
      audio.play().catch(e => console.warn("Audio blocked. User must interact first."));
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  const handleGenerate = async () => {
    const finalCategory = customCategory.trim() || category;

    if (!term || !finalCategory) {
      setError("Please select a category or enter a custom one");
      return;
    }

    if (theme === 'magic') {
      setShowFireball(true);
      playMagicSound();
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term, category: finalCategory }),
      });

      if (!response.ok) {
        const status = response.status;
        let details = "";
        try {
           const errorData = await response.json();
           details = errorData.error || errorData.message || JSON.stringify(errorData);
        } catch {
           const text = await response.text();
           details = text.slice(0, 50) + "...";
        }
        throw new Error(`Server Error (${status}): ${details}`);
      }

      const data = await response.json();

      if (data.success) {
        setResult(data.explanation);

        if (user) {
          try {
            await saveSearchHistory(user.uid, term, finalCategory, data.explanation);
            await refreshHistory();
          } catch (err) {
            console.error("Failed to save history to Firestore:", err);
          }
        } else {
          // For non-authenticated users, create a simple HistoryItem for local state
          if (term && !history.some(h => h.term === term)) {
            const localHistoryItem: HistoryItem = {
              term,
              category: finalCategory,
              result: data.explanation,
              timestamp: { toMillis: () => Date.now() } as any,
              userId: 'local'
            };
            setHistory(prev => [localHistoryItem, ...prev]);
          }
        }
      } else {
        setError(data.error || "API returned success:false");
      }

    } catch (err: any) {
      console.error("Fetch Error:", err);
      setError(err.message || "Network connection failed");
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    setHistory([]);
    if (user) {
      try {
        await clearUserHistory(user.uid);
      } catch (err) {
        console.error("Failed to clear history from Firestore:", err);
      }
    }
  };

  const getThemeWrapperClass = () => {
    switch (theme) {
      case 'dark': return 'bg-slate-900 text-white';
      case 'magic': return 'bg-slate-900 text-purple-50 magic-bg-enhanced';
      default: return 'bg-blue-50 text-slate-800';
    }
  };

  const getCardClass = () => {
    switch (theme) {
      case 'dark': return 'bg-slate-800 border-slate-700 shadow-2xl';
      case 'magic': return 'bg-slate-900/80 border-transparent backdrop-blur-xl relative magic-card-rgb';
      default: return 'bg-white border-slate-100 shadow-2xl';
    }
  };

  const getInputClass = () => {
    switch (theme) {
      case 'light': return 'bg-slate-100 border-slate-300 focus:border-blue-400 text-slate-700 placeholder-slate-500';
      case 'dark': return 'bg-black/20 border-white/10 focus:border-white/30 text-white placeholder-white/50';
      case 'magic': return 'bg-indigo-950/40 border-2 border-purple-500/30 focus:border-pink-400 focus:shadow-[0_0_15px_rgba(236,72,153,0.5)] text-purple-100 placeholder-purple-300/30 backdrop-blur-sm transition-all duration-300';
      default: return '';
    }
  };

  const getOutputClass = () => {
    switch (theme) {
      case 'light': return 'bg-slate-100 border-slate-300';
      case 'dark': return 'bg-black/20 border-white/10';
      case 'magic': return 'bg-indigo-950/40 border-2 border-purple-500/30 shadow-inner shadow-purple-900/20';
      default: return '';
    }
  };

  return (
    <>
      <style jsx global>{`
        @keyframes fireballBoom {
          0% { transform: scale(0); opacity: 1; }
          40% { opacity: 1; transform: scale(1.5); }
          100% { transform: scale(4); opacity: 0; }
        }
        .animate-fireball { animation: fireballBoom 0.6s ease-out forwards; }

        @keyframes rainbowSpin {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .magic-card-rgb::before {
          content: "";
          position: absolute;
          top: -4px; left: -4px; right: -4px; bottom: -4px;
          z-index: -1;
          background: linear-gradient(60deg, #f79533, #f37055, #ef4e7b, #a166ab, #5073b8, #1098ad, #07b39b, #6fba82);
          background-size: 300% 300%;
          border-radius: inherit;
          animation: rainbowSpin 4s ease infinite alternate;
          filter: blur(15px); 
          opacity: 0.7;
        }

        @keyframes magicGradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes starMove {
          from { background-position: 0 0, 50px 50px, 0 0; }
          to { background-position: 500px 500px, 400px 400px, 1000px 500px; }
        }
        .magic-bg-enhanced {
          background:
            radial-gradient(1px 1px at 50% 50%, rgba(255,255,255,0.6) 0%, transparent 100%),
            radial-gradient(2px 2px at 20% 20%, rgba(255,255,255,0.8) 0%, transparent 100%),
            linear-gradient(-45deg, #0f0c29, #302b63, #24243e, #1e1b4b);
          background-size: 200px 200px, 350px 350px, 400% 400%;
          animation: starMove 80s linear infinite, magicGradient 20s ease infinite;
        }

        .magic-bg-enhanced * {
          cursor: url('/cursor.png') 16 16, auto;
        }

        .magic-sparkle {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          animation: sparkleFloat 1s ease-out forwards;
          box-shadow: 0 0 10px currentColor;
        }

        @keyframes sparkleFloat {
          0% { opacity: 1; transform: translate(0, 0) scale(1); }
          100% { opacity: 0; transform: translate(20px, 20px) scale(0); }
        }

        @keyframes starFloat {
          0% { transform: translateY(0px); opacity: 0.5; }
          50% { transform: translateY(-10px); opacity: 1; }
          100% { transform: translateY(0px); opacity: 0.5; }
        }
        .magic-text {
          background: linear-gradient(to right, #e879f9, #f472b6, #fbbf24);
          -webkit-background-clip: text;
          color: transparent;
          font-weight: bold;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.2); border-radius: 4px; }
      `}</style>

      {showFireball && <Fireball onComplete={() => setShowFireball(false)} />}
      {theme === 'magic' && <MagicCursorTrail />}

      <div className="absolute top-8 left-8 z-0">
          <div className="h-12 w-32 relative">
              <Image 
                src={theme === 'light' ? logoFile : logoWhite} 
                alt="Rel8 Logo" 
                fill
                className="object-contain object-left pointer-events-none"
                priority
              />
          </div>
      </div>

      <div className={`min-h-screen p-8 flex flex-col items-center justify-center font-sans transition-all duration-500 ${getThemeWrapperClass()}`}>

        <div className="w-full max-w-5xl mb-4 flex justify-end">
          <Auth onUserChange={setUser} theme={theme} />
        </div>

        <div className={`w-full max-w-5xl h-[650px] rounded-3xl overflow-visible flex border transition-all duration-500 z-10 ${getCardClass()}`}>
          
          <aside className={`flex-shrink-0 border-r flex flex-col transition-all duration-300 ${isHistoryOpen ? 'w-64 p-6' : 'w-0 p-0 overflow-hidden'} ${theme === 'light' ? 'bg-blue-50/50' : 'bg-black/20'}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold opacity-80">History</h2>
              <button onClick={() => setIsHistoryOpen(false)} className="opacity-50 hover:opacity-100">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
              {history.length === 0 ? <div className="opacity-30 text-sm italic mt-4 text-center">No history yet</div> : history.map((item, i) => (
                <div key={i} onClick={() => { setTerm(item.term); setCategory(item.category); setResult(item.result); }} className={`p-2 rounded-lg cursor-pointer text-sm truncate ${theme === 'light' ? 'hover:bg-blue-100' : 'hover:bg-white/10'}`}>{item.term}</div>
              ))}
            </div>
            {history.length > 0 && <button onClick={clearHistory} className="mt-4 pt-4 border-t border-current opacity-50 hover:opacity-100 hover:text-red-500 text-sm">Delete list</button>}
          </aside>

          <main className="flex-1 flex flex-col p-8 relative h-full overflow-hidden">
            {theme === 'magic' && (
              <div className="absolute top-4 right-4 pointer-events-none">
                <span style={{animation: 'starFloat 3s infinite'}}>✨</span>
              </div>
            )}

            <div className="flex justify-between items-center mb-6 flex-shrink-0 h-10">
              <div className="flex items-center gap-4">
                  {!isHistoryOpen && (
                  <button onClick={() => setIsHistoryOpen(true)} className="flex items-center gap-2 opacity-60 hover:opacity-100">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                      <span className="text-sm hidden sm:inline">History</span>
                  </button>
                  )}
              </div>
              
              <div className={`ml-auto p-1 rounded-full flex gap-1 ${theme === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}>
                {['light', 'dark', 'magic'].map((m) => (
                  <button key={m} onClick={() => setTheme(m)} className={`py-1 px-4 text-xs font-bold rounded-full capitalize transition-all ${theme === m ? (m === 'magic' ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/50' : 'bg-white text-slate-800') : 'opacity-50'}`}>
                    {m === 'magic' ? '✨ Magic' : m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 flex-shrink-0">
              <div className="flex flex-col gap-2">
                <label className={`text-sm font-semibold opacity-70 ${theme === 'magic' ? 'magic-text' : ''}`}>Term to translate</label>
                <input value={term} onChange={(e) => setTerm(e.target.value)} className={`w-full p-4 rounded-xl outline-none ${getInputClass()}`} placeholder="e.g. Recursion" />
              </div>
              
              <div className="flex flex-col gap-2">
                <label className={`text-sm font-semibold opacity-70 ${theme === 'magic' ? 'magic-text' : ''}`}>In terms of?</label>
                {category === "custom" ? (
                  <div className="flex gap-2">
                    <input value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} className={`w-full p-4 rounded-xl outline-none ${getInputClass()}`} placeholder="Type your own category..." autoFocus />
                    <button onClick={() => setCategory("")} className="px-4 py-2 opacity-50 hover:opacity-100">✕</button>
                  </div>
                ) : (
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={`w-full p-4 rounded-xl outline-none appearance-none cursor-pointer ${getInputClass()}`}>
                    <option value="" className="text-black">-- Choose a category --</option>
                    <option value="sports" className="text-black">🏀 Sports</option>
                    <option value="healthcare" className="text-black">🏥 Healthcare</option>
                    <option value="real-life" className="text-black">🌍 Real-Life</option>
                    <option value="magical" className="text-black">✨ Magical</option>
                    <optgroup label="👴 Elderly" className="text-black font-bold">
                      <option value="elderly-cooking">🍳 Cooking</option>
                      <option value="elderly-movies">🎬 Classic Movies</option>
                      <option value="elderly-gardening">🌱 Gardening</option>
                    </optgroup>
                    <optgroup label="🎓 Student" className="text-black font-bold">
                      <option value="student-memes">😂 Memes & Viral Trends</option>
                      <option value="student-learn">📚 Study & Learn</option>
                    </optgroup>
                    <option value="custom" className="text-blue-600 font-bold">✏️ Custom / Other...</option>
                  </select>
                )}
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-2 min-h-0 mb-6">
              <label className={`text-sm font-semibold opacity-70 ${theme === 'magic' ? 'magic-text' : ''}`}>Output</label>
              <div className={`flex-1 rounded-xl p-6 relative overflow-y-auto custom-scrollbar flex flex-col ${getOutputClass()}`}>
                {error ? (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 flex items-start gap-3">
                    <span className="text-2xl">⚠️</span> 
                    <div className="flex flex-col">
                      <span className="font-bold">Something went wrong</span>
                      <span className="text-sm font-mono mt-1 opacity-90">{error}</span>
                    </div>
                  </div>
                ) : (
                  <p className="leading-relaxed whitespace-pre-wrap pb-2">{result || <span className="opacity-30 italic">Result will appear here...</span>}</p>
                )}

                {loading && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100 overflow-hidden">
                      <div className={`h-full w-full animate-progress origin-left ${theme === 'magic' ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-yellow-500' : 'bg-blue-50'}`}></div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end flex-shrink-0">
              <button 
                onClick={handleGenerate} 
                disabled={loading || !term || (!category && !customCategory)}
                className={`
                  py-3 px-10 rounded-xl font-bold transition-all active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed
                  ${theme === 'magic' 
                    ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-purple-500/30 hover:shadow-purple-500/50 scale-105 hover:scale-110' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                  }
                `}
              >
                {loading ? "Thinking..." : (theme === 'magic' ? "✨ Magic Translate" : "Translate")}
              </button>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}