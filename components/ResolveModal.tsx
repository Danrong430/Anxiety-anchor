import React, { useState } from 'react';

interface ResolveModalProps {
  worryTitle: string;
  onConfirm: (outcome: string) => void;
  onCancel: () => void;
}

export const ResolveModal: React.FC<ResolveModalProps> = ({ worryTitle, onConfirm, onCancel }) => {
  const [outcome, setOutcome] = useState('');

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-xl font-semibold text-white mb-2">Reality Check</h3>
        <p className="text-slate-400 mb-6">
          You worried about: <span className="text-teal-400 italic">"{worryTitle}"</span>.
          <br />
          What actually happened?
        </p>

        <textarea
          value={outcome}
          onChange={(e) => setOutcome(e.target.value)}
          placeholder="e.g., Doctor said it was muscle strain, or it went away after I slept..."
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors h-32 resize-none mb-6"
          autoFocus
        />

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors"
          >
            Back
          </button>
          <button
            onClick={() => onConfirm(outcome)}
            disabled={!outcome.trim()}
            className="flex-1 px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-500 transition-colors disabled:opacity-50"
          >
            Mark Safe
          </button>
        </div>
      </div>
    </div>
  );
};