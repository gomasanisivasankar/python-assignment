import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import TagView, { extractClean } from './TagView';
import { fetchTrees, createTree, updateTree } from './api';

// ── Default initial tree ──────────────────────────────────
const DEFAULT_TREE = {
  name: 'root',
  data: 'Initial Data'
};

// ── Toast Component ───────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-green-600' : 'bg-red-600';

  return (
    <div className={`fixed bottom-6 right-6 px-6 py-3 ${bg} text-white rounded-lg shadow-2xl z-[1000] animate-in slide-in-from-right duration-300`}>
      {message}
    </div>
  );
}

// ── TreeCard Component ────────────────────────────────────
function TreeCard({ record, onExport }) {
  const [tree, setTree] = useState(record.tree_json);
  const [showExport, setShowExport] = useState(false);
  const [exportJson, setExportJson] = useState('');
  const [saving, setSaving] = useState(false);

  const handleExport = async () => {
    const clean = extractClean(tree);
    const str = JSON.stringify(clean, null, 2);
    setExportJson(str);
    setShowExport(true);
    setSaving(true);
    try {
      await onExport(record.id, tree);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(exportJson);
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl mb-8 overflow-hidden shadow-xl">
      <div className="px-5 py-3.5 bg-slate-900/50 border-b border-slate-700 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-700 tracking-tighter">#{record.id}</span>
          <span className="text-sm font-bold text-slate-100 tracking-wide uppercase">Tree Hierarchy</span>
        </div>
        <div className="text-[11px] text-slate-400 font-medium font-mono">
          {new Date(record.created_at).toLocaleString()}
        </div>
      </div>

      <div className="p-5">
        <TagView node={tree} onUpdate={setTree} depth={0} />
        
        <div className="mt-6 pt-5 border-t border-slate-700 flex items-center gap-4">
          <button 
            className="px-6 py-2 bg-slate-100 text-slate-900 rounded font-bold text-sm hover:bg-white transition-colors disabled:opacity-50" 
            onClick={handleExport} 
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Export'}
          </button>
          <button 
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            onClick={() => setShowExport(!showExport)}
          >
            {showExport ? 'Hide JSON' : 'View JSON'}
          </button>
        </div>

        {showExport && (
          <div className="mt-6 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center px-4 py-2.5 bg-slate-900 border-b border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Exported JSON Structure</span>
              <button onClick={handleCopy} className="text-[10px] font-bold text-blue-400 hover:text-blue-300 uppercase tracking-widest transition-colors">Copy to clipboard</button>
            </div>
            <pre className="p-5 text-[12px] text-blue-300 font-mono leading-relaxed overflow-auto max-h-[400px]">{exportJson}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────
export default function App() {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, key: Date.now() });
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchTrees();
        setTrees(res.data);
      } catch (err) {
        console.error(err);
        showToast('Database connection failed.', 'error');
        setTrees([{ id: 1, tree_json: DEFAULT_TREE, created_at: new Date().toISOString() }]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleNewTree = async () => {
    setCreating(true);
    try {
      const res = await createTree(DEFAULT_TREE);
      setTrees((prev) => [res.data, ...prev]);
      showToast('Successfully created tree!', 'success');
    } catch {
      showToast('Failed to create tree.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleExport = useCallback(async (id, treeData) => {
    try {
      const clean = extractClean(treeData);
      await updateTree(id, clean);
      showToast('Tree successfully saved to database!', 'success');
    } catch {
      showToast('Failed to save to database.', 'error');
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100 font-sans">
      <header className="bg-slate-800 border-b border-slate-700 px-8 h-16 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌳</span>
          <div>
            <div className="text-lg font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent tracking-tight">Nested Tags Tree</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">AIMonk Full-Stack Assignment</div>
          </div>
        </div>
        <button 
          className="px-5 py-2 bg-blue-600 text-white rounded-md font-bold text-sm hover:bg-blue-500 transition-all active:scale-95 disabled:opacity-50" 
          onClick={handleNewTree} 
          disabled={creating}
        >
          {creating ? 'Creating...' : '+ New Tree'}
        </button>
      </header>

      <main className="flex-1 p-8 max-w-[1100px] mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-sm font-medium text-slate-400">Loading tree hierarchies...</span>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1.5 h-6 bg-gradient-to-b from-blue-400 to-violet-400 rounded-full"></div>
              <h2 className="text-xl font-bold tracking-tight">Saved Hierarchies ({trees.length})</h2>
            </div>
            {trees.map((record) => (
              <TreeCard key={record.id} record={record} onExport={handleExport} />
            ))}
          </div>
        )}
      </main>

      {toast && <Toast key={toast.key} message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
