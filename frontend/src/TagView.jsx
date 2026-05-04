import React, { useState, useRef, useEffect } from 'react';

/**
 * Recursively extracts only {name, children, data} from the node tree.
 */
export function extractClean(node) {
  if (!node) return null;
  const clean = { name: node.name };
  if (node.children && node.children.length > 0) {
    clean.children = node.children.map(extractClean);
  } else {
    clean.data = node.data ?? '';
  }
  return clean;
}

/**
 * TagView — A recursive component that renders a single tag node.
 */
function TagView({ node, onUpdate, depth = 0 }) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(node.name);
  const nameInputRef = useRef(null);

  const hasChildren = Array.isArray(node.children) && node.children.length > 0;

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [editingName]);

  const handleNameKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const updated = { ...node, name: nameValue.trim() || node.name };
      setEditingName(false);
      onUpdate(updated);
    }
    if (e.key === 'Escape') {
      setNameValue(node.name);
      setEditingName(false);
    }
  };

  const handleDataChange = (e) => {
    onUpdate({ ...node, data: e.target.value });
  };

  const handleChildUpdate = (index, updatedChild) => {
    const newChildren = [...node.children];
    newChildren[index] = updatedChild;
    onUpdate({ ...node, children: newChildren });
  };

  const handleAddChild = () => {
    const newChild = { name: 'New Child', data: 'Data' };
    if (hasChildren) {
      onUpdate({ ...node, children: [...node.children, newChild] });
    } else {
      const { data: _data, ...rest } = node;
      onUpdate({ ...rest, children: [newChild] });
    }
  };

  return (
    <div className="my-1.5 animate-in fade-in duration-300">
      <div className="bg-white border border-blue-100 rounded-sm overflow-hidden shadow-sm transition-all hover:border-blue-500">
        
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-600 min-h-[36px] select-none text-white">
          <button 
            className="flex items-center justify-center w-5 h-5 bg-white/20 border border-white/30 rounded-sm cursor-pointer text-[11px] font-bold hover:bg-white/30 transition-colors"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? '>' : 'v'}
          </button>

          {editingName ? (
            <input
              ref={nameInputRef}
              className="flex-1 bg-white/10 border border-white/50 rounded-sm px-1.5 py-0.5 text-[13px] outline-none"
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              onKeyDown={handleNameKeyDown}
              onBlur={() => setEditingName(false)}
            />
          ) : (
            <span className="flex-1 font-medium text-[13px] cursor-pointer" onClick={() => setEditingName(true)}>
              {node.name}
            </span>
          )}

          <button 
            className="px-2 py-0.5 bg-white/15 border border-white/30 rounded-sm text-[11px] font-normal hover:bg-white/25 transition-colors" 
            onClick={handleAddChild}
          >
            Add Child
          </button>
        </div>

        {/* Body */}
        {!collapsed && (
          <div className="p-3 bg-white">
            {hasChildren ? (
              <div className="flex flex-col gap-2 pl-6 border-l border-blue-200 py-1">
                {node.children.map((child, i) => (
                  <TagView
                    key={i}
                    node={child}
                    onUpdate={(updated) => handleChildUpdate(i, updated)}
                    depth={depth + 1}
                  />
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">data</span>
                <input
                  className="flex-1 border border-slate-200 rounded px-3 py-1.5 text-[13px] text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                  type="text"
                  value={node.data ?? ''}
                  onChange={handleDataChange}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TagView;
