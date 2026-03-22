import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink, Code, Eye, Save, Folder, FileCode, ChevronRight, ChevronDown, Globe } from 'lucide-react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/themes/prism-tomorrow.css';

interface Props {
  code: string;
  onSave?: (newCode: string) => void;
  onPublish?: (code: string) => void;
}

const CodePreview: React.FC<Props> = ({ code, onSave, onPublish }) => {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [editableCode, setEditableCode] = useState(code);
  const [selectedFile, setSelectedFile] = useState('index.html');
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);

  useEffect(() => {
    setEditableCode(code);
  }, [code]);

  const handleRefresh = () => {
    const iframe = document.getElementById('preview-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.srcdoc = editableCode;
    }
  };

  const handleOpenNewTab = () => {
    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.write(editableCode);
      newWindow.document.close();
    }
  };

  const handleSave = () => {
    if (onSave) {
      onSave(editableCode);
    }
  };

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['public', 'src']));

  const toggleFolder = (folderName: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderName)) {
      newExpanded.delete(folderName);
    } else {
      newExpanded.add(folderName);
    }
    setExpandedFolders(newExpanded);
  };

  const files = [
    { name: 'public', type: 'folder', children: [{ name: 'index.html', type: 'file' }] },
    { name: 'src', type: 'folder', children: [
      { name: 'App.tsx', type: 'file' },
      { name: 'firebase.ts', type: 'file' },
      { name: 'index.css', type: 'file' }
    ]},
    { name: 'package.json', type: 'file' }
  ];

  const getFileContent = (fileName: string) => {
    if (fileName === 'index.html') return editableCode;
    
    if (fileName === 'App.tsx') {
      const match = editableCode.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
      return match ? match[1].trim() : '// No React code found';
    }

    if (fileName === 'firebase.ts') {
      const match = editableCode.match(/\/\/ Firebase Configuration([\s\S]*?)\n\s*\/\/ Initialize Firebase/);
      if (match) return match[0].trim();
      return `// Firebase Configuration\nconst firebaseConfig = {\n  apiKey: "...",\n  authDomain: "...",\n  projectId: "...",\n  storageBucket: "...",\n  messagingSenderId: "...",\n  appId: "..."\n};`;
    }

    if (fileName === 'index.css') {
      const match = editableCode.match(/<style>([\s\S]*?)<\/style>/);
      return match ? match[1].trim() : '/* Tailwind CSS is used via CDN */\n@tailwind base;\n@tailwind components;\n@tailwind utilities;';
    }

    if (fileName === 'package.json') {
      return JSON.stringify({
        "name": "generated-app",
        "version": "1.0.0",
        "dependencies": {
          "react": "^18.2.0",
          "react-dom": "^18.2.0",
          "framer-motion": "^10.16.4",
          "lucide-react": "latest",
          "firebase": "^10.8.0"
        }
      }, null, 2);
    }

    return '';
  };

  const currentEditorContent = getFileContent(selectedFile);

  return (
    <div className="flex-1 bg-zinc-950 flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-950/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
            <button
              onClick={() => setView('preview')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                view === 'preview' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Eye size={14} />
              Preview
            </button>
            <button
              onClick={() => setView('code')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                view === 'code' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Code size={14} />
              Code
            </button>
          </div>

          <div className="flex gap-2">
            {view === 'preview' && (
              <button
                onClick={handleRefresh}
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-md transition-colors"
                title="Refresh"
              >
                <RefreshCw size={16} />
              </button>
            )}
            {view === 'code' && onSave && selectedFile === 'index.html' && (
              <button
                onClick={handleSave}
                className="p-1.5 text-emerald-500 hover:text-emerald-400 hover:bg-zinc-900 rounded-md transition-colors"
                title="Save Changes"
              >
                <Save size={16} />
              </button>
            )}
            <button
              onClick={handleOpenNewTab}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-md transition-colors"
              title="Open in new tab"
            >
              <ExternalLink size={16} />
            </button>
            {onPublish && (
              <button
                onClick={() => onPublish(editableCode)}
                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-[10px] font-bold uppercase tracking-tighter transition-all shadow-lg ml-2"
                title="Publish Website"
              >
                <Globe size={14} />
                Publish
              </button>
            )}
          </div>
        </div>
        
        {view === 'code' && (
          <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest flex items-center gap-2">
            <span className="opacity-50">Editing:</span>
            <span className="text-zinc-400">{selectedFile}</span>
            {selectedFile !== 'index.html' && (
              <span className="text-[9px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-500 border border-zinc-800">Read Only</span>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* File Explorer Sidebar (only in Code view) */}
        {view === 'code' && isExplorerOpen && (
          <div className="w-64 border-r border-zinc-900 bg-zinc-950/50 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-zinc-900 flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Explorer</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              <div className="space-y-1">
                {files.map((item, idx) => (
                  <div key={idx}>
                    <div 
                      onClick={() => item.type === 'folder' ? toggleFolder(item.name) : setSelectedFile(item.name)}
                      className={`flex items-center gap-2 px-2 py-1.5 text-xs rounded cursor-pointer transition-colors ${
                        item.type === 'file' && selectedFile === item.name 
                          ? 'bg-zinc-800 text-white' 
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-300'
                      }`}
                    >
                      {item.type === 'folder' ? (
                        expandedFolders.has(item.name) ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                      ) : (
                        <FileCode size={14} className="text-zinc-500" />
                      )}
                      {item.type === 'folder' ? <Folder size={14} className="text-zinc-500" /> : null}
                      <span>{item.name}</span>
                    </div>
                    {item.type === 'folder' && item.children && expandedFolders.has(item.name) && (
                      <div className="ml-4 space-y-1 mt-1">
                        {item.children.map((child, cIdx) => (
                          <div 
                            key={cIdx}
                            onClick={() => setSelectedFile(child.name)}
                            className={`flex items-center gap-2 px-2 py-1.5 text-xs rounded cursor-pointer transition-colors ${
                              selectedFile === child.name ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                            }`}
                          >
                            <FileCode size={14} />
                            <span>{child.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 bg-white overflow-hidden relative">
          {view === 'preview' ? (
            editableCode ? (
              <iframe
                id="preview-iframe"
                srcDoc={editableCode}
                title="Preview"
                className="w-full h-full border-none"
                sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-400 p-8 text-center bg-zinc-950 space-y-4">
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-zinc-800" />
                <p className="text-sm font-mono">No code generated yet.</p>
              </div>
            )
          ) : (
            <div className="h-full bg-zinc-950 overflow-auto p-4 font-mono text-sm custom-scrollbar">
              <Editor
                value={currentEditorContent}
                onValueChange={newContent => {
                  if (selectedFile === 'index.html') {
                    setEditableCode(newContent);
                  }
                }}
                highlight={code => {
                  const lang = selectedFile.endsWith('.html') ? languages.markup : 
                               selectedFile.endsWith('.css') ? languages.css : 
                               languages.javascript;
                  return highlight(code, lang, selectedFile.split('.').pop() || 'markup');
                }}
                padding={10}
                style={{
                  fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                  fontSize: 14,
                  minHeight: '100%',
                  backgroundColor: 'transparent',
                  color: '#e4e4e7'
                }}
                className="editor"
                readOnly={selectedFile !== 'index.html'}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodePreview;
