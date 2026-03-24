import React, { useRef, useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { motion } from 'motion/react';
import { Screen } from '../components/Screen';
import { Upload, LayoutDashboard, BarChart3, PieChart, LineChart, Sparkles, DollarSign, Users, Activity, Moon, Sun, ArrowRight, ChevronLeft } from 'lucide-react';

interface UploadScreenProps {
  onDataLoaded: (data: any[], columns: string[]) => void;
}

export function UploadScreen({ onDataLoaded }: UploadScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [uploadedData, setUploadedData] = useState<{data: any[], columns: string[]} | null>(null);

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        if (data.length === 0) {
          setError('The uploaded file is empty.');
          return;
        }

        const columns = Object.keys(data[0] as object);
        setUploadedData({ data, columns });
        setError(null);
      } catch (err) {
        setError('Failed to read the file. Please ensure it is a valid Excel or CSV file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <Screen showFooter={true} showHeader={false}>
      <div className="absolute top-4 right-4 z-50">
        <button 
          onClick={toggleDarkMode} 
          className="p-3 rounded-full glass-panel hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-gray-600 dark:text-gray-300 shadow-md"
          title="Toggle Dark Mode"
        >
          {isDark ? <Sun size={24} /> : <Moon size={24} />}
        </button>
      </div>
      <div className="relative w-full h-full flex flex-col items-center justify-center">
        
        {/* Background Floating Metrics & Charts */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 hidden lg:block">
          {/* Top Left - Revenue */}
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[12%] left-[8%] xl:left-[12%] glass-panel p-4 rounded-2xl shadow-sm flex items-center gap-4 border-green-200/50 bg-white/50 dark:bg-slate-800/50 dark:border-green-500/30 backdrop-blur-md">
            <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-xl"><DollarSign size={24} className="text-green-600 dark:text-green-400" /></div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Revenue</p>
              <p className="text-lg font-extrabold text-gray-800 dark:text-gray-100">$2.4M <span className="text-green-500 text-xs ml-1">↑ 12%</span></p>
            </div>
          </motion.div>

          {/* Top Right - Users */}
          <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute top-[15%] right-[8%] xl:right-[12%] glass-panel p-4 rounded-2xl shadow-sm flex items-center gap-4 border-blue-200/50 bg-white/50 dark:bg-slate-800/50 dark:border-blue-500/30 backdrop-blur-md">
            <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-xl"><Users size={24} className="text-blue-600 dark:text-blue-400" /></div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Active Users</p>
              <p className="text-lg font-extrabold text-gray-800 dark:text-gray-100">84.2K <span className="text-green-500 text-xs ml-1">↑ 5%</span></p>
            </div>
          </motion.div>

          {/* Middle Left - Bar Chart */}
          <motion.div animate={{ y: [0, 15, 0], rotate: [-2, 2, -2] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} className="absolute top-[45%] left-[5%] xl:left-[8%] glass-panel p-5 rounded-2xl shadow-sm border-pink-200/50 bg-white/50 dark:bg-slate-800/50 dark:border-pink-500/30 backdrop-blur-md">
            <BarChart3 size={32} className="text-pink-500 mb-3" />
            <div className="flex items-end gap-2 h-12">
              <div className="w-3 bg-pink-300 dark:bg-pink-400/60 rounded-t-sm h-5"></div>
              <div className="w-3 bg-pink-400 dark:bg-pink-500/70 rounded-t-sm h-8"></div>
              <div className="w-3 bg-pink-500 dark:bg-pink-500 rounded-t-sm h-12"></div>
              <div className="w-3 bg-pink-600 dark:bg-pink-600 rounded-t-sm h-9"></div>
            </div>
          </motion.div>

          {/* Middle Right - Line Chart */}
          <motion.div animate={{ y: [0, -15, 0], rotate: [2, -2, 2] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }} className="absolute top-[42%] right-[5%] xl:right-[8%] glass-panel p-5 rounded-2xl shadow-sm border-purple-200/50 bg-white/50 dark:bg-slate-800/50 dark:border-purple-500/30 backdrop-blur-md">
            <LineChart size={32} className="text-purple-500 mb-3" />
            <div className="w-20 h-12 relative">
              <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                <path d="M0,50 L20,30 L40,40 L60,10 L80,20 L100,0" fill="none" stroke="#a855f7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </motion.div>

          {/* Bottom Left - Conversion */}
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 2 }} className="absolute bottom-[20%] left-[10%] xl:left-[15%] glass-panel p-4 rounded-2xl shadow-sm flex items-center gap-4 border-orange-200/50 bg-white/50 dark:bg-slate-800/50 dark:border-orange-500/30 backdrop-blur-md">
            <div className="bg-orange-100 dark:bg-orange-900/50 p-3 rounded-xl"><Activity size={24} className="text-orange-600 dark:text-orange-400" /></div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Conversion</p>
              <p className="text-lg font-extrabold text-gray-800 dark:text-gray-100">4.8% <span className="text-orange-500 text-xs ml-1">↓ 1%</span></p>
            </div>
          </motion.div>

          {/* Bottom Right - Pie Chart */}
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }} className="absolute bottom-[18%] right-[10%] xl:right-[15%] glass-panel p-4 rounded-2xl shadow-sm flex items-center gap-4 border-teal-200/50 bg-white/50 dark:bg-slate-800/50 dark:border-teal-500/30 backdrop-blur-md">
            <PieChart size={32} className="text-teal-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Market Share</p>
              <div className="w-20 h-3 bg-gray-200 dark:bg-gray-700 rounded-full mt-2 overflow-hidden flex">
                <div className="h-full bg-teal-500 w-1/2"></div>
                <div className="h-full bg-indigo-500 w-1/3"></div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Central Upload Area */}
        <div className="z-10 flex flex-col items-center w-full max-w-xl glass-panel p-8 md:p-12 rounded-[3rem] border-white/80 dark:border-white/10 shadow-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl">
          
          {/* Complete App Logo */}
          <div className="flex items-center gap-6 mb-10">
            <motion.div 
              animate={{ scale: [1, 1.05, 1], rotate: [0, 5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-24 h-24 md:w-28 md:h-28 icon-container flex items-center justify-center shadow-2xl relative shrink-0 rounded-full" 
              style={{ background: 'linear-gradient(135deg, #007aff 0%, #00c6ff 100%)' }}
            >
              <LayoutDashboard size={48} className="text-white drop-shadow-lg" />
              <Sparkles size={24} className="text-yellow-300 absolute -top-3 -right-3 animate-pulse" />
            </motion.div>
            <div className="flex flex-col justify-center text-left">
              <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tighter leading-none mb-1">
                AI Dashboard
              </h1>
              <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 tracking-tighter leading-none">
                Maker
              </h1>
            </div>
          </div>
          
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-4 tracking-tight text-center leading-tight">
            {uploadedData ? 'Ready to Build!' : 'Upload Your Data'}
          </h2>
          
          <p className="text-gray-600 dark:text-gray-400 text-center mb-8 text-base md:text-lg font-bold leading-relaxed max-w-sm">
            {uploadedData ? 'Your data is processed. Choose a format to start building your dashboard.' : 'Instantly generate an AI-powered interactive dashboard from your spreadsheet.'}
          </p>

          <div className="w-full flex flex-col items-center px-2">
            {!uploadedData ? (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary w-full text-xl md:text-2xl py-6 shadow-2xl hover:scale-[1.02] transition-all duration-300 rounded-full flex items-center justify-center gap-3"
              >
                <Upload size={28} />
                Choose File
              </button>
            ) : (
              <div className="flex flex-col gap-5 w-full">
                <button 
                  onClick={() => onDataLoaded(uploadedData.data, uploadedData.columns)} 
                  className="btn-success w-full py-6 text-xl shadow-xl flex items-center justify-center rounded-full hover:scale-[1.02] transition-all"
                >
                  Create Dashboard
                  <ArrowRight size={24} className="ml-3" />
                </button>

                <button 
                  onClick={() => {
                    setUploadedData(null);
                    setError(null);
                  }} 
                  className="bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-6 mt-2 flex items-center justify-center shadow-lg hover:scale-[1.02] transition-all rounded-full border border-gray-300 dark:border-slate-700"
                >
                  <ChevronLeft size={24} className="mr-2" />
                  <span className="text-xl font-bold tracking-tight">Go Back</span>
                </button>
              </div>
            )}
            
            {!uploadedData && (
              <div className="mt-6 flex items-start gap-3 px-2 bg-emerald-50/50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-100/50 dark:border-emerald-800/30">
                <div className="text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold leading-relaxed">
                  <strong>100% Safe & Private.</strong> Processed locally. Data is permanently deleted when you close the app.
                </p>
              </div>
            )}

            {error && (
              <p className="text-red-500 text-center mt-4 font-bold text-sm bg-red-100 dark:bg-red-900/30 px-4 py-3 rounded-xl w-full">{error}</p>
            )}
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            onChange={handleFileUpload}
          />
        </div>
      </div>
    </Screen>
  );
}
