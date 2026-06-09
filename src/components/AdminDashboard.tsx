import React, { useState } from 'react';
import { MOCK_USER_ENROLLMENTS } from '../data';
import { UserEnrollment, Lesson, UserAccount, PortalType } from '../types';

interface AdminDashboardProps {
  lessons: Lesson[];
  onAddLesson: (lesson: Lesson) => void;
  onRemoveLesson: (id: string) => void;
  accounts: UserAccount[];
  onAddAccount: (account: UserAccount) => void;
  onRemoveAccount: (email: string) => void;
}

interface BuilderSlideInput {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
}

interface BuilderQuizInput {
  id: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export default function AdminDashboard({ 
  lessons, 
  onAddLesson, 
  onRemoveLesson,
  accounts,
  onAddAccount,
  onRemoveAccount
}: AdminDashboardProps) {
  const [enrollments, setEnrollments] = useState<UserEnrollment[]>(MOCK_USER_ENROLLMENTS); 
  const [logMessages, setLogMessages] = useState<string[]>([
    "System check: All 14 remote learning databases synchronized successfully.",
    "Database backup completed. Next automated checkpoint scheduled in 12 hours."
  ]);
  const [notification, setNotification] = useState<string | null>(null);

  const handleApprove = (id: string, name: string) => {
    setEnrollments(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, status: 'Active' };
      }
      return item;
    }));

    setNotification(`Successfully approved credentials for ${name}. 💚`);
    setLogMessages(prev => [`Approved credentials for enrollment ID: ${id} (${name})`, ...prev]);

    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleDecline = (id: string, name: string) => {
    setEnrollments(prev => prev.filter(item => item.id !== id));
    setNotification(`Removed enrollment credential request for ${name}. ⚠️`);
    setLogMessages(prev => [`Declined or pruned registration request: ${id} (${name})`, ...prev]);

    setTimeout(() => {
      setNotification(null);
    }, 4005);
  };

  const [supTitle, setSupTitle] = useState('');
  const [supCategory, setSupCategory] = useState<'Math' | 'Science' | 'English' | 'Life Skills'>('Science');
  const [supLevel, setSupLevel] = useState(2);
  const [supDuration, setSupDuration] = useState('15 mins');
  const [supBucketUrl, setSupBucketUrl] = useState('https://ntpvgwxtunpsayayemqq.supabase.co/storage/v1/object/public/lessons/ecology_blueprints_v2.pdf');
  const [supRecipient, setSupRecipient] = useState<'student' | 'teacher'>('student');
  const [supDescription, setSupDescription] = useState('Comprehensive alternative learning booklet covering biological interaction and local organic agriculture.');

  // Custom dynamic textbook builder states
  const [creationMethod, setCreationMethod] = useState<'link' | 'interactive'>('link');
  
  const [builderSlides, setBuilderSlides] = useState<BuilderSlideInput[]>([
    { id: 'slide-1', title: 'Chapter 1: Foundations', content: '', imageUrl: '' },
    { id: 'slide-2', title: 'Chapter 2: Deep Dive Practice', content: '', imageUrl: '' }
  ]);

  const [builderQuizzes, setBuilderQuizzes] = useState<BuilderQuizInput[]>([
    {
      id: 'quiz-1',
      question: '',
      options: { A: '', B: '', C: '', D: '' },
      correctAnswer: 'A',
      explanation: ''
    }
  ]);

  const handleAddSlide = () => {
    const nextIdx = builderSlides.length + 1;
    setBuilderSlides(prev => [
      ...prev,
      { id: `slide-${Date.now()}-${nextIdx}`, title: `Slide Heading #${nextIdx}`, content: '', imageUrl: '' }
    ]);
    setNotification(`Added Slide #${nextIdx}! 📝 Use the layout controls to reorder.`);
  };

  const handleRemoveSlide = (id: string) => {
    if (builderSlides.length <= 1) {
      setNotification('A manual textbook must contain at least 1 slide! ⚠️');
      return;
    }
    setBuilderSlides(prev => prev.filter(s => s.id !== id));
    setNotification('Removed textbook slide.');
  };

  const handleMoveSlide = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === builderSlides.length - 1) return;
    
    const newSlides = [...builderSlides];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newSlides[index];
    newSlides[index] = newSlides[targetIdx];
    newSlides[targetIdx] = temp;
    setBuilderSlides(newSlides);
    setNotification('Reordered textbook slides.');
  };

  const handleAddQuiz = () => {
    const nextIdx = builderQuizzes.length + 1;
    setBuilderQuizzes(prev => [
      ...prev,
      {
        id: `quiz-${Date.now()}-${nextIdx}`,
        question: '',
        options: { A: '', B: '', C: '', D: '' },
        correctAnswer: 'A',
        explanation: ''
      }
    ]);
    setNotification(`Added Quiz Question #${nextIdx}! 🧠 Define option variables A-D.`);
  };

  const handleRemoveQuiz = (id: string) => {
    if (builderQuizzes.length <= 1) {
      setNotification('Interactive lessons must have at least 1 quiz question! ⚠️');
      return;
    }
    setBuilderQuizzes(prev => prev.filter(q => q.id !== id));
    setNotification('Removed quiz question.');
  };

  const handleMoveQuiz = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === builderQuizzes.length - 1) return;

    const newQuizzes = [...builderQuizzes];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newQuizzes[index];
    newQuizzes[index] = newQuizzes[targetIdx];
    newQuizzes[targetIdx] = temp;
    setBuilderQuizzes(newQuizzes);
    setNotification('Reordered quiz question hierarchy.');
  };

  // Dynamic user account creation states
  const [newAccName, setNewAccName] = useState('');
  const [newAccEmail, setNewAccEmail] = useState('');
  const [newAccPassword, setNewAccPassword] = useState('password');
  const [newAccRole, setNewAccRole] = useState<PortalType>('student');
  const [newAccDesc, setNewAccDesc] = useState('');
  const [newAccSection, setNewAccSection] = useState('');
  const [newAccGrade, setNewAccGrade] = useState<number | ''>('');
  const [newAccSubjects, setNewAccSubjects] = useState<string[]>([]);

  const ALS_SUBJECTS = [
    { value: 'Science', label: '🧪 Science & Ecosystems' },
    { value: 'Math', label: '🔢 Mathematics (ALS Path)' },
    { value: 'English', label: '🗣️ English Communication' },
    { value: 'Life Skills', label: '🛠️ Life Skills & Civics' },
  ];

  const toggleSubject = (value: string) => {
    setNewAccSubjects(prev =>
      prev.includes(value) ? prev.filter(s => s !== value) : [...prev, value]
    );
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim() || !newAccEmail.trim()) {
      setNotification('Please enter a valid name and email address. ⚠️');
      return;
    }

    if (accounts.some(acc => acc.email.toLowerCase() === newAccEmail.trim().toLowerCase())) {
      setNotification('An identity with that email address is already registered. ⚠️');
      return;
    }

    const defaultAvatars: Record<PortalType, string> = {
      student: '🎓',
      teacher: '🧑‍🏫',
      admin: '🏢'
    };

    const defaultDescs: Record<PortalType, string> = {
      student: 'ALS Alternative Secondary Learner',
      teacher: 'Regional Instructor (Region IV-A)',
      admin: 'Regional Operations Director'
    };

    const newAccount: UserAccount = {
      name: newAccName.trim(),
      email: newAccEmail.trim().toLowerCase(),
      role: newAccRole,
      label: `${newAccName.trim()} (${newAccRole.charAt(0).toUpperCase() + newAccRole.slice(1)})`,
      desc: newAccDesc.trim() || defaultDescs[newAccRole],
      avatar: defaultAvatars[newAccRole],
      password: newAccPassword || 'password',
      ...(newAccSection.trim() && { section: newAccSection.trim() }),
      ...(newAccGrade !== '' && { gradeLevel: Number(newAccGrade) }),
      ...(newAccSubjects.length > 0 && { subjects: newAccSubjects }),
    };

    onAddAccount(newAccount);
    setNewAccName('');
    setNewAccEmail('');
    setNewAccPassword('password');
    setNewAccDesc('');
    setNewAccSection('');
    setNewAccGrade('');
    setNewAccSubjects([]);
    
    setNotification(`Successfully registered new ${newAccRole} account for ${newAccount.name}! 🔐`);
    setLogMessages(prev => [`Created dynamic Portal RBAC identity: ${newAccount.name} (${newAccount.email}) [${newAccRole.toUpperCase()}]`, ...prev]);
  };

  const handlePublishSupabase = (e: React.FormEvent) => {
    e.preventDefault();

    let newLesson: Lesson;
    if (creationMethod === 'interactive') {
      const invalidSlide = builderSlides.find(s => !s.title.trim() || !s.content.trim());
      if (invalidSlide) {
        setNotification('Please fill in a Title and Body Text for all textbook slides. ⚠️');
        return;
      }
      
      const invalidQuiz = builderQuizzes.find(q => !q.question.trim() || !q.options.A.trim() || !q.options.B.trim());
      if (invalidQuiz) {
        setNotification('Every quiz question must define at least a Question statement and options A and B! ⚠️');
        return;
      }

      if (!supTitle.trim()) {
        setNotification('Please enter a Lesson Module Title.');
        return;
      }

      const lessonParts = builderSlides.map((slide, idx) => ({
        title: slide.title.trim(),
        content: slide.content.trim(),
        imageUrl: slide.imageUrl.trim() || undefined,
        icon: idx === 0 ? 'auto_stories' : idx % 2 === 1 ? 'school' : 'psychology'
      }));

      const lessonQuizzes = builderQuizzes.map(q => {
        const optionList: string[] = [];
        if (q.options.A.trim()) optionList.push(q.options.A.trim());
        if (q.options.B.trim()) optionList.push(q.options.B.trim());
        if (q.options.C.trim()) optionList.push(q.options.C.trim());
        if (q.options.D.trim()) optionList.push(q.options.D.trim());
        
        return {
          question: q.question.trim(),
          options: optionList,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation.trim() || `Correct answer! Excellent progress. (+100 Coins reward)`
        };
      });

      newLesson = {
        id: `sup-${Date.now()}`,
        title: supTitle.trim(),
        category: supCategory,
        level: supLevel,
        duration: supDuration,
        description: supDescription || lessonParts[0].content.substring(0, 100) + '...',
        progress: 0,
        assetUrl: supCategory === 'Math' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMG5BPSp6RF1_qWoB091w0NCI-dfBgRJ48uICFHwNMdJF7HvO-oLb6he03CyyHUZgbhbLYo-CVTS58lgV4TvcpLeqPE0Krh7CEfrt6LXJJqjuYPQPmbSi_jZkRh8AvDwa1zQk0NZYFmJW8HxX4SxWK5txhS4Inqn3H_eT8MIxxVzAew3iCB7tqD9d1G_otijNVkoVpcUnptR2BQoChQYHchioHEPzHQoejGGyAWAQCMRTNWVPHrPG52QTxGZGu3KWipkTE8pA-KRE' :
                 supCategory === 'Science' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJyvH30uHe26QqhBfpDQuAHjwoyAs1BdvCupuu9Snf3yjhNLq2y3vT35OvoYoFyCU5aVXhCmVGSJ8rmHepnIAcFRkcXOURqyxc0ItCZRWS31xbLTwTRR4amXaHdh1l0mu6m_rNmI21EZ5SX11eafxQ4x9j79WVXaRBhtHf2amoGNcuw0r0EIL90HGJhzCzyC7ivJcYUHSVVgBlUmxEgECDMXhocbOjuErgQdmoJhW0mOVBc0xDGyEODHmMnUoPM_bjUaJzOvuTrqw' :
                 supCategory === 'English' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuDE-BXqQ6EFQrGv_0bveAFQxNdS7gHxRL7lylGFTiHeFky1sDUWHx0mb6Z9IpFzxuGDSveJ2x4eLQBwBg3ch-P_K18lhkMyIBxNXlp3I_3pb-n8ZPAkh_XWALD4UsgPS35R1RT10wyhjc9yViAD5lI_9JwPyRTtupqqNFJfsxJ1ayFfOnZDNLJplGBJup0DgUbtXIcwjhBtoFewNEG5vLlUjcgO40xuTbvlWZMXbQcZrAHUkOmNm-HHFzWzeHNTrNyu1ni54fAfbzI' :
                 'https://lh3.googleusercontent.com/aida-public/AB6AXuD8Ihbn1lS_HTUSu-zs16FbWWUuduAHmNw9n8gduDhzNFkUWtQA3cKPDILlwaImvQFiobuGr92qXQoSdAEIeS5Ve3KpljYn7ZCHdl0ICIEoSGSg-yVtHs7AX9f7xw-cpuGTIydGuDURzJUbLFMyJ74tvRK3GReLLbMcRCckUdlcggoeheOmEvarwotbxEq2G-JRjcy_Btc2_KFovY1Drp6ot6x4VdBy8mKeLc0s0IIjYdx74lQkjFpAI5sms9oGh4lwABE0wjWMJx0',
        rewardText: `Textbook Complete: Level ${supLevel}`,
        assignedTo: supRecipient === 'student' ? 'Student Alex' : 'Only Teachers (Blueprints)',
        uploadedBy: 'Admin Superintendent',
        parts: lessonParts,
        quiz: lessonQuizzes[0], // backward compatibility
        quizzes: lessonQuizzes
      };
    } else {
      if (!supTitle.trim() || !supBucketUrl.trim()) {
        setNotification('Please fill in module title and bucket link. ⚠️');
        return;
      }
      newLesson = {
        id: `sup-${Date.now()}`,
        title: supTitle.trim(),
        category: supCategory,
        level: supLevel,
        duration: supDuration,
        description: supDescription || 'No description supplied.',
        progress: 0,
        assetUrl: supCategory === 'Math' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuDMG5BPSp6RF1_qWoB091w0NCI-dfBgRJ48uICFHwNMdJF7HvO-oLb6he03CyyHUZgbhbLYo-CVTS58lgV4TvcpLeqPE0Krh7CEfrt6LXJJqjuYPQPmbSi_jZkRh8AvDwa1zQk0NZYFmJW8HxX4SxWK5txhS4Inqn3H_eT8MIxxVzAew3iCB7tqD9d1G_otijNVkoVpcUnptR2BQoChQYHchioHEPzHQoejGGyAWAQCMRTNWVPHrPG52QTxGZGu3KWipkTE8pA-KRE' :
                 supCategory === 'Science' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJyvH30uHe26QqhBfpDQuAHjwoyAs1BdvCupuu9Snf3yjhNLq2y3vT35OvoYoFyCU5aVXhCmVGSJ8rmHepnIAcFRkcXOURqyxc0ItCZRWS31xbLTwTRR4amXaHdh1l0mu6m_rNmI21EZ5SX11eafxQ4x9j79WVXaRBhtHf2amoGNcuw0r0EIL90HGJhzCzyC7ivJcYUHSVVgBlUmxEgECDMXhocbOjuErgQdmoJhW0mOVBc0xDGyEODHmMnUoPM_bjUaJzOvuTrqw' :
                 supCategory === 'English' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuDE-BXqQ6EFQrGv_0bveAFQxNdS7gHxRL7lylGFTiHeFky1sDUWHx0mb6Z9IpFzxuGDSveJ2x4eLQBwBg3ch-P_K18lhkMyIBxNXlp3I_3pb-n8ZPAkh_XWALD4UsgPS35R1RT10wyhjc9yViAD5lI_9JwPyRTtupqqNFJfsxJ1ayFfOnZDNLJplGBJup0DgUbtXIcwjhBtoFewNEG5vLlUjcgO40xuTbvlWZMXbQcZrAHUkOmNm-HHFzWzeHNTrNyu1ni54fAfbzI' :
                 'https://lh3.googleusercontent.com/aida-public/AB6AXuD8Ihbn1lS_HTUSu-zs16FbWWUuduAHmNw9n8gduDhzNFkUWtQA3cKPDILlwaImvQFiobuGr92qXQoSdAEIeS5Ve3KpljYn7ZCHdl0ICIEoSGSg-yVtHs7AX9f7xw-cpuGTIydGuDURzJUbLFMyJ74tvRK3GReLLbMcRCckUdlcggoeheOmEvarwotbxEq2G-JRjcy_Btc2_KFovY1Drp6ot6x4VdBy8mKeLc0s0IIjYdx74lQkjFpAI5sms9oGh4lwABE0wjWMJx0',
        rewardText: `Supabase Bucket: Level ${supLevel}`,
        bucketUrl: supBucketUrl.trim(),
        assignedTo: supRecipient === 'student' ? 'Student Alex' : 'Only Teachers (Blueprints)',
        uploadedBy: 'Admin Superintendent'
      };
    }

    onAddLesson(newLesson);
    setSupTitle('');
    setSupDescription('');
    
    // Clear out/reset dynamic builders to neat templates
    setBuilderSlides([
      { id: 'slide-1', title: 'Chapter 1: Foundations', content: '', imageUrl: '' },
      { id: 'slide-2', title: 'Chapter 2: Deep Dive Practice', content: '', imageUrl: '' }
    ]);
    setBuilderQuizzes([
      {
        id: 'quiz-1',
        question: '',
        options: { A: '', B: '', C: '', D: '' },
        correctAnswer: 'A',
        explanation: ''
      }
    ]);

    setNotification(`Successfully registered and dispatched "${newLesson.title}"! 🔗`);
    setLogMessages(prev => [`Linked custom educational resource on ${supCategory} target: ${supRecipient}. Interactive? ${creationMethod === 'interactive'}`, ...prev]);

    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const currentAdminLessons = lessons.filter(l => l.uploadedBy === 'Admin Superintendent');

  return (
    <div className="space-y-6">
      
      {/* Welcome & Global Metadata header */}
      <div className="bg-[#1e293b] text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF9800]">System Administration</span>
          <h2 className="text-2xl font-black tracking-tight leading-none mt-1">Superintendent Portal</h2>
          <p className="text-xs text-slate-400 mt-1">Regional Administrator • Alternative Learning Center Operations</p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white/10 px-4 py-2 rounded-xl text-center">
            <span className="text-lg font-black block">{2548 + currentAdminLessons.length}</span>
            <span className="text-[10px] font-bold text-slate-300 uppercase">Active Users</span>
          </div>
        </div>
      </div>

      {/* Approve Toast Container */}
      {notification && (
        <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center gap-3 shadow-md animate-in fade-in slide-in-from-top duration-300">
          <span className="material-symbols-outlined text-[#FF9800]">verified</span>
          <span className="text-xs font-semibold">{notification}</span>
        </div>
      )}

      {/* Grid of details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Verification Queue & Approvals */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-black text-sm text-slate-800 uppercase tracking-wider">Credentials Verification Queue</h3>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {enrollments.filter(e => e.status === 'Pending').length} Pending Review
            </span>
          </div>

          <div className="space-y-3">
            {enrollments.map((user) => (
              <div 
                key={user.id}
                className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:bg-slate-100/60"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full font-bold flex items-center justify-center shrink-0 ${user.colorScheme}`}>
                    {user.initials}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-800 leading-tight">{user.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">Role: {user.role} • Registered {user.joined}</p>
                    <p className="text-xs font-bold text-indigo-700 mt-0.5">{user.program}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {user.status === 'Pending' ? (
                    <>
                      <button 
                        onClick={() => handleDecline(user.id, user.name)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3.5 py-2 rounded-lg transition-transform active:scale-95"
                      >
                        Decline
                      </button>
                      <button 
                        onClick={() => handleApprove(user.id, user.name)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-transform active:scale-95 flex items-center gap-1 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-xs">verified</span>
                        Approve
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Verified & Active
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Traffic and log entries */}
        <div className="space-y-6">
          
          {/* System Console activity logs */}
          <div className="bg-slate-900 text-slate-300 p-5 rounded-2xl font-mono text-[11px] shadow-sm space-y-3 border border-slate-800 h-44 overflow-y-auto">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">System Log Terminal</h4>
            <div className="space-y-2">
              {logMessages.map((msg, i) => (
                <p key={i} className="leading-relaxed">
                  <span className="text-[#FF9800] mr-1">&gt;</span> {msg}
                </p>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* NEW: Supabase Storage Bucket & Multi-level Assignment Console */}
      <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block bg-indigo-50 px-2 rounded-md w-fit">Cloud Asset Gateway</span>
          <h3 className="text-xl font-black text-slate-800 tracking-tight mt-1">🔗 Supabase Bucket Lesson Link Manager</h3>
          <p className="text-xs text-slate-500 mt-1">
            As an Administrator, you can map fixed resource subjects uploaded in your **Supabase Storage bucket** to either teachers (guidelines & blueprints) or students (interactive materials).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Create custom Supabase link mapping */}
          <div className="lg:col-span-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <h4 className="font-extrabold text-sm text-slate-800 mb-3 block">Configure Module Blueprint</h4>

            <div className="flex gap-2 p-1 bg-slate-200/50 rounded-xl mb-5 border border-slate-100">
              <button
                type="button"
                onClick={() => setCreationMethod('link')}
                className={`flex-1 py-2 text-center text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                  creationMethod === 'link' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                📁 Direct Bucket File Link
              </button>
              <button
                type="button"
                onClick={() => setCreationMethod('interactive')}
                className={`flex-1 py-2 text-center text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                  creationMethod === 'interactive' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ✨ Interactive Slide Builder
              </button>
            </div>
            
            <form onSubmit={handlePublishSupabase} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Module / Lesson Title</label>
                  <input
                    type="text"
                    value={supTitle}
                    onChange={(e) => setSupTitle(e.target.value)}
                    placeholder="e.g. Philippine Agro-Forestry Handout"
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Asset Subject Area</label>
                  <select
                    value={supCategory}
                    onChange={(e) => setSupCategory(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-bold transition-all shadow-sm"
                  >
                    <option value="Science">🧪 Science & Ecosystems</option>
                    <option value="Math">🔢 Mathematics (ALS Path)</option>
                    <option value="English">🗣️ English Communication</option>
                    <option value="Life Skills">🛠️ Life Skills & Civics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Module Level</label>
                  <select
                    value={supLevel}
                    onChange={(e) => setSupLevel(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-bold transition-all shadow-sm"
                  >
                    <option value="1">Level 1 (Elementary)</option>
                    <option value="2">Level 2 (Secondary Lower)</option>
                    <option value="3">Level 3 (Secondary Advanced)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Expected Study Duration</label>
                  <input
                    type="text"
                    value={supDuration}
                    onChange={(e) => setSupDuration(e.target.value)}
                    placeholder="e.g. 15 mins"
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Target Audience (RBAC)</label>
                  <div className="flex gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setSupRecipient('student')}
                      className={`flex-1 text-center text-[10px] py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                        supRecipient === 'student' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Students
                    </button>
                    <button
                      type="button"
                      onClick={() => setSupRecipient('teacher')}
                      className={`flex-1 text-center text-[10px] py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                        supRecipient === 'teacher' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Teachers
                    </button>
                  </div>
                </div>
              </div>

              {creationMethod === 'link' ? (
                <>
                  <div>
                    <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">🔗 Supabase Bucket Link (PDF, Doc, or Asset URL)</label>
                    <div className="relative rounded-xl shadow-sm">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-indigo-700 text-sm">cloud_sync</span>
                      <input
                        type="url"
                        value={supBucketUrl}
                        onChange={(e) => setSupBucketUrl(e.target.value)}
                        placeholder="https://supabase.co/storage/v1/object/public/buckets/document.pdf"
                        className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 pl-9 text-xs outline-none font-mono text-indigo-900 transition-all font-semibold"
                        required={creationMethod === 'link'}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Copy-paste any bucket object reference link directly from your Supabase panel.
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Summary Description (Shown prior to preview)</label>
                    <textarea
                      value={supDescription}
                      onChange={(e) => setSupDescription(e.target.value)}
                      placeholder="Summarize the core topics in the Supabase module file..."
                      rows={2}
                      className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm"
                    />
                  </div>
                </>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs animate-in slide-in-from-top-1 duration-150">
                  <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex items-center gap-2">
                    <span className="material-symbols-outlined text-indigo-700 text-[18px]">auto_stories</span>
                    <span className="text-[10px] font-black text-indigo-800">MANUAL TEXTBOOK BUILDER (NO PDF LINK NEEDED)</span>
                  </div>

                <div className="space-y-6">
                  {/* Dynamic Slides Section */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs animate-in slide-in-from-top-1 duration-150">
                    <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-indigo-700 text-[18px]">auto_stories</span>
                        <span className="text-[10px] font-black text-indigo-800 uppercase tracking-wider">Dynamic Textbook Slides ({builderSlides.length})</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddSlide}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] uppercase px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-transform active:scale-95 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-xs">add</span>
                        Add Slide
                      </button>
                    </div>

                    <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                      {builderSlides.map((slide, idx) => (
                        <div 
                          key={slide.id} 
                          className="bg-slate-50 border border-slate-150 rounded-xl p-4.5 space-y-3 relative group transition-colors hover:border-slate-300"
                        >
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-[10.5px] font-black text-indigo-900 uppercase tracking-wider bg-indigo-100/75 px-2 py-0.5 rounded">
                              📖 Slide #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleMoveSlide(idx, 'up')}
                                disabled={idx === 0}
                                className="p-1 rounded bg-white text-slate-500 hover:bg-slate-250 disabled:opacity-30 disabled:pointer-events-none border border-slate-200 cursor-pointer"
                                title="Move Slide Up"
                              >
                                <span className="material-symbols-outlined text-sm block">expand_less</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveSlide(idx, 'down')}
                                disabled={idx === builderSlides.length - 1}
                                className="p-1 rounded bg-white text-slate-500 hover:bg-slate-250 disabled:opacity-30 disabled:pointer-events-none border border-slate-200 cursor-pointer"
                                title="Move Slide Down"
                              >
                                <span className="material-symbols-outlined text-sm block">expand_more</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSlide(slide.id)}
                                disabled={builderSlides.length <= 1}
                                className="p-1 rounded bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 disabled:opacity-30 disabled:pointer-events-none border border-slate-200 cursor-pointer ml-1"
                                title="Delete Slide"
                              >
                                <span className="material-symbols-outlined text-sm block">delete</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Slide Title / Reading Heading</label>
                              <input
                                type="text"
                                value={slide.title}
                                onChange={(e) => {
                                  const updated = [...builderSlides];
                                  updated[idx].title = e.target.value;
                                  setBuilderSlides(updated);
                                }}
                                placeholder="e.g. Chapter Foundations"
                                className="w-full bg-white border border-slate-200 focus:border-slate-505 rounded-xl p-2.5 text-xs outline-none font-semibold shadow-xs"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Illustration / Unsplash Image URL</label>
                              <input
                                type="url"
                                value={slide.imageUrl}
                                onChange={(e) => {
                                  const updated = [...builderSlides];
                                  updated[idx].imageUrl = e.target.value;
                                  setBuilderSlides(updated);
                                }}
                                placeholder="https://images.unsplash.com/... (optional)"
                                className="w-full bg-white border border-slate-200 focus:border-slate-505 rounded-xl p-2.5 text-xs outline-none font-mono text-slate-700 shadow-xs"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Body Text Content / Chapter Lessons</label>
                            <textarea
                              value={slide.content}
                              onChange={(e) => {
                                const updated = [...builderSlides];
                                updated[idx].content = e.target.value;
                                setBuilderSlides(updated);
                              }}
                              placeholder="Write or paste paragraph structures for the student to study..."
                              rows={3}
                              className="w-full bg-white border border-slate-200 focus:border-slate-505 rounded-xl p-2.5 text-xs outline-none font-semibold leading-relaxed shadow-xs"
                              required
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Quizzes Section */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs animate-in slide-in-from-top-1 duration-150">
                    <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-emerald-800 text-[18px]">verified</span>
                        <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">Dynamic Interactive Quizzes ({builderQuizzes.length})</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddQuiz}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[9px] uppercase px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-transform active:scale-95 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-xs">add</span>
                        Add Question
                      </button>
                    </div>

                    <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                      {builderQuizzes.map((q, idx) => (
                        <div 
                          key={q.id} 
                          className="bg-slate-50 border border-slate-150 rounded-xl p-4.5 space-y-3 relative group transition-colors hover:border-slate-300"
                        >
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-[10.5px] font-black text-emerald-800 uppercase tracking-wider bg-emerald-100/70 px-2 py-0.5 rounded">
                              ✓ Check #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleMoveQuiz(idx, 'up')}
                                disabled={idx === 0}
                                className="p-1 rounded bg-white text-slate-500 hover:bg-slate-250 disabled:opacity-30 disabled:pointer-events-none border border-slate-200 cursor-pointer"
                                title="Move Question Up"
                              >
                                <span className="material-symbols-outlined text-sm block">expand_less</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveQuiz(idx, 'down')}
                                disabled={idx === builderQuizzes.length - 1}
                                className="p-1 rounded bg-white text-slate-500 hover:bg-slate-250 disabled:opacity-30 disabled:pointer-events-none border border-slate-200 cursor-pointer"
                                title="Move Question Down"
                              >
                                <span className="material-symbols-outlined text-sm block">expand_more</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveQuiz(q.id)}
                                disabled={builderQuizzes.length <= 1}
                                className="p-1 rounded bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 disabled:opacity-30 disabled:pointer-events-none border border-slate-200 cursor-pointer ml-1"
                                title="Delete Question"
                              >
                                <span className="material-symbols-outlined text-sm block">delete</span>
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Assessment Question Text</label>
                            <input
                              type="text"
                              value={q.question}
                              onChange={(e) => {
                                const updated = [...builderQuizzes];
                                updated[idx].question = e.target.value;
                                setBuilderQuizzes(updated);
                              }}
                              placeholder="e.g. Which of these options can expand root growth in agricultural fields?"
                              className="w-full bg-white border border-slate-200 focus:border-slate-505 rounded-xl p-2.5 text-xs outline-none font-semibold shadow-xs"
                              required
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1 border-b border-dashed border-slate-200">
                            <div>
                              <label className="text-[10px] font-extrabold uppercase text-[#526a79] block mb-0.5">Option A (Min Required)</label>
                              <input
                                type="text"
                                value={q.options.A}
                                onChange={(e) => {
                                  const updated = [...builderQuizzes];
                                  updated[idx].options.A = e.target.value;
                                  setBuilderQuizzes(updated);
                                }}
                                placeholder="A) Loam compost soil"
                                className="w-full bg-white border border-slate-205 rounded-xl p-2.5 text-xs outline-none font-semibold"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-extrabold uppercase text-[#526a79] block mb-0.5">Option B (Min Required)</label>
                              <input
                                type="text"
                                value={q.options.B}
                                onChange={(e) => {
                                  const updated = [...builderQuizzes];
                                  updated[idx].options.B = e.target.value;
                                  setBuilderQuizzes(updated);
                                }}
                                placeholder="B) Silt clay blends"
                                className="w-full bg-white border border-slate-205 rounded-xl p-2.5 text-xs outline-none font-semibold"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-extrabold uppercase text-slate-450 block mb-0.5">Option C (Optional)</label>
                              <input
                                type="text"
                                value={q.options.C}
                                onChange={(e) => {
                                  const updated = [...builderQuizzes];
                                  updated[idx].options.C = e.target.value;
                                  setBuilderQuizzes(updated);
                                }}
                                placeholder="C) Sandy desert structures"
                                className="w-full bg-white border border-slate-205 rounded-xl p-2.5 text-xs outline-none font-semibold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-extrabold uppercase text-slate-450 block mb-0.5">Option D (Optional)</label>
                              <input
                                type="text"
                                value={q.options.D}
                                onChange={(e) => {
                                  const updated = [...builderQuizzes];
                                  updated[idx].options.D = e.target.value;
                                  setBuilderQuizzes(updated);
                                }}
                                placeholder="D) Dry gravel rocks"
                                className="w-full bg-white border border-slate-205 rounded-xl p-2.5 text-xs outline-none font-semibold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                            <div>
                              <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Designate Correct Answer Choice</label>
                              <select
                                value={q.correctAnswer}
                                onChange={(e) => {
                                  const updated = [...builderQuizzes];
                                  updated[idx].correctAnswer = e.target.value as 'A' | 'B' | 'C' | 'D';
                                  setBuilderQuizzes(updated);
                                }}
                                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs outline-none font-bold"
                              >
                                <option value="A">Option A is Correct</option>
                                <option value="B">Option B is Correct</option>
                                <option value="C" disabled={!q.options.C.trim()}>Option C is Correct {!q.options.C.trim() && "(Define Option C first)"}</option>
                                <option value="D" disabled={!q.options.D.trim()}>Option D is Correct {!q.options.D.trim() && "(Define Option D first)"}</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Feedback / Correct explanation</label>
                              <input
                                type="text"
                                value={q.explanation}
                                onChange={(e) => {
                                  const updated = [...builderQuizzes];
                                  updated[idx].explanation = e.target.value;
                                  setBuilderQuizzes(updated);
                                }}
                                placeholder="e.g. Yes! Loam offers wonderful oxygen retention."
                                className="w-full bg-white border border-slate-200 focus:border-slate-505 rounded-xl p-2.5 text-xs outline-none font-semibold shadow-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

              <button
                type="submit"
                className="w-full cursor-pointer py-3.5 bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-xs rounded-xl shadow-md tracking-wider uppercase flex items-center justify-center gap-2 hover:from-indigo-700 hover:to-purple-700 active:scale-[0.99] transition-all"
              >
                <span className="material-symbols-outlined text-sm">published_with_changes</span>
                {creationMethod === 'interactive' ? 'Publish Rich Textbook Slides' : 'Register & Bind Supabase Lesson'}
              </button>
            </form>
          </div>

          {/* Active Admin Linked buckets listing */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-extrabold text-xs text-slate-500 uppercase tracking-wider block">Superintendent Published Links</h4>

            {currentAdminLessons.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-slate-150 rounded-2xl text-center text-slate-400">
                <span className="material-symbols-outlined text-3xl mb-1.5 block">cloud_off</span>
                <p className="text-xs font-semibold">No custom Supabase lessons uploaded yet.</p>
                <p className="text-[10px] text-slate-450 mt-1">Use the left form to bind storage files seamlessly.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[390px] overflow-y-auto pr-1">
                {currentAdminLessons.map((l) => (
                  <div key={l.id} className="p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-150 rounded-xl space-y-3 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-black uppercase mb-1.5 ${
                          l.assignedTo?.includes('Teachers') ? 'bg-indigo-50 text-indigo-700' : 'bg-orange-50 text-[#9c5a00]'
                        }`}>
                          Target: {l.assignedTo?.includes('Teachers') ? 'Teachers Portal' : 'All Students'}
                        </span>
                        <h5 className="font-black text-xs text-slate-800 leading-tight block truncate" title={l.title}>
                          {l.title}
                        </h5>
                      </div>

                      <button
                        onClick={() => onRemoveLesson(l.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-200 transition-colors cursor-pointer"
                        title="Delete Supabase Link"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>

                    <p className="text-[10.5px] text-slate-500 line-clamp-2 leading-relaxed">
                      {l.description}
                    </p>

                    {l.bucketUrl ? (
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-200 text-[10px] font-mono select-all text-indigo-700 font-bold truncate">
                        <span className="material-symbols-outlined text-xs shrink-0">link</span>
                        <a href={l.bucketUrl} target="_blank" rel="noreferrer" className="underline truncate shrink-1 hover:text-indigo-950">
                          {l.bucketUrl}
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-150 text-[10px] font-sans text-indigo-700 font-extrabold">
                        <span className="material-symbols-outlined text-[14px] shrink-0 text-indigo-500">auto_stories</span>
                        <span>Interactive Slide Module Package</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Educational Info box */}
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-[#8b5000]">
              <h5 className="font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 text-amber-900 mb-1">
                <span className="material-symbols-outlined text-xs">question_mark</span>
                Where does the user access?
              </h5>
              <p className="text-[10px] leading-relaxed text-amber-800">
                1. **To Students**: The customized lesson links automatically stream straight into the student's **Lessons Browser** with a specialized Supabase direct access indicator.
              </p>
              <p className="text-[10px] leading-relaxed text-amber-805 mt-1">
                2. **To Teachers**: Files list inside the teacher dashboard under the Superintendent Directives card, so trainers know exactly which resources to teach.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: User Accounts & Portal Role Manager */}
      <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block bg-emerald-50 px-2 rounded-md w-fit">Authentication Guard</span>
            <h3 className="text-xl font-black text-slate-800 tracking-tight mt-1">👥 Dynamic Role-Based Account Creator</h3>
            <p className="text-xs text-slate-500 mt-1">
              Add new live identities representing students, instructors, or admins. Accounts are immediately validated across the portal gateways.
            </p>
          </div>
          <span className="text-xs font-black text-slate-600 bg-slate-100/80 px-3 py-1.5 rounded-xl border border-slate-200">
            {accounts.length} Active Node Gateways
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Create custom Account */}
          <div className="lg:col-span-2 bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
            <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-indigo-600">person_add</span>
              Register New Profile Information
            </h4>
            
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div>
                <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Full Name</label>
                <input
                  type="text"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  placeholder="e.g. Principal Beatrice"
                  className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Portal Sign-in Email</label>
                <input
                  type="email"
                  value={newAccEmail}
                  onChange={(e) => setNewAccEmail(e.target.value)}
                  placeholder="e.g. beatrice@als.edu"
                  className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm font-mono text-indigo-950"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Gateway Token / Password</label>
                  <input
                    type="password"
                    value={newAccPassword}
                    onChange={(e) => setNewAccPassword(e.target.value)}
                    placeholder="password"
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm font-mono text-indigo-950"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Designated Role</label>
                  <select
                    value={newAccRole}
                    onChange={(e) => setNewAccRole(e.target.value as PortalType)}
                    className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-bold transition-all shadow-sm"
                  >
                    <option value="student">🎓 Student / Learner</option>
                    <option value="teacher">🧑‍🏫 Instructor / Teacher</option>
                    <option value="admin">🏢 Administrator Superintendent</option>
                  </select>
                </div>
              </div>

              {/* Section, Grade Level & Subjects — shown for student & teacher */}
              {(newAccRole === 'student' || newAccRole === 'teacher') && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Section</label>
                      <input
                        type="text"
                        value={newAccSection}
                        onChange={(e) => setNewAccSection(e.target.value)}
                        placeholder="e.g. Sampaguita, Section A"
                        className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Grade Level</label>
                      <select
                        value={newAccGrade}
                        onChange={(e) => setNewAccGrade(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-bold transition-all shadow-sm"
                      >
                        <option value="">— Select Grade —</option>
                        <option value="1">Grade 1</option>
                        <option value="2">Grade 2</option>
                        <option value="3">Grade 3</option>
                        <option value="4">Grade 4</option>
                        <option value="5">Grade 5</option>
                        <option value="6">Grade 6</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-black text-slate-500 uppercase block mb-2">Subject Areas</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ALS_SUBJECTS.map((subj) => (
                        <button
                          key={subj.value}
                          type="button"
                          onClick={() => toggleSubject(subj.value)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer text-left ${
                            newAccSubjects.includes(subj.value)
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center shrink-0 ${
                            newAccSubjects.includes(subj.value) ? 'bg-white border-white' : 'border-slate-300'
                          }`}>
                            {newAccSubjects.includes(subj.value) && (
                              <span className="text-indigo-600 text-[9px] font-black leading-none">✓</span>
                            )}
                          </span>
                          {subj.label}
                        </button>
                      ))}
                    </div>
                    {newAccSubjects.length === 0 && (
                      <p className="text-[10px] text-slate-400 mt-1.5">Select one or more subject areas for this account.</p>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="text-[11px] font-black text-slate-500 uppercase block mb-1">Official Description / Organization</label>
                <input
                  type="text"
                  value={newAccDesc}
                  onChange={(e) => setNewAccDesc(e.target.value)}
                  placeholder="Leave empty for regional defaults..."
                  className="w-full bg-white border border-slate-200 focus:border-[#526069] rounded-xl p-3 text-xs outline-none font-semibold transition-all shadow-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 font-black text-white py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">how_to_reg</span>
                Finalize Registration
              </button>
            </form>
          </div>

          {/* Active Accounts Browser list */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-extrabold text-xs text-slate-500 uppercase tracking-wider block">Live Gateway Accounts Index</h4>
            
            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {accounts.map((acc) => {
                const isSystemDefault = acc.email === 'alex@als.edu' || acc.email === 'marcus@als.edu' || acc.email === 'superintendent@als.edu';
                return (
                  <div key={acc.email} className="p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-150 rounded-xl flex items-center justify-between gap-4 transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-xl shadow-xs border border-slate-200 shrink-0 select-none">
                        {acc.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h5 className="font-black text-xs text-slate-800 leading-tight truncate">
                            {acc.name}
                          </h5>
                          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-black uppercase tracking-wider ${
                            acc.role === 'admin' ? 'bg-emerald-50 text-emerald-700' :
                            acc.role === 'teacher' ? 'bg-indigo-50 text-indigo-700' :
                            'bg-amber-50 text-amber-700'
                          }`}>
                            {acc.role === 'teacher' ? 'Instructor' : acc.role}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-450 block leading-normal mt-0.5 font-semibold truncate select-all">
                          {acc.email}
                        </span>
                        <span className="text-[10px] text-slate-400 block break-words mt-0.5">
                          {acc.desc}
                        </span>
                        {/* Grade, Section & Subject badges */}
                        {(acc.gradeLevel || acc.section || (acc.subjects && acc.subjects.length > 0)) && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {acc.gradeLevel && (
                              <span className="bg-sky-50 text-sky-700 border border-sky-100 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md">
                                Grade {acc.gradeLevel}
                              </span>
                            )}
                            {acc.section && (
                              <span className="bg-violet-50 text-violet-700 border border-violet-100 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md">
                                {acc.section}
                              </span>
                            )}
                            {acc.subjects?.map(s => (
                              <span key={s} className="bg-amber-50 text-amber-700 border border-amber-100 text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {!isSystemDefault ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to remove the gateway access for ${acc.name}?`)) {
                            onRemoveAccount(acc.email);
                          }
                        }}
                        className="text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 p-2 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Revoke Credentials"
                      >
                        <span className="material-symbols-outlined text-[18px]">person_remove</span>
                      </button>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-400 bg-slate-200/50 px-2 py-1 rounded select-none shrink-0 cursor-not-allowed">
                        Core System Profile
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Hint panel */}
            <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 text-[#0c5a80]">
              <div className="flex items-center gap-2 text-sky-950 font-black text-[10px] uppercase tracking-wider">
                <span className="material-symbols-outlined text-[14px]">info</span>
                <span>Active Synchronization Notice</span>
              </div>
              <p className="text-[10px] leading-relaxed text-sky-800 mt-1">
                Any registered accounts created here will run entirely in live sandboxed sessions. Users can sign out and log directly in with the newly created credential strings (or click their dynamic cards inside the gateway's Quick list).
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
