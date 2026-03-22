import React from 'react';
import { Plus, MessageSquare, Trash2, LogOut, Code2, Clock, ChevronRight, Settings } from 'lucide-react';
import { logout } from '../firebase';

interface Chat {
  id: string;
  title: string;
  updatedAt: any;
}

interface Props {
  chats: Chat[];
  onChatSelect: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onOpenSettings: () => void;
  user: any;
}

const Dashboard: React.FC<Props> = ({ chats, onChatSelect, onNewChat, onDeleteChat, onOpenSettings, user }) => {
  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="h-16 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center">
              <Code2 size={20} className="text-zinc-950" />
            </div>
            <span className="text-xl font-bold italic serif tracking-tight">Atoms AI Studio</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full">
              <img src={user?.photoURL || 'https://picsum.photos/seed/user/40/40'} alt="User" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
              <span className="text-xs font-medium text-zinc-300 truncate max-w-[100px]">{user?.displayName || 'User'}</span>
            </div>
            <button 
              onClick={onOpenSettings}
              className="p-2 text-zinc-500 hover:text-white transition-colors"
              title="Settings"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={logout}
              className="p-2 text-zinc-500 hover:text-white transition-colors"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-bold italic serif mb-2">Welcome back, {user?.displayName?.split(' ')[0]}</h1>
            <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">Your AI-powered workspace</p>
          </div>
          <button
            onClick={onNewChat}
            className="flex items-center gap-2 px-6 py-3 bg-zinc-100 text-zinc-950 rounded-2xl font-bold hover:bg-zinc-200 transition-all shadow-xl hover:scale-105 active:scale-95"
          >
            <Plus size={20} />
            Create New App
          </button>
        </div>

        {chats.length === 0 ? (
          <div className="h-64 border-2 border-dashed border-zinc-900 rounded-3xl flex flex-col items-center justify-center text-center p-8">
            <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-800 mb-4">
              <Plus size={24} className="text-zinc-500" />
            </div>
            <h3 className="text-lg font-bold italic serif mb-2">No apps yet</h3>
            <p className="text-zinc-500 text-sm max-w-xs mb-6">Start your first project and watch the AI build it for you.</p>
            <button
              onClick={onNewChat}
              className="px-4 py-2 bg-zinc-800 text-zinc-100 rounded-lg text-sm font-semibold hover:bg-zinc-700 transition-all"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => onChatSelect(chat.id)}
                className="group relative bg-zinc-900/50 border border-zinc-900 rounded-3xl p-6 hover:border-zinc-700 hover:bg-zinc-900 transition-all cursor-pointer flex flex-col h-48"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700 group-hover:bg-zinc-700 transition-colors">
                    <MessageSquare size={20} className="text-zinc-400 group-hover:text-white" />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-red-400 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <h3 className="text-lg font-bold italic serif mb-2 truncate group-hover:text-white transition-colors">
                  {chat.title}
                </h3>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-500 text-xs font-mono">
                    <Clock size={12} />
                    {formatDate(chat.updatedAt)}
                  </div>
                  <ChevronRight size={16} className="text-zinc-700 group-hover:text-zinc-300 transform group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="py-8 border-t border-zinc-900 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-zinc-600 font-mono uppercase tracking-widest">Atoms AI Studio • Built with Gemini 3.1 Pro</p>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
