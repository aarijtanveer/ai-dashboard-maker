import React, { useEffect, useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Screen } from '../components/Screen';
import { TableGroup, TableCell } from '../components/TableGroup';
import { suggestDashboardComponents, generateCustomHTMLDashboard, DashboardSuggestions } from '../services/geminiService';
import { Download, FileSpreadsheet, FileCode2, Loader2, Filter, LayoutTemplate, PieChart, Check, Sparkles, Settings, Database, Plus, Trash2, Smartphone, Archive, Clock, Palette, Maximize, Monitor, Layers, LayoutGrid, Laptop, Terminal } from 'lucide-react';
import { Icon3D } from '../components/Icon3D';

interface Props {
  idea: string;
  columns: string[];
  data: any[];
  onBack: () => void;
}

interface CustomChart {
  id: string;
  title: string;
  type: string;
  xAxis: string;
  yAxis: string;
  secondaryYAxis: string;
  aggregation: string;
}

export function DashboardBuilderScreen({ idea, columns, data, onBack }: Props) {
  const [step, setStep] = useState<1|2|3|4|5>(1);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<DashboardSuggestions | null>(null);

  // Extract unique variables
  const uniqueVariables = useMemo(() => {
    return columns;
  }, [columns]);

  const [selectedVariables, setSelectedVariables] = useState<Set<string>>(new Set(uniqueVariables));
  const [selectedSlicers, setSelectedSlicers] = useState<Set<string>>(new Set());
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [selectedCharts, setSelectedCharts] = useState<Set<string>>(new Set());
  
  const [customCharts, setCustomCharts] = useState<CustomChart[]>([]);
  const [newChart, setNewChart] = useState<Partial<CustomChart>>({ type: 'bar', aggregation: 'sum' });

  const [customInput, setCustomInput] = useState('');
  const [chartOpacity, setChartOpacity] = useState(80);
  const [selectedTheme, setSelectedTheme] = useState('ios-latest');

  const THEMES = [
    { id: 'ios-latest', name: 'Latest iOS', desc: 'Liquid glass, vibrant colors', icon: <Smartphone size={20} /> },
    { id: 'ios-4', name: 'iOS 4 Classic', desc: 'Skeuomorphic, glossy, linen', icon: <Archive size={20} /> },
    { id: 'htc-sense', name: 'HTC Sense 4', desc: 'Dark metallic, neon green', icon: <Clock size={20} /> },
    { id: 'pixel', name: 'Google Pixel', desc: 'Material You, pastel colors', icon: <Palette size={20} /> },
    { id: 'one-ui', name: 'Samsung One UI', desc: 'Large headers, squircle cards', icon: <Maximize size={20} /> },
    { id: 'win-xp', name: 'Windows XP', desc: 'Luna blue, Bliss wallpaper', icon: <Monitor size={20} /> },
    { id: 'win-7', name: 'Windows 7', desc: 'Aero Glass, glossy transparency', icon: <Layers size={20} /> },
    { id: 'win-11', name: 'Windows 11', desc: 'Fluent design, Mica material', icon: <LayoutGrid size={20} /> },
    { id: 'macos', name: 'macOS', desc: 'Traffic lights, frosted glass', icon: <Laptop size={20} /> },
    { id: 'ubuntu', name: 'Ubuntu Linux', desc: 'Yaru theme, orange/aubergine', icon: <Terminal size={20} /> }
  ];

  const [htmlLoading, setHtmlLoading] = useState(false);

  // Helper to check if a suggestion is relevant to selected variables
  const isRelevant = (item: string) => {
    if (selectedVariables.size === 0) return true;
    const itemLower = item.toLowerCase();
    return Array.from(selectedVariables).some(v => itemLower.includes(v.toLowerCase()));
  };

  useEffect(() => {
    setLoading(true);
    suggestDashboardComponents(idea, columns, data.slice(0, 5))
      .then(res => {
        setSuggestions(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [idea, columns, data]);

  const toggleSet = (set: Set<string>, item: string, setter: any) => {
    const newSet = new Set(set);
    if (newSet.has(item)) newSet.delete(item);
    else newSet.add(item);
    setter(newSet);
  };

  const handleAddCustom = (setter: any, set: Set<string>) => {
    if (customInput.trim()) {
      const newSet = new Set(set);
      newSet.add(customInput.trim());
      setter(newSet);
      setCustomInput('');
    }
  };

  const handleAddCustomChart = () => {
    if (newChart.title && newChart.xAxis && newChart.yAxis) {
      setCustomCharts([...customCharts, { ...newChart, id: Date.now().toString() } as CustomChart]);
      setNewChart({ type: 'bar', aggregation: 'sum' });
    }
  };

  const handleRemoveCustomChart = (id: string) => {
    setCustomCharts(customCharts.filter(c => c.id !== id));
  };

  const handleNext = () => setStep(s => Math.min(5, s + 1) as any);
  const handlePrev = () => setStep(s => Math.max(1, s - 1) as any);

  const getFilteredData = () => {
    return data.map(row => {
      const newRow: any = {};
      selectedVariables.forEach(v => newRow[v] = row[v]);
      selectedSlicers.forEach(s => newRow[s] = row[s]);
      return newRow;
    });
  };

  const downloadData = (format: 'csv' | 'xlsx') => {
    const filteredData = getFilteredData();
    const ws = XLSX.utils.json_to_sheet(filteredData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DashboardData');
    
    if (format === 'csv') {
      XLSX.writeFile(wb, 'powerbi_data.csv');
    } else {
      XLSX.writeFile(wb, 'powerbi_data.xlsx');
    }
  };

  const downloadHTMLDashboard = async () => {
    setHtmlLoading(true);
    const selections = {
      variables: Array.from(selectedVariables),
      slicers: Array.from(selectedSlicers),
      cards: Array.from(selectedCards),
      charts: Array.from(selectedCharts)
    };
    
    // Filter data to only include selectedVariables and selectedSlicers
    const filteredData = data.map(row => {
      const newRow: any = {};
      selectedVariables.forEach(v => newRow[v] = row[v]);
      selectedSlicers.forEach(s => newRow[s] = row[s]);
      return newRow;
    });

    const html = await generateCustomHTMLDashboard(idea, selections, filteredData, customCharts, selectedTheme);
    
    // Inject the data and opacity into the HTML
    const dataScript = `<script>
      window.dashboardData = ${JSON.stringify(filteredData)};
      window.chartOpacity = ${chartOpacity / 100};
    </script>`;
    let finalHtml = html;
    if (html.includes('</head>')) {
      finalHtml = html.replace('</head>', `${dataScript}\n</head>`);
    } else if (html.includes('<body>')) {
      finalHtml = html.replace('<body>', `<body>\n${dataScript}`);
    } else {
      finalHtml = `${dataScript}\n${html}`;
    }
    
    const blob = new Blob([finalHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${idea.replace(/\s+/g, '_').toLowerCase()}_${selectedTheme}_dashboard.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setHtmlLoading(false);
  };

  return (
    <Screen 
      title={`Step ${step} of 5`} 
      onBack={step > 1 ? handlePrev : onBack} 
      backLabel={step > 1 ? 'Back' : 'Name'}
      rightAction={
        <div className="flex items-center gap-2">
          {step < 5 && (
            <button onClick={handleNext} className="btn-primary px-6 py-2.5 text-sm rounded-full font-black shadow-lg">
              Next
            </button>
          )}
        </div>
      }
    >
      <div className="px-2 pb-10">
        <h2 className="text-3xl font-black text-center text-gray-800 dark:text-gray-100 mb-6 px-4 text-shadow-sm tracking-tight">
          {idea}
        </h2>

        <div className="flex justify-between items-center mb-10 px-4 py-8 glass-panel rounded-[2.5rem] shadow-2xl border-white/50 overflow-x-auto no-scrollbar">
          <div className="flex justify-between w-full min-w-[400px]">
            <Icon3D icon={<Database size={28}/>} label="Data" gradient="linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)" badge={selectedVariables.size} active={step === 1} onClick={() => setStep(1)} />
            <Icon3D icon={<Filter size={28}/>} label="Slicers" gradient="linear-gradient(135deg, #4ECDC4 0%, #556270 100%)" badge={selectedSlicers.size} active={step === 2} onClick={() => setStep(2)} />
            <Icon3D icon={<LayoutTemplate size={28}/>} label="Cards" gradient="linear-gradient(135deg, #FCA311 0%, #FFD166 100%)" badge={selectedCards.size} active={step === 3} onClick={() => setStep(3)} />
            <Icon3D icon={<PieChart size={28}/>} label="Charts" gradient="linear-gradient(135deg, #9D4EDD 0%, #C77DFF 100%)" badge={selectedCharts.size + customCharts.length} active={step === 4} onClick={() => setStep(4)} />
            <Icon3D icon={<Settings size={28}/>} label="Build" gradient="linear-gradient(135deg, #2EC4B6 0%, #CBF3F0 100%)" badge={0} active={step === 5} onClick={() => setStep(5)} />
          </div>
        </div>

        {loading || !suggestions ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-indigo-600 dark:text-indigo-400 mb-4" size={48} />
            <p className="text-gray-700 dark:text-gray-300 font-extrabold text-shadow-sm text-lg">Analyzing data for suggestions...</p>
            <p className="text-gray-500 dark:text-gray-400 font-bold mt-2 text-sm animate-pulse">This may take a few moments.</p>
          </div>
        ) : (
          <>
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <p className="text-sm text-gray-800 dark:text-gray-200 mb-6 text-center font-bold text-shadow-sm">
                  Select which data variables to include in your dashboard payload.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
                  {uniqueVariables.map(variable => {
                    const isSelected = selectedVariables.has(variable);
                    return (
                      <button 
                        key={variable} 
                        onClick={() => toggleSet(selectedVariables, variable, setSelectedVariables)}
                        className={`flex items-center justify-between p-4 rounded-full transition-all duration-300 ${
                          isSelected 
                            ? 'bg-indigo-600 text-white shadow-indigo-200/50 shadow-xl scale-[1.02] font-black' 
                            : 'bg-white/60 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-bold border border-white/40'
                        }`}
                      >
                        <span>{variable}</span>
                        {isSelected && <Check size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <p className="text-sm text-gray-800 dark:text-gray-200 mb-6 text-center font-bold text-shadow-sm">
                  Select columns to use as filters. <Sparkles size={14} className="inline text-yellow-500 mb-1"/> indicates AI suggestions.
                </p>
                
                <div className="flex gap-2 mb-8 px-2">
                  <input 
                    type="text" 
                    value={customInput}
                    onChange={e => setCustomInput(e.target.value)}
                    placeholder="Add custom slicer..." 
                    className="app-input flex-1 rounded-full"
                  />
                  <button onClick={() => handleAddCustom(setSelectedSlicers, selectedSlicers)} className="btn-primary px-6 rounded-full shadow-lg">
                    <Plus size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
                  {Array.from(new Set([...columns, ...Array.from(selectedSlicers)]))
                    .filter(col => isRelevant(col))
                    .map(col => {
                    const isSuggested = suggestions.slicers.includes(col);
                    const isSelected = selectedSlicers.has(col);
                    return (
                      <button 
                        key={col} 
                        onClick={() => toggleSet(selectedSlicers, col, setSelectedSlicers)}
                        className={`flex items-center justify-between p-4 rounded-full transition-all duration-300 ${
                          isSelected 
                            ? 'bg-emerald-600 text-white shadow-emerald-200/50 shadow-xl scale-[1.02] font-black' 
                            : 'bg-white/60 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-bold border border-white/40'
                        }`}
                      >
                        <div className="flex items-center">
                          <span>{col}</span>
                          {isSuggested && <Sparkles size={14} className="ml-2 text-yellow-500" />}
                        </div>
                        {isSelected && <Check size={20} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <p className="text-sm text-gray-800 dark:text-gray-200 mb-6 text-center font-bold text-shadow-sm">
                  Select the KPI cards you want to display at the top of your dashboard.
                </p>

                <div className="flex gap-2 mb-8 px-2">
                  <input 
                    type="text" 
                    value={customInput}
                    onChange={e => setCustomInput(e.target.value)}
                    placeholder="Add custom KPI card..." 
                    className="app-input flex-1 rounded-full"
                  />
                  <button onClick={() => handleAddCustom(setSelectedCards, selectedCards)} className="btn-primary px-6 rounded-full shadow-lg">
                    <Plus size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
                  {Array.from(new Set([...suggestions.cards, ...Array.from(selectedCards)]))
                    .filter(card => isRelevant(card))
                    .map(card => {
                    const isSelected = selectedCards.has(card);
                    return (
                      <button 
                        key={card} 
                        onClick={() => toggleSet(selectedCards, card, setSelectedCards)}
                        className={`flex items-center justify-between p-4 rounded-full transition-all duration-300 text-left ${
                          isSelected 
                            ? 'bg-amber-500 text-white shadow-amber-200/50 shadow-xl scale-[1.02] font-black' 
                            : 'bg-white/60 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-bold border border-white/40'
                        }`}
                      >
                        <span className="text-sm">{card}</span>
                        {isSelected && <Check size={20} className="shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <p className="text-sm text-gray-800 dark:text-gray-200 mb-6 text-center font-bold text-shadow-sm">
                  Select the charts and graphs to visualize your data. Add custom charts for complex analysis.
                </p>

                <div className="flex gap-2 mb-8 px-2">
                  <input 
                    type="text" 
                    value={customInput}
                    onChange={e => setCustomInput(e.target.value)}
                    placeholder="Add custom chart..." 
                    className="app-input flex-1 rounded-full"
                  />
                  <button onClick={() => handleAddCustom(setSelectedCharts, selectedCharts)} className="btn-primary px-6 rounded-full shadow-lg">
                    <Plus size={24} />
                  </button>
                </div>

                <div className="mb-10">
                  <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4 px-2 flex items-center">
                    <PieChart size={20} className="mr-2 text-indigo-500" />
                    Simple Illustrative Charts
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
                    {Array.from(new Set([...suggestions.charts.simple, ...Array.from(selectedCharts).filter(c => suggestions.charts.simple.includes(c))]))
                      .filter(chart => isRelevant(chart))
                      .map(chart => {
                      const isSelected = selectedCharts.has(chart);
                      return (
                        <button 
                          key={chart} 
                          onClick={() => toggleSet(selectedCharts, chart, setSelectedCharts)}
                          className={`flex items-center justify-between p-4 rounded-full transition-all duration-300 text-left ${
                            isSelected 
                              ? 'bg-indigo-600 text-white shadow-indigo-200/50 shadow-xl scale-[1.02] font-black' 
                              : 'bg-white/60 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-bold border border-white/40'
                          }`}
                        >
                          <span className="text-sm">{chart}</span>
                          {isSelected && <Check size={20} className="shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mb-10">
                  <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4 px-2 flex items-center">
                    <Sparkles size={20} className="mr-2 text-yellow-500" />
                    Complex Analytical Charts
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
                    {Array.from(new Set([...suggestions.charts.complex, ...Array.from(selectedCharts).filter(c => suggestions.charts.complex.includes(c))]))
                      .filter(chart => isRelevant(chart))
                      .map(chart => {
                      const isSelected = selectedCharts.has(chart);
                      return (
                        <button 
                          key={chart} 
                          onClick={() => toggleSet(selectedCharts, chart, setSelectedCharts)}
                          className={`flex items-center justify-between p-4 rounded-full transition-all duration-300 text-left ${
                            isSelected 
                              ? 'bg-purple-600 text-white shadow-purple-200/50 shadow-xl scale-[1.02] font-black' 
                              : 'bg-white/60 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-bold border border-white/40'
                          }`}
                        >
                          <span className="text-sm">{chart}</span>
                          {isSelected && <Check size={20} className="shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom charts that are not in suggestions */}
                {Array.from(selectedCharts).filter(c => !suggestions.charts.simple.includes(c) && !suggestions.charts.complex.includes(c)).length > 0 && (
                  <div className="mb-10">
                    <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4 px-2">Custom Added Charts</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2">
                      {Array.from(selectedCharts)
                        .filter(c => !suggestions.charts.simple.includes(c) && !suggestions.charts.complex.includes(c))
                        .map(chart => (
                        <button 
                          key={chart} 
                          onClick={() => toggleSet(selectedCharts, chart, setSelectedCharts)}
                          className="flex items-center justify-between p-4 rounded-full transition-all duration-300 text-left bg-emerald-600 text-white shadow-emerald-200/50 shadow-xl scale-[1.02] font-black"
                        >
                          <span className="text-sm">{chart}</span>
                          <Check size={20} className="shrink-0 ml-2" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-12 px-2">
                  <h3 className="text-xl font-black text-gray-800 dark:text-gray-200 mb-6 px-2 tracking-tight">Make Your Own Charts</h3>
                  
                  <div className="glass-panel p-6 mb-8 flex flex-col gap-6 rounded-[2rem]">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest ml-1">Chart Title</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Sales by Region" 
                        className="app-input rounded-full"
                        value={newChart.title || ''}
                        onChange={e => setNewChart({...newChart, title: e.target.value})}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest ml-1">Chart Type</label>
                        <select 
                          className="app-input w-full rounded-full"
                          value={newChart.type}
                          onChange={e => setNewChart({...newChart, type: e.target.value})}
                        >
                          <option value="bar">Bar Chart</option>
                          <option value="stacked-bar">Stacked Bar Chart</option>
                          <option value="line">Line Chart</option>
                          <option value="area">Area Chart</option>
                          <option value="pie">Pie Chart</option>
                          <option value="doughnut">Doughnut Chart</option>
                          <option value="scatter">Scatter Plot</option>
                          <option value="radar">Radar Chart</option>
                          <option value="polarArea">Polar Area Chart</option>
                          <option value="table">Data Table</option>
                          <option value="gauge">Gauge</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest ml-1">Aggregation</label>
                        <select 
                          className="app-input w-full rounded-full"
                          value={newChart.aggregation}
                          onChange={e => setNewChart({...newChart, aggregation: e.target.value})}
                        >
                          <option value="sum">Sum</option>
                          <option value="average">Average</option>
                          <option value="count">Count</option>
                          <option value="min">Minimum</option>
                          <option value="max">Maximum</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest ml-1">X-Axis</label>
                        <select 
                          className="app-input w-full rounded-full"
                          value={newChart.xAxis || ''}
                          onChange={e => setNewChart({...newChart, xAxis: e.target.value})}
                        >
                          <option value="">Select X-Axis...</option>
                          {columns.filter(c => selectedVariables.has(c) || selectedSlicers.has(c)).map(col => <option key={col} value={col}>{col}</option>)}
                        </select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest ml-1">Y-Axis</label>
                        <select 
                          className="app-input w-full rounded-full"
                          value={newChart.yAxis || ''}
                          onChange={e => setNewChart({...newChart, yAxis: e.target.value})}
                        >
                          <option value="">Select Y-Axis...</option>
                          {columns.filter(c => selectedVariables.has(c)).map(col => <option key={col} value={col}>{col}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-full border border-indigo-100 dark:border-indigo-800">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-widest">Chart Opacity</label>
                        <span className="text-sm font-black text-indigo-700 dark:text-indigo-300">{chartOpacity}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="100" 
                        value={chartOpacity}
                        onChange={e => setChartOpacity(parseInt(e.target.value))}
                        className="w-full h-3 bg-indigo-200 dark:bg-indigo-800 rounded-full appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <button 
                      onClick={handleAddCustomChart}
                      disabled={!newChart.title || !newChart.xAxis || !newChart.yAxis}
                      className="btn-primary mt-2 py-4 rounded-full flex items-center justify-center disabled:opacity-50 font-black text-lg shadow-xl"
                    >
                      <Plus size={24} className="mr-2" /> Add Custom Chart
                    </button>
                  </div>

                  {customCharts.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h4 className="text-sm font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest ml-2">Your Custom Charts</h4>
                      {customCharts.map(chart => (
                        <div 
                          key={chart.id} 
                          className="flex items-center justify-between p-4 bg-white/80 dark:bg-slate-800/80 rounded-full border border-white/40 shadow-md"
                        >
                          <div className="flex flex-col">
                            <span className="font-black text-gray-800 dark:text-gray-100">{chart.title}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 font-bold">
                              {chart.type.toUpperCase()} | X: {chart.xAxis} | Y: {chart.yAxis}
                            </span>
                          </div>
                          <button onClick={() => handleRemoveCustomChart(chart.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors">
                            <Trash2 size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <p className="text-sm text-gray-800 dark:text-gray-200 mb-8 text-center font-bold text-shadow-sm">
                  Review your selections and generate your dashboard.
                </p>
                
                <div className="color-card p-10 mb-12 rounded-[3rem] shadow-2xl border-white/60">
                  <h3 className="font-black text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-800 pb-6 mb-8 text-3xl tracking-tighter">Summary</h3>
                  <div className="grid grid-cols-2 gap-8">
                    <div className="flex flex-col p-6 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-full border border-indigo-100/50 dark:border-indigo-800/50 items-center justify-center">
                      <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Variables</span>
                      <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{selectedVariables.size}</span>
                    </div>
                    <div className="flex flex-col p-6 bg-emerald-50/50 dark:bg-emerald-900/20 rounded-full border border-emerald-100/50 dark:border-emerald-800/50 items-center justify-center">
                      <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Slicers</span>
                      <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400">{selectedSlicers.size}</span>
                    </div>
                    <div className="flex flex-col p-6 bg-amber-50/50 dark:bg-amber-900/20 rounded-full border border-amber-100/50 dark:border-amber-800/50 items-center justify-center">
                      <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Cards</span>
                      <span className="text-4xl font-black text-amber-500 dark:text-amber-400">{selectedCards.size}</span>
                    </div>
                    <div className="flex flex-col p-6 bg-purple-50/50 dark:bg-purple-900/20 rounded-full border border-purple-100/50 dark:border-purple-800/50 items-center justify-center">
                      <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">Charts</span>
                      <span className="text-4xl font-black text-purple-600 dark:text-purple-400">{selectedCharts.size + customCharts.length}</span>
                    </div>
                  </div>
                  
                  {(selectedSlicers.size === 0 && selectedCards.size === 0 && selectedCharts.size === 0 && customCharts.length === 0) && (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-8 font-black text-center bg-red-50 dark:bg-red-900/20 p-6 rounded-full border border-red-100 dark:border-red-800/50">You haven't selected any components yet!</p>
                  )}
                </div>

                <div className="flex flex-col gap-6 mt-10 px-4">
                  <div className="glass-panel p-8 rounded-[3rem] shadow-2xl border-white/50 mb-6">
                    <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100 mb-6 text-center">Select Dashboard Theme</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {THEMES.map(theme => (
                        <button
                          key={theme.id}
                          onClick={() => setSelectedTheme(theme.id)}
                          className={`flex items-center p-4 rounded-2xl transition-all duration-300 text-left border ${
                            selectedTheme === theme.id 
                              ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-200/50 scale-[1.02]' 
                              : 'bg-white/60 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 border-white/40 hover:bg-white/80 dark:hover:bg-slate-700/80'
                          }`}
                        >
                          <div className={`p-3 rounded-xl mr-4 ${selectedTheme === theme.id ? 'bg-white/20' : 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400'}`}>
                            {theme.icon}
                          </div>
                          <div>
                            <p className="font-bold text-lg">{theme.name}</p>
                            <p className={`text-sm ${selectedTheme === theme.id ? 'text-indigo-100' : 'text-gray-500 dark:text-gray-400'}`}>{theme.desc}</p>
                          </div>
                          {selectedTheme === theme.id && <Check size={24} className="ml-auto" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={downloadHTMLDashboard} 
                    disabled={htmlLoading}
                    className="btn-primary w-full py-10 text-3xl shadow-2xl flex items-center justify-center relative overflow-hidden group rounded-full font-black tracking-tighter"
                    style={{ background: 'linear-gradient(135deg, #007aff 0%, #00c6ff 100%)' }}
                  >
                    <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-1000 -translate-x-full skew-x-12"></div>
                    {htmlLoading ? <Loader2 className="animate-spin mr-5" size={40}/> : <FileCode2 size={40} className="mr-5"/>}
                    {htmlLoading ? 'Building your dashboard...' : 'Build Dashboard'}
                  </button>

                  {htmlLoading && (
                    <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-4 mt-2 text-center animate-pulse">
                      <p className="text-indigo-700 dark:text-indigo-300 font-bold text-lg">
                        AI is writing the code for your dashboard. This may take up to a minute...
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Screen>
  );
}
