import React, { useState } from 'react';
import { X, Key, Save, AlertCircle, Cpu } from 'lucide-react';
import { GEMINI_MODELS } from '../constants';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  selectedModel: string;
  onSave: (key: string, model: string) => void;
}

const SettingsModal: React.FC<Props> = ({ isOpen, onClose, apiKey, selectedModel, onSave }) => {
  const [tempKey, setTempKey] = useState(apiKey);
  const [tempModel, setTempModel] = useState(selectedModel);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700 mx-auto mb-4">
            <Key size={24} className="text-zinc-100" />
          </div>
          <h2 className="text-2xl font-bold italic serif mb-2">API Configuration</h2>
          <p className="text-zinc-500 text-sm">
            Provide your Gemini API key and select a model to enable AI-powered programming.
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 ml-1">Gemini API Key</label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <input
                type="password"
                placeholder="Enter your API key..."
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 ml-1">Preferred Model</label>
            <div className="relative">
              <Cpu className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <select
                value={tempModel}
                onChange={(e) => setTempModel(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all appearance-none cursor-pointer"
              >
                {GEMINI_MODELS.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[10px] text-zinc-600 ml-1">
              {GEMINI_MODELS.find(m => m.id === tempModel)?.description}
            </p>
          </div>

          <div className="p-4 bg-zinc-950/50 border border-zinc-800 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 text-zinc-400">
              <AlertCircle size={14} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Security Note</span>
            </div>
            <p className="text-[10px] text-zinc-500 leading-relaxed">
              Your API key is stored securely in your user profile. It is only used to communicate with Google's Gemini API.
            </p>
          </div>

          <button
            onClick={() => {
              onSave(tempKey, tempModel);
              onClose();
            }}
            className="w-full py-3 bg-zinc-100 text-zinc-950 rounded-xl font-bold hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <Save size={18} />
            Save Configuration
          </button>
          
          <p className="text-center">
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] text-zinc-500 hover:text-zinc-300 underline underline-offset-4"
            >
              Get a free API key from Google AI Studio
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
