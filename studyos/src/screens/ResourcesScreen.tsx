import { ExternalLink, FileText, Plus, Trash2, FileUp, Link2, AlertTriangle, FileDown } from 'lucide-react';
import React, { useMemo, useState, useRef } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { useStore } from '../store';
import { ResourceCategory, Subject } from '../types';
import { cn, triggerHaptic } from '../lib/utils';

export default function ResourcesScreen() {
  const { state, addResource, deleteResource } = useStore();
  const { resources, modules, theme } = state;
  const isLight = theme === 'light';
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [isAdding, setIsAdding] = useState(false);
  
  // State for resource creator form
  const [resourceType, setResourceType] = useState<'link' | 'pdf'>('link');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [fileSizeWarning, setFileSizeWarning] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const [newResource, setNewResource] = useState({ 
    subject: 'CS301' as Subject, 
    category: 'Short Notes' as ResourceCategory, 
    label: '', 
    driveLink: '' 
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories: ResourceCategory[] = ['Highlighted Handouts', 'Past Papers', 'Short Notes', 'Midterm Preparation', 'Final Term Preparation'];
  
  const subjects = useMemo(() => {
    const subs = new Set<Subject>();
    modules.forEach(m => subs.add(m.subject));
    return Array.from(subs).sort();
  }, [modules]);

  const filteredResources = useMemo(() => {
    if (selectedCategory === 'All') return resources;
    return resources.filter(r => r.category === selectedCategory);
  }, [resources, selectedCategory]);

  const handleFileChange = (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Please select a valid PDF document.');
      return;
    }

    setSelectedFile(file);
    
    // Auto-populate label with filename (without extension) if label is empty
    if (!newResource.label) {
      const labelWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setNewResource(prev => ({ ...prev, label: labelWithoutExt }));
    }

    // Check size (1.5MB threshold)
    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB > 1.5) {
      setFileSizeWarning(`This file is ${sizeInMB.toFixed(1)}MB. To avoid browser memory constraints, we recommend files under 1.5MB, or using a Google Drive link.`);
    } else {
      setFileSizeWarning(null);
    }

    // Read as Base64 Data URL
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setFileBase64(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalLink = resourceType === 'pdf' ? fileBase64 : newResource.driveLink;
    if (!newResource.label || !finalLink) return;
    
    addResource({
      id: Date.now().toString(),
      subject: newResource.subject,
      category: newResource.category,
      label: newResource.label,
      driveLink: finalLink,
      isLocal: resourceType === 'pdf'
    });
    
    triggerHaptic('success');
    
    // Reset state
    setIsAdding(false);
    setSelectedFile(null);
    setFileBase64('');
    setFileSizeWarning(null);
    setNewResource({ subject: 'CS301', category: 'Short Notes', label: '', driveLink: '' });
  };

  return (
    <div className="pb-24">
      <ScreenHeader 
        title="Resources" 
        subtitle="Your study materials organized" 
        action={
          <button 
            onClick={() => {
              setIsAdding(true);
              triggerHaptic('light');
            }}
            className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center active:bg-primary-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        }
      />

      {/* Category Filter */}
      <div className="px-4 mb-6 flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        <button
          onClick={() => {
            setSelectedCategory('All');
            triggerHaptic('light');
          }}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
            selectedCategory === 'All' 
              ? (isLight ? "bg-primary-600 text-white border-primary-600" : "bg-white text-neutral-900 border-white") 
              : (isLight ? "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100" : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800")
          )}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => {
              setSelectedCategory(cat);
              triggerHaptic('light');
            }}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
              selectedCategory === cat 
                ? (isLight ? "bg-primary-600 text-white border-primary-600" : "bg-white text-neutral-900 border-white") 
                : (isLight ? "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100" : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800")
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-3">
        {filteredResources.map(resource => (
          <div key={resource.id} className={cn(
            "border rounded-2xl p-4 flex items-center justify-between group transition-all duration-300",
            isLight ? "bg-white border-neutral-200 shadow-sm" : "bg-neutral-900 border-neutral-800"
          )}>
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                resource.isLocal 
                  ? (isLight ? "bg-red-50 text-red-600" : "bg-red-500/10 text-red-400") 
                  : (isLight ? "bg-primary-50 text-primary-600" : "bg-primary-500/10 text-primary-400")
              )}>
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={cn(
                    "text-xs font-semibold transition-colors",
                    isLight ? "text-neutral-400" : "text-neutral-500"
                  )}>{resource.subject}</span>
                  <span className={cn("w-1 h-1 rounded-full", isLight ? "bg-neutral-300" : "bg-neutral-700")}></span>
                  <span className={cn(
                    "text-xs truncate transition-colors",
                    isLight ? "text-neutral-500" : "text-neutral-400"
                  )}>{resource.category}</span>
                  {resource.isLocal && (
                    <span className={cn(
                      "text-[10px] font-semibold px-1.5 py-0.2 rounded",
                      isLight ? "bg-red-100 text-red-700" : "bg-red-500/20 text-red-300"
                    )}>PDF</span>
                  )}
                </div>
                <h3 className={cn(
                  "text-sm font-semibold truncate transition-colors",
                  isLight ? "text-neutral-900" : "text-white"
                )}>{resource.label}</h3>
              </div>
            </div>
            
            <div className="flex items-center gap-2 flex-shrink-0 ml-4">
              <button 
                onClick={() => {
                  deleteResource(resource.id);
                  triggerHaptic('warning');
                }}
                className="p-2 text-neutral-400 hover:text-red-500 active:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <a 
                href={resource.driveLink} 
                download={resource.isLocal ? `${resource.label}.pdf` : undefined}
                target="_blank" 
                rel="noopener noreferrer"
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  isLight ? "bg-neutral-100 hover:bg-neutral-200 text-neutral-600" : "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                )}
              >
                {resource.isLocal ? <FileDown className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
              </a>
            </div>
          </div>
        ))}
        {filteredResources.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            No resources found in this category.
          </div>
        )}
      </div>

      {/* Add Resource Modal (Simulated overlay) */}
      {isAdding && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className={cn(
            "border rounded-3xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95 transition-all duration-300 shadow-xl",
            isLight ? "bg-white border-neutral-100 text-neutral-900" : "bg-neutral-900 border-neutral-800 text-white"
          )}>
            <h3 className={cn("text-xl font-bold mb-6", isLight ? "text-neutral-900" : "text-white")}>Add Resource</h3>
            
            {/* Resource Type Segmented Toggle */}
            <div className={cn(
              "flex p-1 rounded-xl mb-6 border transition-colors",
              isLight ? "bg-neutral-100 border-neutral-200" : "bg-neutral-950 border-neutral-800"
            )}>
              <button
                type="button"
                onClick={() => {
                  setResourceType('link');
                  triggerHaptic('light');
                }}
                className={cn(
                  "flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all duration-200",
                  resourceType === 'link' 
                    ? (isLight ? "bg-white text-neutral-900 shadow-xs" : "bg-neutral-800 text-white shadow") 
                    : (isLight ? "text-neutral-500 hover:text-neutral-700" : "text-neutral-400 hover:text-neutral-200")
                )}
              >
                <Link2 className="w-3.5 h-3.5" />
                Drive Link
              </button>
              <button
                type="button"
                onClick={() => {
                  setResourceType('pdf');
                  triggerHaptic('light');
                }}
                className={cn(
                  "flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all duration-200",
                  resourceType === 'pdf' 
                    ? (isLight ? "bg-white text-neutral-900 shadow-xs" : "bg-neutral-800 text-white shadow") 
                    : (isLight ? "text-neutral-500 hover:text-neutral-700" : "text-neutral-400 hover:text-neutral-200")
                )}
              >
                <FileUp className="w-3.5 h-3.5" />
                Local PDF
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className={cn("block text-xs font-bold uppercase tracking-wider mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>Subject</label>
                <select 
                  value={newResource.subject}
                  onChange={e => setNewResource({...newResource, subject: e.target.value as Subject})}
                  className={cn(
                    "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors font-medium",
                    isLight ? "bg-neutral-50 border-neutral-200 text-neutral-900" : "bg-neutral-800 border-neutral-700 text-white"
                  )}
                >
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              
              <div>
                <label className={cn("block text-xs font-bold uppercase tracking-wider mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>Category</label>
                <select 
                  value={newResource.category}
                  onChange={e => setNewResource({...newResource, category: e.target.value as ResourceCategory})}
                  className={cn(
                    "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors font-medium",
                    isLight ? "bg-neutral-50 border-neutral-200 text-neutral-900" : "bg-neutral-800 border-neutral-700 text-white"
                  )}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Conditional input based on type */}
              {resourceType === 'link' ? (
                <>
                  <div>
                    <label className={cn("block text-xs font-bold uppercase tracking-wider mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>Label</label>
                    <input 
                      type="text" 
                      value={newResource.label}
                      onChange={e => setNewResource({...newResource, label: e.target.value})}
                      placeholder="e.g. Midterm Solved Papers"
                      className={cn(
                        "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors placeholder:text-neutral-500",
                        isLight ? "bg-neutral-50 border-neutral-200 text-neutral-900" : "bg-neutral-800 border-neutral-700 text-white"
                      )}
                      required={resourceType === 'link'}
                    />
                  </div>

                  <div>
                    <label className={cn("block text-xs font-bold uppercase tracking-wider mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>Google Drive Link</label>
                    <input 
                      type="url" 
                      value={newResource.driveLink}
                      onChange={e => setNewResource({...newResource, driveLink: e.target.value})}
                      placeholder="https://drive.google.com/..."
                      className={cn(
                        "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors placeholder:text-neutral-500",
                        isLight ? "bg-neutral-50 border-neutral-200 text-neutral-900" : "bg-neutral-800 border-neutral-700 text-white"
                      )}
                      required={resourceType === 'link'}
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* File Upload Zone */}
                  <div>
                    <label className={cn("block text-xs font-bold uppercase tracking-wider mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>Upload PDF File</label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 min-h-[140px]",
                        isDragOver 
                          ? (isLight ? "border-primary-500 bg-primary-50/50" : "border-primary-500 bg-primary-500/5") 
                          : (isLight ? "border-neutral-300 bg-neutral-50 hover:border-neutral-400" : "border-neutral-700 bg-neutral-800 hover:border-neutral-600")
                      )}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={e => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                        accept=".pdf" 
                        className="hidden" 
                      />
                      <FileUp className={cn("w-8 h-8", isLight ? "text-neutral-400" : "text-neutral-500")} />
                      <div>
                        <p className={cn("text-sm font-semibold", isLight ? "text-neutral-900" : "text-white")}>
                          {selectedFile ? selectedFile.name : 'Choose or Drag & Drop PDF'}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">
                          {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'PDF document only (Under 1.5MB recommended)'}
                        </p>
                      </div>
                    </div>

                    {fileSizeWarning && (
                      <div className={cn(
                        "mt-3 flex gap-2 p-3 border rounded-xl text-xs leading-relaxed transition-colors",
                        isLight ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-amber-500/10 border-amber-500/20 text-amber-300"
                      )}>
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>{fileSizeWarning}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={cn("block text-xs font-bold uppercase tracking-wider mb-1.5", isLight ? "text-neutral-500" : "text-neutral-400")}>Label</label>
                    <input 
                      type="text" 
                      value={newResource.label}
                      onChange={e => setNewResource({...newResource, label: e.target.value})}
                      placeholder="e.g. Midterm Solved Papers"
                      className={cn(
                        "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors placeholder:text-neutral-500",
                        isLight ? "bg-neutral-50 border-neutral-200 text-neutral-900" : "bg-neutral-800 border-neutral-700 text-white"
                      )}
                      required={resourceType === 'pdf'}
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setIsAdding(false);
                    setSelectedFile(null);
                    setFileBase64('');
                    setFileSizeWarning(null);
                    triggerHaptic('light');
                  }}
                  className={cn(
                    "flex-1 px-4 py-3 rounded-xl font-semibold transition-colors",
                    isLight ? "bg-neutral-100 text-neutral-800 active:bg-neutral-200" : "bg-neutral-800 text-white active:bg-neutral-700"
                  )}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={resourceType === 'pdf' && !fileBase64}
                  className="flex-1 px-4 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white font-semibold disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  Add Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
