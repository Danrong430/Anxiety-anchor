import React, { useState, useEffect } from 'react';
import { Worry, WorryStatus, AiInsight } from './types';
import { WorryForm } from './components/WorryForm';
import { WorryList } from './components/WorryList';
import { ResolveModal } from './components/ResolveModal';
import { Visualization } from './components/Visualization';
import { RealityImageModal } from './components/RealityImageModal';
import { SettingsModal } from './components/SettingsModal';
import { generatePatternInsight, suggestWorryIcon } from './services/geminiService';

const STORAGE_KEY = 'anchor_app_data_v1';

const App: React.FC = () => {
  const [worries, setWorries] = useState<Worry[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [visualizingWorry, setVisualizingWorry] = useState<Worry | null>(null);
  const [view, setView] = useState<'list' | 'stats'>('list');
  const [insight, setInsight] = useState<AiInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load initial data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setWorries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved worries");
      }
    }
  }, []);

  // Save on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(worries));
  }, [worries]);

  // Handlers
  const addWorry = async (title: string, description: string, intensity: number) => {
    // Optimistically add with a placeholder icon
    const tempId = Math.random().toString(36).substr(2, 9);
    const newWorry: Worry = {
      id: tempId,
      title,
      description,
      intensity,
      dateCreated: new Date().toISOString(),
      status: WorryStatus.ACTIVE,
      icon: '⏳' // Loading placeholder
    };
    
    setWorries(prev => [newWorry, ...prev]);
    setIsFormOpen(false);

    // Fetch the real icon in background
    try {
      const suggestedIcon = await suggestWorryIcon(title, description);
      setWorries(prev => prev.map(w => w.id === tempId ? { ...w, icon: suggestedIcon } : w));
    } catch (e) {
      setWorries(prev => prev.map(w => w.id === tempId ? { ...w, icon: '💭' } : w));
    }
  };

  const startResolution = (id: string) => {
    setResolvingId(id);
  };

  const confirmResolution = (outcome: string) => {
    if (!resolvingId) return;
    setWorries(prev => prev.map(w => {
      if (w.id === resolvingId) {
        return {
          ...w,
          status: WorryStatus.RESOLVED,
          dateResolved: new Date().toISOString(),
          resolutionOutcome: outcome
        };
      }
      return w;
    }));
    setResolvingId(null);
  };

  const deleteWorry = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      setWorries(prev => prev.filter(w => w.id !== id));
    }
  };

  const fetchInsight = async () => {
    setLoadingInsight(true);
    const result = await generatePatternInsight(worries);
    setInsight(result);
    setLoadingInsight(false);
  };

  const handleImport = (importedWorries: Worry[]) => {
    setWorries(importedWorries);
    setIsSettingsOpen(false);
  };

  // Trigger insight fetch when entering stats view
  useEffect(() => {
    if (view === 'stats') {
      fetchInsight();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 pb-20 font-sans">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-teal-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.93-10.5a.75.75 0 10-1.36-.828l-1.35 2.22-.76-.38a.75.75 0 00-.67 1.342l1.6 .8a.75.75 0 00.996-.186l2.153-3.512z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-400">
              Anchor
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <nav className="flex bg-slate-800 p-1 rounded-lg">
              <button 
                onClick={() => setView('list')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${view === 'list' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Journal
              </button>
              <button 
                onClick={() => setView('stats')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${view === 'stats' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Perspective
              </button>
            </nav>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="Settings & Data"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        
        {view === 'list' && (
          <>
            <div className="mb-8 p-6 bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl border border-indigo-500/30 relative overflow-hidden">
               <div className="relative z-10">
                 <h2 className="text-2xl font-bold text-white mb-2">Feeling Anxious?</h2>
                 <p className="text-indigo-200 mb-6 max-w-md">
                   Write it down. Getting it out of your head is the first step to checking the facts.
                 </p>
                 <button
                   onClick={() => setIsFormOpen(true)}
                   className="bg-white text-indigo-900 px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                   </svg>
                   Log New Worry
                 </button>
               </div>
               {/* Decorative background element */}
               <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
            </div>

            <WorryList 
              worries={worries} 
              onResolve={startResolution} 
              onDelete={deleteWorry}
              onVisualize={(worry) => setVisualizingWorry(worry)}
            />
          </>
        )}

        {view === 'stats' && (
          <div className="animate-fadeIn">
             <div className="mb-8">
               <h2 className="text-2xl font-bold text-white mb-4">Your Reality Check</h2>
               
               {/* AI Insight Card */}
               <div className="bg-gradient-to-r from-teal-900/50 to-slate-800 border border-teal-500/30 p-6 rounded-2xl mb-8">
                 {loadingInsight ? (
                   <div className="flex items-center gap-3 text-teal-400 animate-pulse">
                     <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                     <span>Consulting your history...</span>
                   </div>
                 ) : insight ? (
                   <div className="space-y-4">
                     <div>
                       <h3 className="text-teal-400 text-sm font-bold uppercase tracking-wider mb-1">Pattern Analysis</h3>
                       <p className="text-slate-200 text-lg leading-relaxed">{insight.summary}</p>
                     </div>
                     <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                       <h3 className="text-indigo-400 text-sm font-bold uppercase tracking-wider mb-1">Encouragement</h3>
                       <p className="text-slate-300 italic">"{insight.encouragement}"</p>
                     </div>
                   </div>
                 ) : (
                   <div className="text-slate-400">
                     Track more resolved worries to generate AI insights.
                   </div>
                 )}
               </div>

               <Visualization worries={worries} />
             </div>
          </div>
        )}

      </main>

      {/* Modals */}
      {isFormOpen && (
        <WorryForm 
          onSubmit={addWorry} 
          onCancel={() => setIsFormOpen(false)} 
        />
      )}

      {resolvingId && (
        <ResolveModal
          worryTitle={worries.find(w => w.id === resolvingId)?.title || ''}
          onConfirm={confirmResolution}
          onCancel={() => setResolvingId(null)}
        />
      )}

      {visualizingWorry && (
        <RealityImageModal
          fear={visualizingWorry.title}
          reality={visualizingWorry.resolutionOutcome || "Safe and sound"}
          onClose={() => setVisualizingWorry(null)}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          data={worries}
          onImport={handleImport}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

    </div>
  );
};

export default App;