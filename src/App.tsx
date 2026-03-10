/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, Highlighter, X, Plus, BookOpen, Target, FileText, Upload, 
  User, History, Book, Database, LayoutGrid, ChevronRight, LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Note {
  id: string;
  text: string;
  content: string;
  timestamp: string;
  color: string;
}

const TopicallApp = () => {
  const [view, setView] = useState<'home' | 'learning'>('home');
  const [selectedTopic, setSelectedTopic] = useState('细胞膜的主动运输');
  const [activeTab, setActiveTab] = useState<'questions' | 'notes'>('questions');
  const [notes, setNotes] = useState<Note[]>([]);
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [currentDocName, setCurrentDocName] = useState('《考研生物学综合核心讲义》.pdf');
  const documentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelection({
        text: sel.toString().trim(),
        x: rect.left + rect.width / 2,
        y: rect.top - 40
      });
    } else {
      setSelection(null);
    }
  };

  const addNote = () => {
    if (!selection) return;
    setIsAddingNote(true);
  };

  const saveNote = () => {
    if (!selection || !newNoteContent.trim()) return;
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      text: selection.text,
      content: newNoteContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      color: 'bg-yellow-100'
    };
    setNotes([newNote, ...notes]);
    setNewNoteContent('');
    setIsAddingNote(false);
    setSelection(null);
    setActiveTab('notes');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCurrentDocName(file.name);
      alert(`已成功上传: ${file.name}\n(演示模式：仅更新文件名)`);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const renderTextWithHighlights = (text: string) => {
    let result: React.ReactNode[] = [text];
    notes.forEach(note => {
      const newResult: React.ReactNode[] = [];
      result.forEach(part => {
        if (typeof part === 'string') {
          const segments = part.split(note.text);
          segments.forEach((segment, i) => {
            newResult.push(segment);
            if (i < segments.length - 1) {
              newResult.push(
                <span 
                  key={`${note.id}-${i}`}
                  className={`${note.color} border-b-2 border-yellow-400 cursor-help group relative`}
                >
                  {note.text}
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-gray-800 text-white text-xs rounded shadow-lg z-50">
                    {note.content}
                  </span>
                </span>
              );
            }
          });
        } else {
          newResult.push(part);
        }
      });
      result = newResult;
    });
    return result;
  };

  if (view === 'home') {
    return (
      <div className="flex h-screen bg-white font-sans text-slate-900 overflow-hidden">
        {/* 左侧侧边栏 */}
        <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col p-6">
          <div className="flex items-center space-x-2 mb-12">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">T</div>
            <h1 className="text-xl font-bold text-slate-800">Topicall</h1>
          </div>

          <nav className="flex-1 space-y-2">
            {[
              { id: 'login', label: '用户登录', icon: User },
              { id: 'records', label: '学习记录', icon: History },
              { id: 'notes', label: '笔记库', icon: Book },
              { id: 'mgmt', label: '题库管理', icon: Database },
              { id: 'practice', label: '刷题', icon: LayoutGrid, primary: true },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => item.id === 'practice' && setView('learning')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${
                  item.primary 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700' 
                    : 'text-slate-600 hover:bg-white hover:shadow-sm'
                }`}
              >
                <div className="flex items-center">
                  <item.icon className={`w-5 h-5 mr-3 ${item.primary ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                  <span className="font-semibold">{item.label}</span>
                </div>
                <ChevronRight className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity ${item.primary ? 'text-white/50' : 'text-slate-300'}`} />
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-slate-200">
            <div className="p-4 bg-blue-50 rounded-2xl">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">今日目标</p>
              <p className="text-sm text-slate-600 font-medium">完成 20 道主动运输相关题目</p>
              <div className="mt-3 h-1.5 w-full bg-blue-100 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-blue-600 rounded-full" />
              </div>
            </div>
          </div>
        </aside>

        {/* 主展示区 */}
        <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
          {/* 背景装饰 */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400 blur-[120px] rounded-full" />
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center z-10"
          >
            <h2 className="text-7xl font-black text-slate-900 tracking-tighter mb-4">
              Topicall
            </h2>
            <p className="text-2xl font-bold tracking-wide animate-color-flow">
              One topic, all questions.
            </p>
            <div className="mt-12 flex space-x-4 justify-center">
              <button 
                onClick={() => setView('learning')}
                className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all hover:scale-105 active:scale-95"
              >
                开始学习
              </button>
              <button className="px-8 py-4 bg-white text-slate-600 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all">
                查看文档
              </button>
            </div>
          </motion.div>

          {/* 底部信息 */}
          <div className="absolute bottom-8 text-slate-400 text-sm font-medium">
            © 2026 Topicall AI. 助力每一位考研学子。
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans text-slate-900">
      {/* 顶部导航栏 */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm z-10">
        <div className="flex items-center space-x-4">
          <div className="flex items-baseline space-x-2 cursor-pointer" onClick={() => setView('home')}>
            <h1 className="text-2xl font-bold text-blue-600 tracking-tight">Topicall</h1>
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Beta</span>
            <span className="text-xs font-bold italic ml-2 hidden md:inline animate-color-flow">One topic, all questions.</span>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <nav className="flex space-x-1">
            <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-md flex items-center transition-colors">
              <BookOpen className="w-4 h-4 mr-2" />
              图书馆
            </button>
            <button className="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-md flex items-center transition-colors">
              <FileText className="w-4 h-4 mr-2" />
              当前阅读
            </button>
          </nav>
        </div>
        <div className="flex items-center space-x-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".pdf,.doc,.docx"
          />
          <button 
            onClick={triggerFileUpload}
            className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all flex items-center"
          >
            <Upload className="w-4 h-4 mr-2" />
            上传文档
          </button>
          <button className="px-4 py-2 text-sm font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md transition-all">
            导入题库
          </button>
          <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-inner ml-2">
            U
          </div>
        </div>
      </header>

      {/* 主体工作区 */}
      <main className="flex flex-1 overflow-hidden relative">
        
        {/* 左侧：文档阅读区 */}
        <section 
          className="flex-col w-3/5 h-full p-8 overflow-y-auto bg-white border-r border-slate-200"
          onMouseUp={handleMouseUp}
          ref={documentRef}
        >
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">{currentDocName}</h2>
                <div className="flex items-center mt-1 space-x-3 text-sm text-slate-400">
                  <span>第 42 页 / 共 350 页</span>
                  <span>•</span>
                  <span>最近阅读: 2分钟前</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><Highlighter className="w-5 h-5" /></button>
                <button className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><MessageSquare className="w-5 h-5" /></button>
              </div>
            </div>
            
            <div className="text-slate-700 leading-relaxed text-justify text-lg space-y-6 select-text">
              <p>
                {renderTextWithHighlights("物质跨膜运输是细胞维持正常生命活动的基础。根据是否需要消耗能量，可以分为被动运输和主动运输。")}
                其中，
                <span 
                  className="bg-blue-50 cursor-pointer px-1 rounded border-b-2 border-blue-600 font-bold text-blue-600 hover:bg-blue-100 transition-colors"
                  onClick={() => setSelectedTopic('细胞膜的主动运输')}
                >
                  细胞膜的主动运输
                </span>
                {renderTextWithHighlights("是指物质逆浓度梯度或电化学梯度跨膜转运的过程，这一过程需要细胞提供能量（通常是ATP），并且需要载体蛋白的协助。")}
              </p>
              <p>
                {renderTextWithHighlights("在神经细胞中，钠钾泵（Na+-K+ pump）是典型的例子。它通过消耗一个ATP分子，将3个Na+移出细胞，同时将2个K+移入细胞，从而维持细胞膜内外的离子浓度差，这对于静息电位的维持至关重要。")}
              </p>
              <p className="text-slate-400 italic text-base">
                [提示：选中上方任何文本即可添加笔记或高亮]
              </p>
            </div>
          </div>

          {/* 浮动选择菜单 */}
          <AnimatePresence>
            {selection && !isAddingNote && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                style={{ position: 'fixed', left: selection.x, top: selection.y, transform: 'translateX(-50%)' }}
                className="flex bg-slate-900 text-white rounded-lg shadow-xl overflow-hidden z-50 border border-slate-700"
              >
                <button 
                  onClick={addNote}
                  className="px-3 py-2 flex items-center hover:bg-slate-800 transition-colors border-r border-slate-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  添加笔记
                </button>
                <button className="p-2 hover:bg-slate-800 transition-colors">
                  <Highlighter className="w-4 h-4 text-yellow-400" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 添加笔记对话框 */}
          <AnimatePresence>
            {isAddingNote && (
              <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60]">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-200"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">添加笔记</h3>
                    <button onClick={() => setIsAddingNote(false)} className="p-1 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="mb-4 p-3 bg-slate-50 rounded-lg border-l-4 border-blue-500 italic text-sm text-slate-600">
                    "{selection?.text}"
                  </div>
                  <textarea 
                    autoFocus
                    className="w-full h-32 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none text-sm"
                    placeholder="输入你的感悟或重点..."
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                  />
                  <div className="flex justify-end mt-4 space-x-3">
                    <button 
                      onClick={() => setIsAddingNote(false)}
                      className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      取消
                    </button>
                    <button 
                      onClick={saveNote}
                      className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md"
                    >
                      保存笔记
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </section>

        {/* 右侧：功能区 */}
        <section className="flex-col w-2/5 h-full bg-slate-100/50 flex border-l border-slate-200">
          {/* 选项卡导航 */}
          <div className="flex border-b border-slate-200 bg-white">
            <button 
              onClick={() => setActiveTab('questions')}
              className={`flex-1 py-4 text-sm font-bold flex items-center justify-center transition-all relative ${activeTab === 'questions' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Target className="w-4 h-4 mr-2" />
              智能匹配真题
              {activeTab === 'questions' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
            <button 
              onClick={() => setActiveTab('notes')}
              className={`flex-1 py-4 text-sm font-bold flex items-center justify-center transition-all relative ${activeTab === 'notes' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              我的笔记 ({notes.length})
              {activeTab === 'notes' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'questions' ? (
              <div className="space-y-6">
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs text-slate-500">AI 发现题库中有 3 道高度相关考题</p>
                </div>

                {/* 题目卡片 1 */}
                <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded uppercase tracking-wider">2023年 · 单选题</span>
                      <span className="text-xs text-emerald-600 font-bold">匹配度 98%</span>
                    </div>
                    <p className="text-sm text-slate-800 mb-6 font-bold leading-relaxed">
                      下列关于物质跨膜运输的叙述，哪一项是主动运输的特征？
                    </p>
                    <ul className="text-sm text-slate-600 space-y-3">
                      {[
                        { label: 'A', text: '顺浓度梯度，不消耗ATP' },
                        { label: 'B', text: '逆浓度梯度，消耗ATP，需要载体' },
                        { label: 'C', text: '仅需要载体蛋白，不消耗能量' },
                        { label: 'D', text: '通过膜通道蛋白进行，不消耗能量' }
                      ].map((opt, i) => (
                        <li key={i} className="p-4 rounded-xl border border-slate-100 bg-white hover:border-blue-200 hover:bg-blue-50/30 cursor-pointer transition-all flex items-center shadow-sm">
                          <span className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-xs mr-4 font-bold text-slate-500">{opt.label}</span>
                          <span className="font-medium">{opt.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button className="w-full py-3 text-sm font-bold text-blue-600 bg-blue-50/50 hover:bg-blue-100 transition-colors border-t border-blue-100">
                    查看 AI 解析 展开 ↓
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {notes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm">暂无笔记，选中左侧文本开始记录</p>
                  </div>
                ) : (
                  notes.map(note => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={note.id} 
                      className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{note.timestamp}</span>
                        <button 
                          onClick={() => setNotes(notes.filter(n => n.id !== note.id))}
                          className="p-1 hover:bg-red-50 hover:text-red-500 rounded text-slate-300 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="mb-2 p-2 bg-yellow-50 rounded border-l-2 border-yellow-400 text-xs text-slate-600 italic">
                        "{note.text}"
                      </div>
                      <p className="text-sm text-slate-800 font-medium leading-relaxed">
                        {note.content}
                      </p>
                    </motion.div>
                  ))
                )}
              </div>
            )}
          </div>
        </section>

      </main>
    </div>
  );
};

export default TopicallApp;
