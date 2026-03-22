import React, { useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  loginWithGoogle, 
  logout, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp, 
  OperationType, 
  handleFirestoreError,
  User
} from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { generateCodeStream, summarizeTitle } from './services/geminiService';
import ChatSidebar from './components/ChatSidebar';
import ChatArea from './components/ChatArea';
import CodePreview from './components/CodePreview';
import ErrorBoundary from './components/ErrorBoundary';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import SettingsModal from './components/SettingsModal';
import { Loader2, Globe, Copy, ExternalLink } from 'lucide-react';

type ViewState = 'landing' | 'dashboard' | 'editor';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [view, setView] = useState<ViewState>('landing');
  const [chats, setChats] = useState<any[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentCode, setCurrentCode] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-3.1-pro-preview');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [isPublishedView, setIsPublishedView] = useState(false);

  // Auth listener
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const publishId = params.get('p');
    if (publishId) {
      const fetchPublished = async () => {
        try {
          const docRef = doc(db, 'publishedApps', publishId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setCurrentCode(docSnap.data().code);
            setIsPublishedView(true);
          }
        } catch (error) {
          console.error("Error fetching published app:", error);
        }
      };
      fetchPublished();
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Save user to Firestore and fetch API key
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            setGeminiApiKey(userDoc.data().geminiApiKey || '');
            setGeminiModel(userDoc.data().geminiModel || 'gemini-3.1-pro-preview');
          }
          
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            updatedAt: serverTimestamp()
          }, { merge: true });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
        }
        setView('dashboard');
      } else {
        setView('landing');
        setGeminiApiKey('');
      }
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Fetch chats
  useEffect(() => {
    if (!user) {
      setChats([]);
      return;
    }

    const q = query(
      collection(db, 'chats'),
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(chatList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch messages, current code, and versions
  useEffect(() => {
    if (!currentChatId) {
      setMessages([]);
      setVersions([]);
      setCurrentCode('');
      return;
    }

    // Get current code from chat doc
    const chatRef = doc(db, 'chats', currentChatId);
    getDoc(chatRef).then(docSnap => {
      if (docSnap.exists()) {
        setCurrentCode(docSnap.data().lastCode || '');
      }
    }).catch(error => {
      handleFirestoreError(error, OperationType.GET, `chats/${currentChatId}`);
    });

    // Fetch messages
    const qMessages = query(
      collection(db, 'chats', currentChatId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribeMessages = onSnapshot(qMessages, (snapshot) => {
      const msgList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `chats/${currentChatId}/messages`);
    });

    // Fetch versions
    const qVersions = query(
      collection(db, 'chats', currentChatId, 'versions'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeVersions = onSnapshot(qVersions, (snapshot) => {
      const versionList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVersions(versionList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `chats/${currentChatId}/versions`);
    });

    return () => {
      unsubscribeMessages();
      unsubscribeVersions();
    };
  }, [currentChatId]);

  const handleNewChat = async () => {
    if (!user) return;
    
    if (!geminiApiKey) {
      setIsSettingsOpen(true);
      return;
    }

    try {
      const chatRef = await addDoc(collection(db, 'chats'), {
        userId: user.uid,
        title: 'New Chat',
        lastCode: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setCurrentChatId(chatRef.id);
      setView('editor');
      setIsPreviewOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'chats');
    }
  };

  const handleDeleteChat = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'chats', id));
      if (currentChatId === id) {
        setCurrentChatId(null);
        setView('dashboard');
        setIsPreviewOpen(false);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `chats/${id}`);
    }
  };

  const handleChatSelect = (id: string) => {
    setCurrentChatId(id);
    setView('editor');
  };

  const handleSendMessage = async (content: string) => {
    if (!user || !currentChatId) return;

    if (!geminiApiKey) {
      setIsSettingsOpen(true);
      return;
    }
    
    const chatId = currentChatId;
    setIsLoading(true);

    try {
      // 1. Save current code as a version before update (if it exists)
      if (currentCode) {
        await addDoc(collection(db, 'chats', chatId, 'versions'), {
          code: currentCode,
          createdAt: serverTimestamp(),
          description: messages.length > 0 ? messages[messages.length - 1].content : 'Initial version'
        });
      }

      // 2. Add user message
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        chatId,
        role: 'user',
        content,
        createdAt: serverTimestamp()
      });

      // Update chat title if it's the first message
      if (messages.length === 0) {
        summarizeTitle(content, geminiApiKey).then(newTitle => {
          updateDoc(doc(db, 'chats', chatId), {
            title: newTitle,
            updatedAt: serverTimestamp()
          }).catch(console.error);
        });
      }

      // 3. Prepare for streaming
      let thinking = '';
      let code = '';
      let summary = '';
      let currentSection: 'thinking' | 'code' | 'summary' | null = null;

      // Create a temporary message for the model's response
      const modelMsgRef = await addDoc(collection(db, 'chats', chatId, 'messages'), {
        chatId,
        role: 'model',
        content: '',
        thinking: '',
        summary: '',
        status: 'generating',
        createdAt: serverTimestamp()
      });

      // 4. Generate code with Gemini (Streaming)
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const finalRawText = await generateCodeStream(content, history, currentCode, geminiApiKey, geminiModel, (chunk) => {
        // Parse the chunk for sections
        // This is a simple parser for the streaming tags
        if (chunk.includes('<thinking>') && !chunk.includes('</thinking>')) currentSection = 'thinking';
        if (chunk.includes('<code>') && !chunk.includes('</code>')) currentSection = 'code';
        if (chunk.includes('<summary>') && !chunk.includes('</summary>')) currentSection = 'summary';

        // Extract content between tags
        const thinkingMatch = chunk.match(/<thinking>([\s\S]*?)(?:<\/thinking>|$)/);
        const codeMatch = chunk.match(/<code>([\s\S]*?)(?:<\/code>|$)/);
        const summaryMatch = chunk.match(/<summary>([\s\S]*?)(?:<\/summary>|$)/);

        if (thinkingMatch) thinking = thinkingMatch[1].trim();
        if (codeMatch) code = codeMatch[1].trim();
        if (summaryMatch) summary = summaryMatch[1].trim();

        // Update the model message in real-time (thinking process)
        updateDoc(modelMsgRef, {
          thinking,
          content: 'Generating code...',
          status: 'generating'
        }).catch(console.error);
      });

      // 5. Finalize the response
      const thinkingMatch = finalRawText.match(/<thinking>([\s\S]*?)<\/thinking>/);
      const codeMatch = finalRawText.match(/<code>([\s\S]*?)<\/code>/);
      const summaryMatch = finalRawText.match(/<summary>([\s\S]*?)<\/summary>/);

      const finalThinking = thinkingMatch ? thinkingMatch[1].trim() : '';
      const finalCode = codeMatch ? codeMatch[1].trim() : '';
      const finalSummary = summaryMatch ? summaryMatch[1].trim() : '';

      await updateDoc(modelMsgRef, {
        thinking: finalThinking,
        content: finalSummary || "I've updated the code based on your request.",
        summary: finalSummary,
        status: 'completed'
      });

      // 6. Update chat with last code and refresh preview
      await updateDoc(doc(db, 'chats', chatId), {
        lastCode: finalCode,
        updatedAt: serverTimestamp()
      });

      setCurrentCode(finalCode);
      setIsPreviewOpen(true);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevertVersion = async (versionCode: string) => {
    if (!currentChatId) return;
    try {
      // Save current as a version before reverting
      await addDoc(collection(db, 'chats', currentChatId, 'versions'), {
        code: currentCode,
        createdAt: serverTimestamp(),
        description: 'Before revert'
      });

      await updateDoc(doc(db, 'chats', currentChatId), {
        lastCode: versionCode,
        updatedAt: serverTimestamp()
      });
      setCurrentCode(versionCode);
      
      // Add a system message about the revert
      await addDoc(collection(db, 'chats', currentChatId, 'messages'), {
        chatId: currentChatId,
        role: 'model',
        content: "I've reverted the code to a previous version.",
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `chats/${currentChatId}`);
    }
  };

  const handleSaveCode = async (newCode: string) => {
    if (!currentChatId) return;
    try {
      await updateDoc(doc(db, 'chats', currentChatId), {
        lastCode: newCode,
        updatedAt: serverTimestamp()
      });
      setCurrentCode(newCode);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `chats/${currentChatId}`);
    }
  };

  const handlePublish = async (code: string) => {
    if (!user || !currentChatId) return;
    const currentChat = chats.find(c => c.id === currentChatId);
    try {
      setIsLoading(true);
      const docRef = await addDoc(collection(db, 'publishedApps'), {
        userId: user.uid,
        title: currentChat?.title || 'Untitled App',
        code: code,
        createdAt: serverTimestamp()
      });
      
      const url = `${window.location.origin}?p=${docRef.id}`;
      setPublishedUrl(url);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'publishedApps');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTitle = async (newTitle: string) => {
    if (!currentChatId) return;
    try {
      await updateDoc(doc(db, 'chats', currentChatId), {
        title: newTitle,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `chats/${currentChatId}`);
    }
  };

  const handleSaveSettings = async (apiKey: string, model: string) => {
    if (!user) return;
    try {
      setGeminiApiKey(apiKey);
      setGeminiModel(model);
      await updateDoc(doc(db, 'users', user.uid), {
        geminiApiKey: apiKey,
        geminiModel: model,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const renderPublishModal = () => {
    if (!publishedUrl) return null;
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 animate-in fade-in zoom-in duration-300">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
              <Globe className="text-emerald-500" size={32} />
            </div>
            <h2 className="text-2xl font-bold italic serif text-white">Website Published!</h2>
            <p className="text-zinc-400 text-sm">Your website is now live and accessible via the link below.</p>
          </div>
          
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3 group">
            <input 
              readOnly 
              value={publishedUrl} 
              className="bg-transparent border-none text-xs font-mono text-zinc-300 w-full focus:ring-0"
            />
            <button 
              onClick={() => {
                navigator.clipboard.writeText(publishedUrl);
              }}
              className="p-2 text-zinc-500 hover:text-white transition-colors"
              title="Copy Link"
            >
              <Copy size={16} />
            </button>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => window.open(publishedUrl, '_blank')}
              className="flex-1 py-3 bg-zinc-100 text-zinc-950 rounded-xl font-bold hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
            >
              <ExternalLink size={18} />
              Open Website
            </button>
            <button 
              onClick={() => setPublishedUrl(null)}
              className="px-6 py-3 bg-zinc-800 text-white rounded-xl font-bold hover:bg-zinc-700 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (isPublishedView) {
    return (
      <div className="h-screen w-screen overflow-hidden bg-white">
        <iframe
          srcDoc={currentCode}
          title="Published App"
          className="w-full h-full border-none"
          sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
        />
      </div>
    );
  }

  if (!isAuthReady) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950">
        <Loader2 className="animate-spin text-zinc-100" size={32} />
      </div>
    );
  }

  if (view === 'landing') {
    return <LandingPage onLogin={loginWithGoogle} />;
  }

  if (view === 'dashboard' && user) {
    return (
      <>
        <Dashboard 
          chats={chats}
          user={user}
          onChatSelect={handleChatSelect}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          apiKey={geminiApiKey}
          selectedModel={geminiModel}
          onSave={handleSaveSettings}
        />
        {renderPublishModal()}
      </>
    );
  }

  if (view === 'editor' && user) {
    const currentChat = chats.find(c => c.id === currentChatId);
    return (
      <ErrorBoundary>
        <div className="h-screen flex bg-zinc-950 overflow-hidden">
          {/* Left Panel: Chat History */}
          <div className="w-[380px] flex flex-col h-full border-r border-zinc-900">
            <ChatArea
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              chatTitle={currentChat?.title || 'Untitled App'}
              onUpdateTitle={handleUpdateTitle}
              onBack={() => setView('dashboard')}
              versions={versions}
              onRevertVersion={handleRevertVersion}
              selectedModel={geminiModel}
              onModelChange={(model) => setGeminiModel(model)}
            />
          </div>

          {/* Right Panel: Preview & Code */}
          <div className="flex-1 h-full">
            <CodePreview
              code={currentCode}
              onSave={handleSaveCode}
              onPublish={handlePublish}
            />
          </div>
        </div>
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          apiKey={geminiApiKey}
          selectedModel={geminiModel}
          onSave={handleSaveSettings}
        />
        {renderPublishModal()}
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="h-screen flex bg-zinc-950 overflow-hidden">
        <ChatSidebar
          chats={chats}
          currentChatId={currentChatId}
          onChatSelect={handleChatSelect}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onBackToDashboard={() => setView('dashboard')}
          onOpenSettings={() => setIsSettingsOpen(true)}
          user={user}
        />
        <main className="flex-1 flex relative">
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
            Select an app to start editing
          </div>
        </main>
      </div>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={geminiApiKey}
        selectedModel={geminiModel}
        onSave={handleSaveSettings}
      />
    </ErrorBoundary>
  );
}
