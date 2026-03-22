import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Code, ChevronLeft, History, MessageSquare, Brain, CheckCircle2, RotateCcw, Cpu } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GEMINI_MODELS } from '../constants';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  thinking?: string;
  summary?: string;
  status?: 'generating' | 'completed';
}

interface Version {
  id: string;
  code: string;
  createdAt: any;
  description: string;
}

interface Props {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  chatTitle: string;
  onUpdateTitle: (title: string) => void;
  onBack: () => void;
  versions: Version[];
  onRevertVersion: (code: string) => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
}

const ChatArea: React.FC<Props> = ({ 
  messages, 
  onSendMessage, 
  isLoading, 
  chatTitle, 
  onUpdateTitle, 
  onBack, 
  versions, 
  onRevertVersion,
  selectedModel,
  onModelChange
}) => {
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'versions'>('chat');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(chatTitle);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEditedTitle(chatTitle);
  }, [chatTitle]);

  const handleTitleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (editedTitle.trim() && editedTitle !== chatTitle) {
      onUpdateTitle(editedTitle);
    }
    setIsEditingTitle(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 border-r border-zinc-900">
      {/* App Info Header */}
      <div className="p-4 border-b border-zinc-900 flex items-center gap-3 bg-zinc-950/50 backdrop-blur-sm sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-md transition-colors"
          title="Back to Dashboard"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          {isEditingTitle ? (
            <form onSubmit={handleTitleSubmit} className="flex items-center">
              <input
                autoFocus
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onBlur={handleTitleSubmit}
                className="bg-zinc-900 text-sm font-bold italic serif text-white border-none focus:ring-1 focus:ring-zinc-700 rounded px-1 w-full"
              />
            </form>
          ) : (
            <h2 
              onClick={() => setIsEditingTitle(true)}
              className="text-sm font-bold italic serif truncate cursor-pointer hover:text-zinc-300 transition-colors"
              title="Click to edit title"
            >
              {chatTitle || 'Untitled App'}
            </h2>
          )}
          <div className="flex items-center gap-2">
            <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest">Editing Mode</p>
            <span className="text-[10px] text-zinc-800">•</span>
            <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-mono">
              <Cpu size={10} />
              {GEMINI_MODELS.find(m => m.id === selectedModel)?.name}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-900">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-all ${
            activeTab === 'chat' ? 'text-white border-b-2 border-white' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <MessageSquare size={14} />
          Chat
        </button>
        <button
          onClick={() => setActiveTab('versions')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-all ${
            activeTab === 'versions' ? 'text-white border-b-2 border-white' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <History size={14} />
          Versions ({versions.length})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {activeTab === 'chat' ? (
          <div className="p-4 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 space-y-4">
                <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-800 shadow-xl">
                  <Code size={32} className="text-zinc-400" />
                </div>
                <div className="space-y-2 max-w-md px-4">
                  <h2 className="text-xl font-semibold text-zinc-100 italic serif">Improve your app</h2>
                  <p className="text-sm text-zinc-500 font-mono">
                    Describe the changes or features you want to add, and I'll update the code.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {msg.role === 'model' && msg.thinking && (
                    <div className="w-full mb-2 p-3 bg-zinc-900/50 border border-zinc-800 rounded-xl text-xs text-zinc-400 italic">
                      <div className="flex items-center gap-2 mb-1 text-zinc-500 not-italic font-bold uppercase tracking-tighter">
                        <Brain size={12} />
                        Thinking Process
                      </div>
                      {msg.thinking}
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[90%] p-3 rounded-2xl shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                        : 'bg-zinc-900 text-zinc-200 border border-zinc-800'
                    }`}
                  >
                    <div className="prose prose-invert prose-xs max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>

                  {msg.role === 'model' && msg.summary && (
                    <div className="w-full mt-2 p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-xs text-emerald-100/70">
                      <div className="flex items-center gap-2 mb-1 text-emerald-500 font-bold uppercase tracking-tighter">
                        <CheckCircle2 size={12} />
                        Key Changes
                      </div>
                      <ReactMarkdown>{msg.summary}</ReactMarkdown>
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {versions.length === 0 ? (
              <div className="text-center py-20 text-zinc-500 font-mono text-xs italic">
                No versions recorded yet.
              </div>
            ) : (
              versions.map((v) => (
                <div key={v.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2 group hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                      {formatDate(v.createdAt)}
                    </span>
                    <button
                      onClick={() => onRevertVersion(v.code)}
                      className="flex items-center gap-1.5 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-[10px] font-bold uppercase tracking-tighter transition-all opacity-0 group-hover:opacity-100"
                    >
                      <RotateCcw size={10} />
                      Revert
                    </button>
                  </div>
                  <p className="text-xs text-zinc-300 line-clamp-2 italic serif">
                    "{v.description}"
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {activeTab === 'chat' && (
        <div className="p-4 border-t border-zinc-900 bg-zinc-950 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-mono text-zinc-400">
              <Cpu size={12} />
              <select
                value={selectedModel}
                onChange={(e) => onModelChange(e.target.value)}
                className="bg-transparent border-none focus:ring-0 cursor-pointer hover:text-white transition-colors"
                disabled={isLoading}
              >
                {GEMINI_MODELS.map(model => (
                  <option key={model.id} value={model.id} className="bg-zinc-900">
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask to modify code..."
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all placeholder:text-zinc-600"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-zinc-100 text-zinc-950 p-3 rounded-xl hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatArea;
