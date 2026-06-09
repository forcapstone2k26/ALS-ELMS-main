import React, { useState } from 'react';
import { MOCK_STUDENT_ALERTS, MOCK_STUDENT_INSIGHTS } from '../data';
import { StudentInsight, Lesson, UserAccount, AttendanceRecord, StudentGrade } from '../types';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';

interface TeacherDashboardProps {
  lessons: Lesson[];
  onAddLesson: (lesson: Lesson) => void;
  onRemoveLesson: (id: string) => void;
  accounts: UserAccount[];
  attendance: AttendanceRecord[];
  grades: StudentGrade[];
  currentUser?: UserAccount;
}

export default function TeacherDashboard({ 
  lessons, 
  onAddLesson, 
  onRemoveLesson,
  accounts,
  attendance,
  grades,
  currentUser
}: TeacherDashboardProps) {
  const [insights, setInsights] = useState<StudentInsight[]>(MOCK_STUDENT_INSIGHTS);
  const [curriculumModules, setCurriculumModules] = useState([
    { id: 'c-1', title: 'Decimals & Percentages', category: 'Math', duration: '25 mins', created: '2 days ago' },
    { id: 'c-2', title: 'Solar System Dynamics', category: 'Science', duration: '20 mins', created: 'Yesterday' }
  ]);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState('Math');
  const [notification, setNotification] = useState<string | null>(null);

  // New states for Attendance Checker and Student Analytics tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'analytics'>('overview');
  const [filterSubject, setFilterSubject] = useState('Mathematics');
  const [filterSection, setFilterSection] = useState('Section A');
  const [filterDate, setFilterDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  
  const [localRecords, setLocalRecords] = useState<Record<string, 'present' | 'absent' | 'late'>>({});

  // Synchronize local records when filters or database logs update
  React.useEffect(() => {
    const existing = attendance.find(
      a => a.subject === filterSubject && a.section === filterSection && a.date === filterDate
    );
    if (existing) {
      setLocalRecords(existing.records);
    } else {
      const enrolled = accounts.filter(
        a => a.role === 'student' && a.section === filterSection && a.subjects?.includes(filterSubject)
      );
      const initial: Record<string, 'present' | 'absent' | 'late'> = {};
      enrolled.forEach(s => {
        initial[s.email] = 'present';
      });
      setLocalRecords(initial);
    }
  }, [filterSubject, filterSection, filterDate, attendance, accounts]);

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

  const handleSaveAttendance = async () => {
    const id = `${filterSubject.replace(/\s+/g, '')}_${filterSection.replace(/\s+/g, '')}_${filterDate}`;
    try {
      await setDoc(doc(db, 'attendance', id), {
        id,
        subject: filterSubject,
        section: filterSection,
        date: filterDate,
        records: localRecords,
        lastUpdated: new Date()
      });
      setNotification('Attendance checklist synchronized to database! 💾');
      setTimeout(() => setNotification(null), 4000);
    } catch (err) {
      console.error(err);
      setNotification('Error saving attendance. Please try again. ⚠️');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const handleExportCSV = (scope: 'day' | 'all') => {
    let csvRows = [['Date', 'Student Name', 'Email', 'Subject', 'Section', 'Status']];

    if (scope === 'day') {
      const enrolled = accounts.filter(
        s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)
      );
      enrolled.forEach(student => {
        const status = localRecords[student.email] || 'present';
        csvRows.push([
          filterDate,
          student.name,
          student.email,
          filterSubject,
          filterSection,
          status.toUpperCase()
        ]);
      });
    } else {
      const history = attendance.filter(
        a => a.subject === filterSubject && a.section === filterSection
      ).sort((a, b) => b.date.localeCompare(a.date));

      const enrolled = accounts.filter(
        s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)
      );

      history.forEach(record => {
        enrolled.forEach(student => {
          const status = record.records[student.email] || 'present';
          csvRows.push([
            record.date,
            student.name,
            student.email,
            filterSubject,
            filterSection,
            status.toUpperCase()
          ]);
        });
      });
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + csvRows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_${filterSubject.replace(/\s+/g, '')}_${filterSection.replace(/\s+/g, '')}_${scope === 'day' ? filterDate : 'FullHistory'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setNotification(`Successfully compiled and exported CSV data! 📊`);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Welcome Banner */}
      <div className="bg-[#526069] text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF9800]">Teacher Hub</span>
          <h2 className="text-2xl font-black tracking-tight leading-none mt-1">{currentUser?.name ?? 'Instructor'}</h2>
          <p className="text-xs text-slate-300 mt-1">{currentUser?.desc ?? 'Instructor • Alternative Secondary Pathway'}</p>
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
        <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top duration-300">
          <span className="material-symbols-outlined text-[#FF9800]">verified</span>
          <span className="text-xs font-semibold">{notification}</span>
        </div>
      )}

      {/* Navigation Tab Bar */}
      <div className="flex border-b border-slate-200 gap-1 pb-px overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-2.5 font-black text-xs uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">dashboard</span>
          Overview
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-5 py-2.5 font-black text-xs uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
            activeTab === 'attendance'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">co_present</span>
          Attendance Checker
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-5 py-2.5 font-black text-xs uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">analytics</span>
          Student Analytics
        </button>
      </div>

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            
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
        </>
      )}

      {/* Attendance Checker Tab */}
      {activeTab === 'attendance' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-black text-slate-800">Attendance Checker</h3>
              <p className="text-xs text-slate-450 mt-0.5">Record and view attendance parameters by date, subject and student sections.</p>
            </div>
            
            {/* CSV Export Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => handleExportCSV('day')}
                className="px-3.5 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-all active:scale-97"
              >
                <span className="material-symbols-outlined text-sm text-slate-500">download</span>
                Export Daily CSV
              </button>
              <button
                onClick={() => handleExportCSV('all')}
                className="px-3.5 py-2 border border-slate-200 hover:border-slate-350 hover:bg-indigo-50/20 text-indigo-700 bg-indigo-50/50 font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-all active:scale-97"
              >
                <span className="material-symbols-outlined text-sm">download_for_offline</span>
                Export History CSV
              </button>
            </div>
          </div>

          {/* Filtering Console Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4.5 rounded-xl border border-slate-150 shadow-2xs">
            <div>
              <label className="text-[10px] font-black text-slate-550 uppercase block mb-1">Select Subject</label>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-2.5 text-xs outline-none font-bold shadow-sm"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
                <option value="Life Skills">Life Skills</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-550 uppercase block mb-1">Select Section</label>
              <select
                value={filterSection}
                onChange={(e) => setFilterSection(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-2.5 text-xs outline-none font-bold shadow-sm"
              >
                <option value="Section A">Section A</option>
                <option value="Section B">Section B</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-550 uppercase block mb-1">Date</label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-2.5 text-xs outline-none font-semibold shadow-sm text-slate-700"
              />
            </div>
          </div>

          {/* Students List for Attendance */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs font-black text-slate-455 uppercase tracking-wider">
                Students Enrolled ({accounts.filter(s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)).length})
              </span>
              <span className="text-[10px] text-slate-400 font-semibold italic">
                *Changes are stored locally until synced.
              </span>
            </div>

            {accounts.filter(s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)).length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <span className="material-symbols-outlined text-3xl text-slate-350">group_off</span>
                <p className="text-xs font-bold text-slate-500 mt-2">No students enrolled in {filterSection} for {filterSubject}.</p>
              </div>
            ) : (
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-2xs bg-white">
                <div className="divide-y divide-slate-100">
                  {accounts.filter(s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)).map(student => {
                    const status = localRecords[student.email] || 'present';
                    return (
                      <div key={student.email} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                        {/* Student profile */}
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold flex items-center justify-center text-sm uppercase shrink-0 shadow-2xs">
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-xs text-slate-800 leading-none">{student.name}</h4>
                            <p className="text-[10.5px] text-slate-450 mt-1 font-mono">{student.email}</p>
                          </div>
                        </div>

                        {/* Status Toggle Buttons */}
                        <div className="flex items-center gap-1.5 self-start sm:self-center">
                          <button
                            type="button"
                            onClick={() => setLocalRecords(prev => ({ ...prev, [student.email]: 'present' }))}
                            className={`px-3.5 py-1.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                              status === 'present'
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-650'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => setLocalRecords(prev => ({ ...prev, [student.email]: 'late' }))}
                            className={`px-3.5 py-1.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                              status === 'late'
                                ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-655'
                            }`}
                          >
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() => setLocalRecords(prev => ({ ...prev, [student.email]: 'absent' }))}
                            className={`px-3.5 py-1.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                              status === 'absent'
                                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-650'
                            }`}
                          >
                            Absent
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sync Button */}
          {accounts.filter(s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)).length > 0 && (
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={handleSaveAttendance}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition-all shadow-sm active:scale-97 cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">cloud_done</span>
                Sync Daily Attendance
              </button>
            </div>
          )}
        </div>
      )}

      {/* Student Analytics Tab */}
      {activeTab === 'analytics' && (() => {
        const enrolled = accounts.filter(
          s => s.role === 'student' && s.section === filterSection && s.subjects?.includes(filterSubject)
        );

        const subAttendance = attendance.filter(
          a => a.subject === filterSubject && a.section === filterSection
        );

        const subGrades = grades.filter(
          g => g.subject === filterSubject && g.section === filterSection
        );

        // Calculate Average Attendance Rate
        let totalLogsExpected = 0;
        let totalAttended = 0;
        
        const absencesRecord: Record<string, number> = {};
        enrolled.forEach(s => {
          absencesRecord[s.email] = 0;
          subAttendance.forEach(log => {
            const status = log.records[s.email];
            if (status) {
              totalLogsExpected++;
              if (status === 'present' || status === 'late') {
                totalAttended++;
              }
              if (status === 'absent') {
                absencesRecord[s.email]++;
              }
            }
          });
        });

        const attendanceRate = totalLogsExpected > 0 ? (totalAttended / totalLogsExpected) * 100 : 100;

        // Calculate Grade Metrics
        const gradeAverage = subGrades.length > 0 ? subGrades.reduce((sum, g) => sum + g.score, 0) / subGrades.length : 0;

        const distribution = {
          excellent: 0,    // 90-100
          good: 0,         // 80-89
          satisfactory: 0, // 70-79
          struggling: 0    // <70
        };

        subGrades.forEach(g => {
          if (g.score >= 90) distribution.excellent++;
          else if (g.score >= 80) distribution.good++;
          else if (g.score >= 70) distribution.satisfactory++;
          else distribution.struggling++;
        });

        // Identify At Risk Students
        const atRiskStudents = enrolled.map(student => {
          const absenceCount = absencesRecord[student.email] || 0;
          const gradeRec = subGrades.find(g => g.studentEmail === student.email);
          const score = gradeRec ? gradeRec.score : null;
          return {
            ...student,
            absences: absenceCount,
            score
          };
        }).filter(s => s.absences > 3 || (s.score !== null && s.score < 70));

        // Attendance Stats Breakdown
        let presentCount = 0;
        let lateCount = 0;
        let absentCount = 0;
        subAttendance.forEach(log => {
          enrolled.forEach(s => {
            const status = log.records[s.email];
            if (status === 'present') presentCount++;
            else if (status === 'late') lateCount++;
            else if (status === 'absent') absentCount++;
          });
        });
        const totalStatCount = presentCount + lateCount + absentCount;
        const presentPercent = totalStatCount > 0 ? (presentCount / totalStatCount) * 100 : 100;
        const latePercent = totalStatCount > 0 ? (lateCount / totalStatCount) * 100 : 0;
        const absentPercent = totalStatCount > 0 ? (absentCount / totalStatCount) * 100 : 0;

        return (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Filters Header */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div>
                <h3 className="text-lg font-black text-slate-800">Student Analytics Dashboard</h3>
                <p className="text-xs text-slate-450 mt-0.5">Explore comparative visualizations, academic distributions and risk markers.</p>
              </div>

              {/* Filtering Consoles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4.5 rounded-xl border border-slate-150">
                <div>
                  <label className="text-[10px] font-black text-slate-550 uppercase block mb-1">Filter Subject</label>
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-2.5 text-xs outline-none font-bold shadow-sm"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                    <option value="English">English</option>
                    <option value="Life Skills">Life Skills</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-550 uppercase block mb-1">Filter Section</label>
                  <select
                    value={filterSection}
                    onChange={(e) => setFilterSection(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-2.5 text-xs outline-none font-bold shadow-sm"
                  >
                    <option value="Section A">Section A</option>
                    <option value="Section B">Section B</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-2xl font-bold">co_present</span>
                </div>
                <div>
                  <span className="text-[10.5px] font-bold text-slate-405 block uppercase leading-none">Average Attendance</span>
                  <span className="text-2xl font-black text-slate-800 mt-1.5 block leading-none">
                    {attendanceRate.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-2xl font-bold">school</span>
                </div>
                <div>
                  <span className="text-[10.5px] font-bold text-slate-405 block uppercase leading-none">Average Class Score</span>
                  <span className="text-2xl font-black text-slate-800 mt-1.5 block leading-none">
                    {gradeAverage > 0 ? `${gradeAverage.toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm flex items-center gap-4 transition-colors ${
                atRiskStudents.length > 0 ? 'bg-rose-50 border-rose-100 animate-pulse' : 'bg-white border-slate-100'
              }`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  atRiskStudents.length > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  <span className="material-symbols-outlined text-2xl font-bold">warning</span>
                </div>
                <div>
                  <span className="text-[10.5px] font-bold text-slate-405 block uppercase leading-none">At-Risk Students</span>
                  <span className={`text-2xl font-black mt-1.5 block leading-none ${atRiskStudents.length > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
                    {atRiskStudents.length} Active {atRiskStudents.length === 1 ? 'Case' : 'Cases'}
                  </span>
                </div>
              </div>
            </div>

            {/* Graphics Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Grade Distribution Bar Graph */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-800">Grade Distribution</h4>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">Academic performance groupings for enrolled students.</p>
                </div>

                {subGrades.length === 0 ? (
                  <div className="h-48 flex items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    <span className="text-xs font-semibold text-slate-405">No academic scores recorded.</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Excellent */}
                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                        <span>Excellent (90 - 100%)</span>
                        <span className="text-indigo-650 font-extrabold">{distribution.excellent} Students</span>
                      </div>
                      <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000"
                          style={{ width: `${subGrades.length > 0 ? (distribution.excellent / subGrades.length) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Good */}
                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                        <span>Good (80 - 89%)</span>
                        <span className="text-blue-650 font-extrabold">{distribution.good} Students</span>
                      </div>
                      <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-1000"
                          style={{ width: `${subGrades.length > 0 ? (distribution.good / subGrades.length) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Satisfactory */}
                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                        <span>Satisfactory (70 - 79%)</span>
                        <span className="text-amber-650 font-extrabold">{distribution.satisfactory} Students</span>
                      </div>
                      <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-1000"
                          style={{ width: `${subGrades.length > 0 ? (distribution.satisfactory / subGrades.length) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Struggling */}
                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-rose-700 mb-1">
                        <span>Needs Improvement (&lt; 70%)</span>
                        <span className="text-rose-700 font-extrabold">{distribution.struggling} Students</span>
                      </div>
                      <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-rose-500 to-red-500 rounded-full transition-all duration-1000"
                          style={{ width: `${subGrades.length > 0 ? (distribution.struggling / subGrades.length) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Attendance Log Stats breakdown chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-5">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-800">Attendance Status Breakdown</h4>
                  <p className="text-[10.5px] text-slate-400 mt-0.5">Aggregated status allocations for recorded logs.</p>
                </div>

                {subAttendance.length === 0 ? (
                  <div className="h-48 flex items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    <span className="text-xs font-semibold text-slate-405">No attendance history logs recorded.</span>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Stacked percentage visual bar */}
                    <div className="w-full h-7 rounded-xl overflow-hidden flex shadow-2xs border border-slate-200/50">
                      <div className="h-full bg-emerald-500 transition-all duration-700" style={{ width: `${presentPercent}%` }} title={`Present: ${presentPercent.toFixed(1)}%`}></div>
                      <div className="h-full bg-amber-400 transition-all duration-700" style={{ width: `${latePercent}%` }} title={`Late: ${latePercent.toFixed(1)}%`}></div>
                      <div className="h-full bg-rose-500 transition-all duration-700" style={{ width: `${absentPercent}%` }} title={`Absent: ${absentPercent.toFixed(1)}%`}></div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-1 text-center text-xs font-bold">
                      <div className="p-3.5 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100/50">
                        <span className="block text-base font-extrabold text-emerald-600 leading-none">{presentPercent.toFixed(1)}%</span>
                        <span className="text-[9.5px] text-emerald-800/85 uppercase tracking-wider mt-1.5 block">Present</span>
                      </div>
                      <div className="p-3.5 bg-amber-50 text-amber-800 rounded-2xl border border-amber-100/50">
                        <span className="block text-base font-extrabold text-amber-600 leading-none">{latePercent.toFixed(1)}%</span>
                        <span className="text-[9.5px] text-amber-800/85 uppercase tracking-wider mt-1.5 block">Late</span>
                      </div>
                      <div className="p-3.5 bg-rose-50 text-rose-800 rounded-2xl border border-rose-100/50">
                        <span className="block text-base font-extrabold text-rose-600 leading-none">{absentPercent.toFixed(1)}%</span>
                        <span className="text-[9.5px] text-rose-800/85 uppercase tracking-wider mt-1.5 block">Absent</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* At-Risk Registries list */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-800">At-Risk Student Registry</h4>
                <p className="text-[10.5px] text-slate-400 mt-0.5">Students flagged due to high absences (&gt;3) or grades below 70%.</p>
              </div>

              {atRiskStudents.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-150">
                  <span className="material-symbols-outlined text-emerald-650 text-3xl font-bold">verified_user</span>
                  <p className="text-xs font-extrabold text-emerald-700 mt-2">Zero cases! Student performance logs are fully healthy.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {atRiskStudents.map(student => {
                    const isAbsenceRisk = student.absences > 3;
                    const isGradeRisk = student.score !== null && student.score < 70;
                    return (
                      <div key={student.email} className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:border-slate-350">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-250 text-rose-700 font-bold flex items-center justify-center text-sm uppercase shrink-0 shadow-2xs">
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h5 className="font-extrabold text-xs text-slate-800 leading-none">{student.name}</h5>
                            <p className="text-[10.5px] text-slate-450 mt-1 font-mono">{student.email}</p>
                            <div className="flex gap-1.5 mt-2">
                              {isAbsenceRisk && (
                                <span className="text-[9px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md font-bold uppercase border border-rose-200">
                                  ⚠️ Absences: {student.absences}
                                </span>
                              )}
                              {isGradeRisk && (
                                <span className="text-[9px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md font-bold uppercase border border-rose-200">
                                  ⚠️ Grade: {student.score}%
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSendHelp(student.name, filterSubject)}
                          className="bg-[#9C27B0] hover:bg-[#8e24aa] text-white font-extrabold text-[10.5px] px-3.5 py-2 rounded-lg transition-all active:scale-95 shadow-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[13px]">send</span>
                          Dispatch Assist Block
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        );
      })()}
    </div>
  );
}
