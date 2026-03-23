
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Mic, Camera, Type, Navigation, Info, Settings, 
  Menu, Image as ImageIcon, Zap, ChevronLeft, Volume2, AlertTriangle
} from 'lucide-react';
import { AppMode } from './types';
import CameraFeed, { CameraHandle } from './components/CameraFeed';
import ActionCard from './components/ActionCard';
const speak = (text: string) => {
  const utter = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.speak(utter);
};


const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isSplash, setIsSplash] = useState(true);
  const cameraRef = useRef<CameraHandle>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSplash(false);
      speak("Iam sai kiran with y team completed this Project under the Guidance of malsoru sir.The main aim of the project is to help the visually impaired people.Now we will get Started. Tap a button or the center mic.");
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const processVision = async () => {
  if (!cameraRef.current) return;
  setIsProcessing(true);

  try {
    const data: { objects?: string[]; text?: string[] } =
      await cameraRef.current.captureFrame();

    if (!data) throw new Error("Photo upload chryu ra");

    const objects = data.objects?.length ? data.objects.join(", ") : "nothing detected";
    const text = data.text?.length ? data.text.join(", ") : "no text found";

    const message = `I see ${objects}. Text detected: ${text}`;
    setResult(message);
    speak(message);

  } catch (error) {
    console.error(error);
    speak("Error detecting objects.");
  } finally {
    setIsProcessing(false);
  }
};


  const handleAction = async (targetMode: AppMode) => {
    setMode(targetMode);
    setResult(null);

    let prompt = "";
    
    switch(targetMode) {
      case AppMode.OBJECT_DETECTION:
        prompt = "Identify main objects quickly.";
        speak("Scanning.");
        processVision();
        break;
      case AppMode.READ_TEXT:
        prompt = "Read main text only.";
        speak("Reading.");
        processVision();
        break;
      case AppMode.NAVIGATION:
        prompt = "Describe the immediate path briefly.";
        speak("Checking path.");
        processVision();
        break;
      case AppMode.VOICE_ASSISTANT:
        speak("Checking surroundings.");
        processVision();
        break;
      default:
        return;
    }
  };

  const handleEmergency = () => {
    speak("Emergency triggered. Calling help.");
    alert("Emergency SOS Simulation triggered.");
  };

  if (isSplash) {
    return (
      <div className="fixed inset-0 bg-slate-900 flex flex-col items-center justify-center z-50">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 rounded-full animate-pulse"></div>
          <div className="relative p-8 bg-slate-800 rounded-full border border-blue-500/30">
            <Zap className="w-16 h-16 text-blue-400 fill-blue-400" />
          </div>
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-white mb-2">VISION ASSIST</h1>
        <p className="text-blue-400 font-medium tracking-widest uppercase text-xs text-center px-4">Instant Awareness</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative overflow-hidden bg-slate-950 select-none">
      {/* Header */}
      <header className="px-6 py-6 flex items-center justify-between border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-md z-10">
        {mode !== AppMode.HOME ? (
          <button 
            onClick={() => { setMode(AppMode.HOME); setResult(null); }}
            className="p-3 -ml-2 text-white bg-slate-800 rounded-full"
            aria-label="Back to home"
          >
            <ChevronLeft size={32} />
          </button>
        ) : (
          <button className="p-2 -ml-2 text-slate-400">
            <Menu size={32} />
          </button>
        )}
        <h1 className="text-xl font-black tracking-tight text-white uppercase italic">
          {mode === AppMode.HOME ? "Vision AI" : mode.split('_').join(' ')}
        </h1>
        <button 
          onClick={() => setMode(AppMode.SETTINGS)}
          className="p-2 -mr-2 text-slate-400"
          aria-label="Settings"
        >
          <Settings size={32} />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-40">
        <div className="p-4 space-y-4">
          <div className="relative">
            <CameraFeed 
              ref={cameraRef}
              className="w-full aspect-square shadow-2xl shadow-blue-500/10 border-4 border-slate-900" 
            />
            {isProcessing && (
              <div className="absolute inset-0 bg-blue-600/20 backdrop-blur-sm flex items-center justify-center rounded-2xl z-20">
                <div className="w-20 h-20 border-8 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            
            <div className="absolute top-4 right-4 z-30">
               <div className="bg-slate-900/80 backdrop-blur text-white px-3 py-1 rounded-full border border-white/20 flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'}`}></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest">{isProcessing ? 'Thinking' : 'Ready'}</span>
               </div>
            </div>

            {result && !isProcessing && (
              <div className="absolute inset-0 bg-slate-950/90 p-8 flex items-center justify-center text-center rounded-2xl animate-in fade-in zoom-in duration-200 z-40">
                <div className="space-y-6">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-blue-500/50">
                    <Volume2 className="text-white w-8 h-8" />
                  </div>
                  <p className="text-2xl font-bold leading-tight text-white">
                    {result}
                  </p>
                  <button 
                    onClick={() => setResult(null)}
                    className="w-full py-4 bg-slate-800 rounded-2xl text-sm font-black uppercase tracking-widest text-blue-400 border border-slate-700"
                  >
                    Tap to Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          {mode === AppMode.HOME && (
            <div className="grid grid-cols-2 gap-4">
              <ActionCard 
                title="Objects"
                icon={<Camera size={32} />}
                onClick={() => handleAction(AppMode.OBJECT_DETECTION)}
                className="h-40"
              />
              <ActionCard 
                title="Navigation"
                icon={<Navigation size={32} />}
                onClick={() => handleAction(AppMode.NAVIGATION)}
                className="h-40"
              />
              <ActionCard 
                title="Read Text"
                icon={<Type size={32} />}
                onClick={() => handleAction(AppMode.READ_TEXT)}
                className="h-40"
              />
              <button
                onClick={handleEmergency}
                className="flex flex-col items-center justify-center p-6 bg-red-600/20 hover:bg-red-600/30 transition-all rounded-3xl border-2 border-red-500/50 active:scale-95 h-40"
                aria-label="Emergency SOS"
              >
                <div className="text-red-500 mb-4 scale-150">
                  <AlertTriangle size={32} />
                </div>
                <span className="text-sm font-black tracking-wider uppercase text-red-500">
                  SOS Help
                </span>
              </button>
            </div>
          )}

          {mode === AppMode.SETTINGS && (
            <div className="space-y-4 p-2 animate-in slide-in-from-bottom-10 duration-300">
              <section className="bg-slate-900 rounded-3xl p-8 border border-slate-800">
                <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-8 italic">Audio Options</h3>
                <div className="space-y-10">
                  <div className="space-y-4">
                    <label className="flex justify-between text-sm font-bold text-slate-400 uppercase">
                      Voice Speed <span>Fast</span>
                    </label>
                    <input type="range" defaultValue="80" className="w-full h-4 bg-slate-800 rounded-full appearance-none cursor-pointer accent-blue-500" />
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-8 flex flex-col items-center bg-gradient-to-t from-slate-950 via-slate-950 to-transparent z-50">
        <div className="relative group">
          <div className="absolute inset-0 bg-blue-600 rounded-full blur-2xl opacity-20 animate-pulse"></div>
          <button 
            onClick={() => handleAction(AppMode.VOICE_ASSISTANT)}
            className="relative p-8 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-2xl shadow-blue-500/50 transition-all active:scale-90"
            disabled={isProcessing}
            aria-label="Activate Voice Assistant"
          >
            <Mic size={48} className={isProcessing ? 'animate-pulse' : ''} />
          </button>
        </div>
        <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-blue-500/60">
          Hold for assistant
        </p>
      </div>
    </div>
  );
};

export default App;
