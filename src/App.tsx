import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { UploadScreen } from './screens/UploadScreen';
import { NameDashboardScreen } from './screens/NameDashboardScreen';
import { DashboardBuilderScreen } from './screens/DashboardBuilderScreen';

export type ScreenType = 'upload' | 'name' | 'builder';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('upload');
  
  // Data State
  const [rawData, setRawData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  
  // Dashboard State
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);

  const navigate = (screen: ScreenType) => {
    setCurrentScreen(screen);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatePresence mode="popLayout">
        {currentScreen === 'upload' && (
          <UploadScreen 
            key="upload"
            onDataLoaded={(data, cols) => {
              setRawData(data);
              setColumns(cols);
              navigate('name');
            }}
          />
        )}
        
        {currentScreen === 'name' && (
          <NameDashboardScreen 
            key="name"
            onBack={() => navigate('upload')}
            onSelectName={(name) => {
              setSelectedIdea(name);
              navigate('builder');
            }}
          />
        )}
        
        {currentScreen === 'builder' && selectedIdea && (
          <DashboardBuilderScreen 
            key="builder"
            idea={selectedIdea}
            columns={columns}
            data={rawData}
            onBack={() => navigate('name')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

