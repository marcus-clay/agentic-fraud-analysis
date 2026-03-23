import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Smartphone, 
  Globe, 
  Clock, 
  CreditCard, 
  ChevronRight, 
  Check, 
  Zap,
  Lock,
  Phone,
  Eye,
  Command,
  X,
  Menu,
  ArrowUpRight,
  ArrowLeft,
  Filter,
  Search,
  MoreHorizontal
} from 'lucide-react';

// --- MOCK DATA ---
const MOCK_CASES = [
  { id: '4521', risk: 78, amount: 8900, user: 'Alex Lemaire', type: 'Transfer', status: 'open', time: '12m ago', factors: ['Velocity', 'Geo'] },
  { id: '4520', risk: 92, amount: 12450, user: 'Sarah Connor', type: 'Withdrawal', status: 'open', time: '15m ago', factors: ['Device', 'IP'] },
  { id: '4519', risk: 45, amount: 450, user: 'Jean Dujardin', type: 'Payment', status: 'resolved', time: '1h ago', factors: ['Velocity'] },
  { id: '4518', risk: 88, amount: 24000, user: 'Ellen Ripley', type: 'Transfer', status: 'escalated', time: '2h ago', factors: ['Geo', 'Amount'] },
  { id: '4517', risk: 12, amount: 120, user: 'Marty McFly', type: 'Payment', status: 'resolved', time: '3h ago', factors: [] },
  { id: '4516', risk: 65, amount: 3200, user: 'James Bond', type: 'Transfer', status: 'open', time: '4h ago', factors: ['Device'] },
];

// --- Utility Components ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-zinc-900/40 border border-zinc-800/60 md:rounded-lg backdrop-blur-md overflow-hidden flex flex-col transition-all duration-300 ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ title, action }) => (
  <div className="px-4 py-3 md:px-5 md:py-4 border-b border-zinc-800/60 flex justify-between items-center bg-zinc-900/20">
    <h3 className="text-[10px] md:text-xs font-medium uppercase tracking-widest text-zinc-500 font-mono">{title}</h3>
    {action && <div>{action}</div>}
  </div>
);

const Badge = ({ children, color = "zinc", className = "" }) => {
  const colors = {
    zinc: "bg-zinc-800 text-zinc-300 border-zinc-700",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  };
  
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-medium border uppercase tracking-wide ${colors[color] || colors.zinc} ${className}`}>
      {children}
    </span>
  );
};

const Button = ({ children, variant = "secondary", icon: Icon, onClick, shortcut, className = "", ...props }) => {
  const baseStyle = "h-9 md:h-8 px-3 rounded text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 touch-manipulation";
  const variants = {
    primary: "bg-zinc-100 text-zinc-950 hover:bg-white shadow-[0_0_15px_rgba(255,255,255,0.1)] border border-transparent",
    secondary: "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-100 hover:border-zinc-600",
    danger: "bg-red-950/30 text-red-400 border border-red-900/50 hover:bg-red-900/50",
    ghost: "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
  };

  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {Icon && <Icon size={14} />}
      {children}
      {shortcut && (
        <span className="hidden md:inline-flex items-center gap-0.5 text-[10px] text-zinc-500 ml-1 font-mono bg-zinc-800 px-1 rounded border border-zinc-700/50">
          {shortcut}
        </span>
      )}
    </button>
  );
};

const ProgressBar = ({ value, max = 100 }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="h-1.5 w-full bg-zinc-800/50 rounded-full overflow-hidden">
      <div 
        className={`h-full transition-all duration-1000 ease-out ${percentage > 70 ? 'bg-gradient-to-r from-amber-600 to-red-500' : 'bg-zinc-500'}`} 
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

// --- Sub-sections ---

const RiskFactorRow = ({ label, value, icon: Icon, intensity }) => (
  <div className="flex items-center justify-between py-2.5 group cursor-default hover:bg-zinc-800/30 px-2 -mx-2 rounded transition-colors">
    <div className="flex items-center gap-3 text-zinc-400 group-hover:text-zinc-300 transition-colors">
      <div className={`p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-500 group-hover:text-zinc-400 transition-colors`}>
        <Icon size={14} />
      </div>
      <span className="text-xs md:text-sm font-medium">{label}</span>
    </div>
    <div className="flex items-center gap-3">
      <div className="hidden md:block h-1 w-12 bg-zinc-800 rounded-full overflow-hidden">
         <div className={`h-full ${intensity > 20 ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${(parseInt(value) / 30) * 100}%` }}></div>
      </div>
      <span className={`font-mono text-xs md:text-sm ${intensity > 20 ? 'text-red-400' : 'text-amber-400'}`}>+{value}</span>
    </div>
  </div>
);

const Timeline = ({ items }) => {
  return (
    <div className="w-full">
      {/* Desktop Horizontal View */}
      <div className="hidden md:flex items-center justify-between w-full px-4 relative">
        <div className="absolute top-2 left-4 right-4 h-[1px] bg-zinc-800 z-0" />
        {items.map((item, idx) => (
          <div key={idx} className="flex flex-col items-center relative z-10 group cursor-pointer">
            <div className={`w-4 h-4 rounded-full border-2 bg-black transition-all duration-300
              ${item.status === 'alert' ? 'border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 
                item.status === 'warning' ? 'border-amber-500' : 
                'border-zinc-700 group-hover:border-zinc-500'}`} 
            />
            <div className="mt-4 text-center opacity-80 group-hover:opacity-100 transition-opacity">
              <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${item.status === 'alert' ? 'text-red-400' : 'text-zinc-400'}`}>
                {item.label}
              </div>
              <div className="text-[10px] text-zinc-600 font-mono bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 inline-block">
                {item.subLabel}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Vertical View */}
      <div className="flex md:hidden flex-col space-y-0 relative pl-2">
        <div className="absolute top-2 bottom-2 left-[15px] w-[1px] bg-zinc-800 z-0" />
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-4 py-2 relative z-10">
            <div className={`mt-1 w-3 h-3 rounded-full border-2 bg-black shrink-0
              ${item.status === 'alert' ? 'border-red-500 bg-red-900/20' : 
                item.status === 'warning' ? 'border-amber-500' : 
                'border-zinc-700'}`} 
            />
            <div className="flex-1 border-b border-zinc-800/50 pb-2">
              <div className="flex justify-between items-center">
                <span className={`text-xs font-medium uppercase tracking-wide ${item.status === 'alert' ? 'text-red-400' : 'text-zinc-300'}`}>
                  {item.label}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">{item.timestamp}</span>
              </div>
              <div className="text-xs text-zinc-500 font-mono mt-1">{item.subLabel}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Toast = ({ message, type, visible }) => (
  <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] transition-all duration-500 transform ${visible ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'}`}>
    <div className="bg-zinc-900 text-zinc-100 px-4 py-2 rounded-full border border-zinc-800 shadow-2xl flex items-center gap-2 text-sm font-medium">
      {type === 'success' ? <Check size={14} className="text-emerald-500" /> : <AlertTriangle size={14} className="text-amber-500" />}
      {message}
    </div>
  </div>
);

// --- VIEW COMPONENTS ---

const DashboardView = ({ onSelectCase }) => {
  return (
    <div className="max-w-7xl mx-auto px-2 md:px-6 py-4 md:py-8">
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-xl md:text-2xl font-semibold text-white tracking-tight">Inbox</h1>
           <p className="text-zinc-500 text-sm">You have <span className="text-zinc-300 font-medium">3 high risk</span> cases requiring attention.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={14} />
            <input type="text" placeholder="Search cases..." className="w-full h-9 bg-zinc-900/50 border border-zinc-800 rounded pl-9 pr-3 text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 placeholder:text-zinc-600" />
          </div>
          <Button variant="secondary" icon={Filter} className="h-9 w-9 px-0 md:w-auto md:px-3">
             <span className="hidden md:inline">Filter</span>
          </Button>
        </div>
      </header>

      <div className="bg-zinc-900/20 border border-zinc-800 rounded-lg overflow-hidden">
        {/* Table Header (Desktop) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 bg-zinc-900/50 border-b border-zinc-800 text-[10px] uppercase font-medium text-zinc-500 tracking-wider">
           <div className="col-span-1">Risk</div>
           <div className="col-span-2">Case ID</div>
           <div className="col-span-3">User</div>
           <div className="col-span-2">Type</div>
           <div className="col-span-2 text-right">Amount</div>
           <div className="col-span-2 text-right">Time</div>
        </div>

        {/* List Items */}
        <div className="divide-y divide-zinc-800/50">
          {MOCK_CASES.map((c) => (
             <div 
               key={c.id} 
               onClick={() => onSelectCase(c)}
               className="group grid grid-cols-12 gap-2 md:gap-4 px-4 py-3 md:py-2.5 items-center hover:bg-zinc-800/30 cursor-pointer transition-colors"
             >
                {/* Mobile: Top Row with ID and Time */}
                <div className="col-span-12 md:hidden flex justify-between items-center mb-1">
                   <span className="text-xs font-mono text-zinc-400">#{c.id}</span>
                   <span className="text-xs text-zinc-600">{c.time}</span>
                </div>

                {/* Risk Score */}
                <div className="col-span-2 md:col-span-1 flex items-center gap-2">
                   <div className={`h-1.5 w-1.5 rounded-full ${c.risk > 70 ? 'bg-red-500' : c.risk > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                   <span className={`font-mono text-xs ${c.risk > 70 ? 'text-red-400' : 'text-zinc-400'}`}>{c.risk}</span>
                </div>

                {/* Case ID (Desktop) */}
                <div className="hidden md:block col-span-2 text-sm font-mono text-zinc-400 group-hover:text-zinc-300">#{c.id}</div>

                {/* User */}
                <div className="col-span-6 md:col-span-3">
                   <div className="text-sm font-medium text-zinc-200">{c.user}</div>
                   {/* Mobile Factors */}
                   <div className="md:hidden flex gap-1 mt-1">
                     {c.factors.slice(0,2).map(f => <span key={f} className="text-[10px] px-1 bg-zinc-800 rounded text-zinc-500">{f}</span>)}
                   </div>
                </div>

                {/* Type */}
                <div className="hidden md:block col-span-2">
                   <Badge color={c.type === 'Transfer' ? 'amber' : 'zinc'}>{c.type}</Badge>
                </div>

                {/* Amount */}
                <div className="col-span-4 md:col-span-2 text-right text-sm font-mono text-zinc-300">
                  ${c.amount.toLocaleString()}
                </div>

                {/* Time (Desktop) */}
                <div className="hidden md:block col-span-2 text-right text-xs text-zinc-500">{c.time}</div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CaseDetailView = ({ caseId, caseStatus, onAction }) => {
  const timelineData = [
    { label: "Login IP", subLabel: "192.168.x.x", status: "neutral", timestamp: "10:42:01" },
    { label: "Amount", subLabel: "$8,900", status: "neutral", timestamp: "10:42:05" },
    { label: "Device", subLabel: "iPhone 15", status: "warning", timestamp: "10:42:12" },
    { label: "Geo", subLabel: "Lagos, NG", status: "alert", timestamp: "10:42:13" },
    { label: "Velocity", subLabel: "< 200ms", status: "alert", timestamp: "10:42:13" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-2 md:px-6 py-4 md:py-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Header Section */}
        <header className="mb-6 md:mb-8 px-2 md:px-0">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge color="amber" className="animate-pulse">Suspicious Transfer</Badge>
                <span className="text-[10px] text-zinc-500 font-mono">CREATED 12 MIN AGO</span>
              </div>
              <h1 className="text-xl md:text-2xl font-semibold text-white tracking-tight leading-tight">
                Anomalous high-value transfer detected
              </h1>
            </div>
          </div>
        </header>

        {/* --- Content Grid --- */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 pb-20 md:pb-0">
          
          {/* LEFT COLUMN: Data & Risk */}
          <div className="col-span-1 md:col-span-12 lg:col-span-4 space-y-4 md:space-y-6">
            
            {/* Risk Score */}
            <Card className="h-auto">
              <CardHeader title="Risk Assessment" />
              <div className="p-4 md:p-6">
                <div className="flex items-end justify-between mb-2">
                  <span className="text-3xl md:text-4xl font-mono font-bold text-white tracking-tighter">
                    78<span className="text-base md:text-lg text-zinc-600 font-sans font-normal ml-1">/100</span>
                  </span>
                  <span className="text-amber-500 text-[10px] md:text-xs font-medium uppercase tracking-wide mb-1.5 flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded">
                    <AlertTriangle size={12} /> High Risk
                  </span>
                </div>
                
                <div className="mb-6 md:mb-8">
                   <ProgressBar value={78} />
                </div>

                <div className="space-y-0.5">
                  <h4 className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-3">Contributing Factors</h4>
                  <RiskFactorRow label="Velocity Anomaly" value="24" intensity={24} icon={Zap} />
                  <RiskFactorRow label="Unrecognized Device" value="18" intensity={18} icon={Smartphone} />
                  <RiskFactorRow label="Geo Mismatch" value="15" intensity={15} icon={Globe} />
                  <RiskFactorRow label="Amount Deviation" value="12" intensity={12} icon={Activity} />
                </div>
              </div>
            </Card>

            {/* Customer Profile */}
            <Card>
              <CardHeader title="Customer Profile" action={<ArrowUpRight size={14} className="text-zinc-600" />} />
              <div className="p-4 md:p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 font-medium text-base md:text-lg shrink-0">
                    AL
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-white font-medium truncate">Alex Lemaire</div>
                    <div className="text-xs md:text-sm text-zinc-500 truncate">alex.lemaire@example.com</div>
                    <div className="text-[10px] text-emerald-500 mt-1 flex items-center gap-1 font-mono uppercase">
                      <Check size={10} /> KYC Verified
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-zinc-950/30 rounded border border-zinc-800/50">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Tenure</div>
                    <div className="text-zinc-200 font-mono text-xs md:text-sm">3 Years</div>
                  </div>
                  <div className="p-3 bg-zinc-950/30 rounded border border-zinc-800/50">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Avg Monthly</div>
                    <div className="text-zinc-200 font-mono text-xs md:text-sm">$2.4k</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* RIGHT COLUMN: Context & Analysis */}
          <div className="col-span-1 md:col-span-12 lg:col-span-8 space-y-4 md:space-y-6">
            
            {/* Responsive Timeline */}
            <Card>
               <CardHeader title="Transaction Flow" />
               <div className="p-4 md:p-8">
                 <Timeline items={timelineData} />
               </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              
              {/* AI Analysis */}
              <Card className="md:col-span-2 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20 pointer-events-none">
                    <Zap size={100} className="text-purple-500" />
                </div>
                <CardHeader title="AI Insight" action={<Badge color="purple">Beta</Badge>} />
                <div className="p-4 md:p-6 relative z-10">
                  <div className="flex gap-4">
                    <div className="hidden md:block mt-1 min-w-[24px]">
                      <div className="h-6 w-6 rounded bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                        <Zap size={14} />
                      </div>
                    </div>
                    <div>
                      <p className="text-zinc-300 leading-relaxed text-sm">
                        This pattern matches <span className="text-zinc-100 font-medium border-b border-zinc-700 pb-0.5">3 previous fraud cases</span>. 
                        While credentials are valid, the velocity (<span className="font-mono text-xs text-red-400">142ms</span>) implies script automation.
                      </p>
                      
                      <div className="mt-6 flex flex-wrap gap-2 md:gap-3">
                        <Button variant="secondary" onClick={() => onAction('block')} className="flex-1 md:flex-none text-xs" icon={Lock}>
                          Block Card
                        </Button>
                        <Button variant="secondary" className="flex-1 md:flex-none text-xs" icon={Phone}>
                          Call
                        </Button>
                        <Button variant="secondary" className="flex-1 md:flex-none text-xs" icon={Eye}>
                          Monitor
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

            </div>
          </div>
        </div>
    </div>
  );
};


// --- MAIN APP COMPONENT ---

export default function App() {
  const [currentView, setCurrentView] = useState('detail'); // 'dashboard' or 'detail'
  const [selectedCaseId, setSelectedCaseId] = useState('4521');
  const [caseStatus, setCaseStatus] = useState('open'); 
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Keyboard Shortcuts
  const handleKeyPress = useCallback((event) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    if (currentView === 'detail') {
      if (event.key.toLowerCase() === 'e') handleAction('escalate');
      if (event.key.toLowerCase() === 'r') handleAction('resolve');
      if (event.key === 'Escape') setCurrentView('dashboard');
    }
  }, [currentView, caseStatus]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const showToast = (message, type) => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ ...toast, visible: false }), 3000);
  };

  const handleAction = (action) => {
    if (action === 'escalate') {
      setCaseStatus('escalated');
      showToast('Case escalated to Level 2', 'warning');
    } else if (action === 'resolve') {
      setCaseStatus('resolved');
      showToast('Case marked as safe', 'success');
    } else if (action === 'block') {
        setCaseStatus('resolved');
        showToast('Account frozen & User notified', 'success');
    }
  };

  const navigateToCase = (c) => {
      setSelectedCaseId(c.id);
      setCurrentView('detail');
      window.scrollTo(0,0);
  };

  const navigateToDashboard = () => {
      setCurrentView('dashboard');
      window.scrollTo(0,0);
  };

  return (
    <div className="min-h-screen bg-black text-zinc-400 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 pb-24 md:pb-10 relative">
      
      <Toast message={toast.message} type={toast.type} visible={toast.visible} />

      {/* --- Mobile Sidebar Overlay --- */}
      {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
              <div className="absolute inset-y-0 left-0 w-3/4 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col">
                  <div className="flex items-center gap-2 text-zinc-100 font-semibold mb-8">
                     <ShieldAlert size={20} className="text-amber-500" />
                     <span>RiskOS Mobile</span>
                  </div>
                  <div className="space-y-4">
                      <div onClick={() => { navigateToDashboard(); setIsMobileMenuOpen(false); }} className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded text-zinc-200">
                          <Activity size={18} /> Dashboard
                      </div>
                      <div className="flex items-center gap-3 p-3 text-zinc-500">
                          <CreditCard size={18} /> Transactions
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- Responsive Navbar --- */}
      <nav className="border-b border-zinc-800 bg-black/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            
            {/* Mobile: Back Arrow if in Detail View, else Menu */}
            <div className="md:hidden text-zinc-400 p-1 -ml-2" onClick={() => {
                if (currentView === 'detail') navigateToDashboard();
                else setIsMobileMenuOpen(true);
            }}>
                {currentView === 'detail' ? <ArrowLeft size={20} /> : <Menu size={20} />}
            </div>

            <div className="flex items-center gap-2 text-zinc-100 font-semibold tracking-tight cursor-pointer" onClick={navigateToDashboard}>
              <ShieldAlert size={18} className="text-amber-500" />
              <span className="hidden md:inline">RiskOS</span>
            </div>
            
            {/* Desktop Breadcrumbs */}
            <div className="hidden md:flex items-center gap-2 text-sm">
                <span className="text-zinc-700 text-lg font-light">/</span>
                <span 
                    className={`transition-colors cursor-pointer ${currentView === 'dashboard' ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`}
                    onClick={navigateToDashboard}
                >
                    Inbox
                </span>
                {currentView === 'detail' && (
                    <>
                        <ChevronRight size={14} className="text-zinc-700" />
                        <span className="text-zinc-100 font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 text-xs">
                        #{selectedCaseId}
                        </span>
                        {caseStatus === 'escalated' && <Badge color="amber" className="ml-2">Escalated</Badge>}
                        {caseStatus === 'resolved' && <Badge color="green" className="ml-2">Resolved</Badge>}
                    </>
                )}
            </div>
          </div>
          
          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {currentView === 'detail' && (
                <>
                    <div className="text-[10px] text-zinc-600 mr-2 flex gap-2">
                        <span><kbd className="font-sans border border-zinc-800 px-1 rounded bg-zinc-900">E</kbd> Escalate</span>
                        <span><kbd className="font-sans border border-zinc-800 px-1 rounded bg-zinc-900">R</kbd> Resolve</span>
                    </div>
                    <div className="h-4 w-[1px] bg-zinc-800 mx-1"></div>
                    <Button variant="secondary" onClick={() => handleAction('escalate')} shortcut="E">Escalate</Button>
                    <Button variant="primary" onClick={() => handleAction('resolve')} shortcut="R">Resolve</Button>
                </>
            )}
            {currentView === 'dashboard' && (
                 <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs text-zinc-400">System Operational</span>
                 </div>
            )}
          </div>

          {/* Mobile Right: Contextual Info */}
          <div className="md:hidden flex items-center">
             {currentView === 'detail' && <span className="text-xs font-mono text-zinc-500">#{selectedCaseId}</span>}
          </div>
        </div>
      </nav>

      {/* VIEW RENDERER */}
      {currentView === 'dashboard' ? (
          <DashboardView onSelectCase={navigateToCase} />
      ) : (
          <CaseDetailView 
            caseId={selectedCaseId} 
            caseStatus={caseStatus} 
            onAction={handleAction} 
          />
      )}

      {/* --- Mobile Bottom Actions (Sticky - Only in Detail View) --- */}
      {currentView === 'detail' && (
        <div className="fixed bottom-0 left-0 w-full bg-zinc-900 border-t border-zinc-800 p-3 md:hidden z-50 flex gap-3 safe-area-bottom animate-in slide-in-from-bottom duration-300">
            <Button variant="secondary" onClick={() => handleAction('escalate')} className="flex-1 py-6">
                Escalate
            </Button>
            <Button variant="primary" onClick={() => handleAction('resolve')} className="flex-1 py-6 bg-white text-black">
                Resolve
            </Button>
        </div>
      )}

    </div>
  );
}