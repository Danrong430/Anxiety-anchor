import React from 'react';
import { Worry, WorryStatus } from '../types';

interface WorryListProps {
  worries: Worry[];
  onResolve: (id: string) => void;
  onDelete: (id: string) => void;
  onVisualize?: (worry: Worry) => void;
}

export const WorryList: React.FC<WorryListProps> = ({ worries, onResolve, onDelete, onVisualize }) => {
  const activeWorries = worries.filter(w => w.status === WorryStatus.ACTIVE);
  const resolvedWorries = worries.filter(w => w.status === WorryStatus.RESOLVED);

  // Sort active by most recent first
  activeWorries.sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime());
  // Sort resolved by most recent resolution
  resolvedWorries.sort((a, b) => new Date(b.dateResolved!).getTime() - new Date(a.dateResolved!).getTime());

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-8 pb-24">
      
      {/* Active Worries Section */}
      <section>
        <h3 className="text-xl font-bold text-teal-400 mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse"></span>
          Active Worries
        </h3>
        
        {activeWorries.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-8 text-center">
            <p className="text-slate-400">Your mind is clear right now. Great job.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeWorries.map(worry => (
              <div key={worry.id} className="bg-slate-800 border-l-4 border-l-red-500 rounded-r-xl p-5 shadow-lg relative group transition-transform hover:-translate-y-1">
                 <div className="flex justify-between items-start mb-2">
                   <span className="text-xs text-slate-500 font-mono">{formatDate(worry.dateCreated)}</span>
                   <div className="flex items-center gap-1 bg-slate-900/50 px-2 py-1 rounded text-xs text-red-400 font-bold border border-red-500/20">
                     Level {worry.intensity}
                   </div>
                 </div>
                 <h4 className="text-lg font-semibold text-white mb-2 line-clamp-2">
                   <span className="mr-2 text-xl">{worry.icon || '💭'}</span>
                   {worry.title}
                 </h4>
                 <p className="text-slate-400 text-sm mb-4 line-clamp-3">{worry.description}</p>
                 
                 <button 
                  onClick={() => onResolve(worry.id)}
                  className="w-full bg-slate-700 hover:bg-green-600 text-slate-200 hover:text-white py-2 rounded-lg transition-colors font-medium text-sm flex items-center justify-center gap-2"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                   </svg>
                   I'm Okay Now
                 </button>
                 
                 <button 
                   onClick={() => onDelete(worry.id)}
                   className="absolute top-2 right-2 p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                   title="Delete"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                   </svg>
                 </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Resolved Worries Section */}
      <section>
        <h3 className="text-xl font-bold text-slate-400 mb-4 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Past False Alarms
        </h3>
        
        {resolvedWorries.length === 0 ? (
          <p className="text-slate-500 text-sm">No resolved worries yet. They will appear here when you mark them safe.</p>
        ) : (
          <div className="space-y-4">
            {resolvedWorries.map(worry => (
              <div 
                key={worry.id} 
                onClick={() => onVisualize && onVisualize(worry)}
                className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 flex flex-col md:flex-row gap-4 items-start md:items-center opacity-75 hover:opacity-100 transition-all cursor-pointer hover:bg-slate-800 hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-900/20 group"
              >
                <div className="text-3xl bg-slate-900 w-12 h-12 flex items-center justify-center rounded-full border border-slate-700">
                  {worry.icon || '✅'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="text-slate-300 font-medium line-through decoration-slate-500 group-hover:text-white transition-colors">{worry.title}</h4>
                    <span className="text-xs bg-slate-900 text-slate-500 px-2 py-0.5 rounded">Was Level {worry.intensity}</span>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <span className="text-red-400/70">Fear:</span>
                    <span className="text-slate-500 truncate max-w-[200px]">{worry.description}</span>
                  </div>
                  <div className="flex gap-2 text-sm mt-1">
                    <span className="text-green-400 font-bold">Reality:</span>
                    <span className="text-slate-200">{worry.resolutionOutcome}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-right text-xs text-slate-600 min-w-[100px]">
                    Resolved<br/>{formatDate(worry.dateResolved!)}
                  </div>
                  <span className="text-xs text-teal-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                    Visualize
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};