import React from 'react';
import { Plus, MessageSquare, Trash2, LogOut, ChevronLeft, LayoutDashboard, Settings } from 'lucide-react';
import { logout } from '../firebase';

interface Chat {
  id: string;
  title: string;
}

interface Props {
  chats: Chat[];
  currentChatId: string | null;
  onChatSelect: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onBackToDashboard: () => void;
  onOpenSettings: () => void;
  user: any;
}

const ChatSidebar: React.FC<Props> = ({ chats, currentChatId, onChatSelect, onNewChat, onDeleteChat, onBackToDashboard, onOpenSettings, user }) => {
  return (
    <div className="w-64 bg-zinc-950 text-zinc-100 flex flex-col h-full border-r border-zinc-900">
      <div className="p-4 space-y-2">
        <button
          onClick={onBackToDashboard}
          className="w-full flex items-center gap-2 px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-colors text-sm font-medium"
        >
          <ChevronLeft size={16} />
          Dashboard
        </button>
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-zinc-100 text-zinc-950 rounded-lg hover:bg-zinc-200 transition-colors text-sm font-bold shadow-lg"
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1 py-4">
        <div className="px-3 mb-2">
          <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-600">Recent Chats</p>
        </div>
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
              currentChatId === chat.id ? 'bg-zinc-900 text-white border border-zinc-800' : 'hover:bg-zinc-900/50 text-zinc-500 hover:text-zinc-300'
            }`}
            onClick={() => onChatSelect(chat.id)}
          >
            <MessageSquare size={16} className="shrink-0" />
            <span className="flex-1 truncate text-xs font-medium">{chat.title}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteChat(chat.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-zinc-900 bg-zinc-950/50 space-y-4">
        <div className="flex items-center gap-3">
          <img src={user?.photoURL || 'https://picsum.photos/seed/user/40/40'} alt="User" className="w-8 h-8 rounded-full border border-zinc-800" referrerPolicy="no-referrer" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate italic serif">{user?.displayName || 'User'}</p>
            <p className="text-[10px] text-zinc-600 truncate font-mono">{user?.email}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-2 px-3 py-2 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-tighter"
          >
            <Settings size={12} />
            Settings
          </button>
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 px-3 py-2 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-tighter"
          >
            <LogOut size={12} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;
