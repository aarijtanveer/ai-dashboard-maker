import React, { useState } from 'react';
import { Screen } from '../components/Screen';
import { ArrowRight } from 'lucide-react';

interface NameDashboardScreenProps {
  onBack: () => void;
  onSelectName: (name: string) => void;
}

export function NameDashboardScreen({ onBack, onSelectName }: NameDashboardScreenProps) {
  const [customName, setCustomName] = useState('My Custom Dashboard');

  const handleProceed = () => {
    if (customName.trim()) {
      onSelectName(customName.trim());
    }
  };

  return (
    <Screen 
      title="Name Your Dashboard" 
      onBack={onBack} 
      backLabel="Back"
    >
      <div className="px-2">
        <div className="animate-in fade-in slide-in-from-right-4 duration-300 px-4 py-8 flex flex-col items-center">
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-center font-medium">
            Give your new dashboard a descriptive name before we start building.
          </p>
          
          <div className="w-full max-w-md mb-8">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Dashboard Name</label>
            <input 
              type="text" 
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="app-input w-full text-lg rounded-full"
              placeholder="Enter dashboard name..."
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleProceed();
                }
              }}
            />
          </div>

          <button 
            onClick={handleProceed} 
            disabled={!customName.trim()}
            className="btn-primary w-full max-w-md py-4 text-lg shadow-lg flex items-center justify-center rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Builder
            <ArrowRight size={20} className="ml-2" />
          </button>
        </div>
      </div>
    </Screen>
  );
}
