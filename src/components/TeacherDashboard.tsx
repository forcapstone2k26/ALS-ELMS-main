import React, { useState } from 'react';
import { MOCK_STUDENT_ALERTS, MOCK_STUDENT_INSIGHTS } from '../data';
import { StudentInsight, Lesson } from '../types';

interface TeacherDashboardProps {
  lessons: Lesson[];
  onAddLesson: (lesson: Lesson) => void;
  onRemoveLesson: (id: string) => void;
}

export default function TeacherDashboard({ lessons, onAddLesson, onRemoveLesson }: TeacherDashboardProps) {
  const [insights, setInsights] = useState<StudentInsight[]>(MOCK_STUDENT_INSIGHTS);
  const [curriculumModules, setCurriculumModules] = useState([
    { id: 'c-1', title: 'Decimals & Percentages', category: 'Math', duration: '25 mins', created: '2 days ago' },
    { id: 'c-2', title: 'Solar System Dynamics', category: 'Science', duration: '20 mins', created: 'Yesterday' }
  ]);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState('Math');
  const [notification, setNotification] = useState<string | null>(null);

  const handleSendHelp = (studentName: string, subject: string) => {
    // Show a beautifully timed flash alert that assistance has been compiled in standard educational formats
    setNotification(`Successfully dispatched a custom Lesson Plan to ${studentName} covering ${subject}. 🚀`);
    setTimeout(() => {
      setNotification(null);
    }, 4000);

    // Update status to solved or improved
    setInsights(prev => prev.map(item => {
      if (item.name === studentName) {
        return {
          ...item,
          status: 'Assistance Dispatched (Checking progress)',
          statusType: 'mastered',
          score: Math.min(100, item.score + 15)
        };
      }
      return item;
    }));
  };

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setCurriculumModules(prev => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        title: newTitle.trim(),
        category: newCat,
        duration: '15 mins',
        created: 'Just now'
      }
    ]);
    setNewTitle('');
    
    setNotification(`Successfully drafted dynamic module "${newTitle}" inside curriculum resources! ✨`);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-[#526069] text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF9800]">Teacher Hub</span>
          <h2 className="text-2xl font-black tracking-tight leading-none mt-1">Mentor Marcus</h2>
          <p className="text-xs text-slate-300 mt-1">Instructor • Alternative Secondary Pathway • Region IV-A</p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white/10 px-4 py-2 rounded-xl text-center">
            <span className="text-lg font-black block">128</span>
            <span className="text-[10px] font-bold text-slate-300 uppercase">Enrolled</span>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl text-center">
            <span className="text-lg font-black block text-emerald-400">18</span>
            <span className="text-[10px] font-bold text-slate-300 uppercase">Active Now</span>
          </div>
        </div>
      </div>

      {/* Dispatched Notification Alert */}
      {notification && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 p-4 rounded-xl flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top duration-300">
          <span className="material-symbols-outlined text-emerald-600">check_circle</span>
          <span className="text-xs font-semibold">{notification}</span>
        </div>
      )}

      {/* Main Teacher Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Quick Alerts & Superintendent Directives */}
        <div className="lg:col-span-1 space-y-6">
          {/* Quick System Alerts */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-[#526069] uppercase tracking-wider">Quick Alerts</h3>
            
            <div className="space-y-3">
              {MOCK_STUDENT_ALERTS.map((alt) => (
                <div 
                  key={alt.id}
                  className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    alt.type === 'pending' ? 'bg-amber-50 text-amber-600' :
                    alt.type === 'post' ? 'bg-blue-50 text-blue-600' :
                    'bg-indigo-50 text-indigo-700'
                  }`}>
                    <span className="material-symbols-outlined text-[22px]">{alt.icon}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-extrabold text-xs text-slate-800 leading-tight truncate">{alt.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">{alt.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Superintendent Directives / Supabase Blueprints card */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-150 pb-2.5">
              <span className="material-symbols-outlined text-indigo-600">security</span>
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider block">Superintendent Directives</h3>
                <p className="text-[10px] text-slate-400 font-semibold block leading-tight">Supabase Bucket blueprints assigned to you</p>
              </div>
            </div>

            {lessons.filter(l => l.assignedTo?.includes('Teachers')).length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <span className="material-symbols-outlined text-2xl opacity-60 block">settings_backup_restore</span>
                <p className="text-[11px] font-semibold mt-1">No active blueprints currently released.</p>
                <p className="text-[9px] text-slate-500 mt-0.5">Admin Superintendent has yet to assign custom Supabase documents to this workspace.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lessons.filter(l => l.assignedTo?.includes('Teachers')).map((l) => (
                  <div key={l.id} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100/50 border border-slate-150 transition-colors space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded uppercase">
                        {l.category}
                      </span>
                      <span className="text-[9px] text-slate-450 font-bold">
                        {l.duration} limit
                      </span>
                    </div>
                    <h4 className="font-extrabold text-xs text-slate-800 block truncate leading-tight" title={l.title}>
                      {l.title}
                    </h4>
                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                      {l.description}
                    </p>
                    
                    {l.bucketUrl && (
                      <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-[9px] text-slate-450 font-mono truncate">Supabase Bucket link</span>
                        <a 
                          href={l.bucketUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[10px] text-indigo-600 font-extrabold flex items-center hover:underline cursor-pointer"
                        >
                          Open Booklet
                          <span className="material-symbols-outlined text-sm ml-0.5">open_in_new</span>
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Student Insights - Right Columns */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-black text-[#526069] uppercase tracking-wider">Student Insights & Alerts</h3>
          
          <div className="space-y-3">
            {insights.map((ins) => (
              <div 
                key={ins.id}
                className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-250 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-slate-200">
                    <img src={ins.avatarUrl} alt={ins.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-slate-800">{ins.name}</h4>
                    <p className="text-xs text-indigo-700 font-bold mt-0.5">{ins.subject}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`w-2 h-2 rounded-full ${ins.statusType === 'struggling' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                      <span className="text-[11px] font-semibold text-slate-500">{ins.status}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 sm:self-center">
                  <div className="text-center sm:text-right">
                    <span className="text-xs font-bold text-slate-400 block uppercase">Quiz Score</span>
                    <span className={`text-base font-extrabold block ${ins.statusType === 'struggling' ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {ins.score}%
                    </span>
                  </div>

                  {ins.statusType === 'struggling' && (
                    <button 
                      onClick={() => handleSendHelp(ins.name, ins.subject)}
                      className="bg-[#9C27B0] hover:bg-[#8e24aa] text-white font-bold text-xs px-4 py-2 rounded-lg transition-all active:scale-95 shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">send</span>
                      Send Help
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Curriculum Resource Builder Section & Module Draft */}
      <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-black text-slate-800">Dynamic Curriculum Modules</h3>
            <p className="text-xs text-slate-400 mt-0.5">Author custom lessons instantly accessible by alternative learning students.</p>
          </div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{curriculumModules.length} Active Drafts</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Active Module lists */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-extrabold text-xs text-slate-500 uppercase tracking-wider">Draft Lessons Ready To Publish</h4>
            
            <div className="space-y-3">
              {curriculumModules.map((mod) => (
                <div 
                  key={mod.id}
                  className="p-4 bg-slate-50 border border-slate-100 hover:border-indigo-150 rounded-xl flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-lg flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined">assignment</span>
                    </div>
                    <div>
                      <h5 className="font-extrabold text-sm text-slate-800 leading-tight">{mod.title}</h5>
                      <p className="text-xs text-slate-400 mt-1">Category: {mod.category} • {mod.duration} • Published {mod.created}</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-600 flex items-center gap-1 shrink-0 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Create form card */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 h-fit">
            <h4 className="font-extrabold text-xs text-slate-700 uppercase tracking-wider mb-4">Create Custom Module</h4>
            
            <form onSubmit={handleCreateModule} className="space-y-3">
              <div>
                <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Module Title</label>
                <input 
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Percentage & Ratios"
                  className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-lg p-2.5 text-xs outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Category</label>
                <select 
                  value={newCat} 
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-lg p-2.5 text-xs outline-none transition-colors"
                >
                  <option value="Math">Math</option>
                  <option value="Science">Science</option>
                  <option value="English">English</option>
                  <option value="Life Skills">Life Skills</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs p-3 rounded-lg transition-transform active:scale-95 shadow-sm"
              >
                Publish Lesson Block
              </button>
            </form>
          </div>

        </div>
      </section>

    </div>
  );
}
