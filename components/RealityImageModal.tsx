import React, { useState, useEffect } from 'react';
import { generateRealityImage } from '../services/geminiService';

interface RealityImageModalProps {
  fear: string;
  reality: string;
  onClose: () => void;
}

export const RealityImageModal: React.FC<RealityImageModalProps> = ({ fear, reality, onClose }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const url = await generateRealityImage(fear, reality);
        if (mounted) {
          if (url) {
            setImageUrl(url);
          } else {
            setError(true);
          }
        }
      } catch (e) {
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    
    load();
    return () => { mounted = false; };
  }, [fear, reality]);

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
          <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-400">
            Visualizing Your Victory
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 flex flex-col items-center justify-center min-h-[400px]">
          
          {loading && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-teal-400 animate-pulse font-medium">Painting your reality check...</p>
              <p className="text-slate-500 text-sm">Converting fear into art.</p>
            </div>
          )}

          {error && (
            <div className="text-center max-w-md">
              <div className="bg-red-500/10 text-red-400 p-4 rounded-xl mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p>Couldn't generate the visualization right now.</p>
              </div>
              <button 
                onClick={onClose}
                className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          )}

          {!loading && !error && imageUrl && (
            <div className="w-full h-full flex flex-col animate-fadeIn">
              <div className="relative rounded-xl overflow-hidden shadow-2xl border border-slate-700 bg-black">
                <img 
                  src={imageUrl} 
                  alt="Fear vs Reality Visualization" 
                  className="w-full h-auto object-contain max-h-[60vh]"
                />
              </div>
              <div className="mt-6 text-center">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 rounded-lg bg-red-900/20 border border-red-500/20">
                    <span className="block text-red-400 font-bold mb-1">What you feared</span>
                    <span className="text-slate-400 italic">"{fear}"</span>
                  </div>
                  <div className="p-3 rounded-lg bg-green-900/20 border border-green-500/20">
                    <span className="block text-green-400 font-bold mb-1">What happened</span>
                    <span className="text-slate-400 italic">"{reality}"</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
