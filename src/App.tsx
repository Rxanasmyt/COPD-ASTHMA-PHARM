import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Download, 
  Stethoscope, 
  AlertCircle,
  ChevronRight,
  Search,
  Menu,
  X,
  FileText,
  User,
  CheckCircle2,
  XCircle,
  Printer,
  TrendingUp,
  AlertTriangle,
  Info,
  Calendar,
  Edit,
  Trash2,
  Copy,
  MessageSquare,
  Send,
  Moon,
  Sun,
  Sparkles,
  Wind
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from 'recharts';
import { useForm, useFieldArray } from 'react-hook-form';
import { format } from 'date-fns';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { 
  CLINICS, VISIT_TYPES, CONTROLLER_DRUGS, RELIEVER_DRUGS, 
  USAGE_FREQUENCIES, ADHERENCE_LEVELS, TECHNIQUE_FAIL_REASONS, DRP_TYPES,
  DRP_TECHNIQUE_DETAILS, DRP_ADHERENCE_DETAILS, INTERVENTION_TYPES
} from './constants';

// --- Types ---
type Record = {
  id: number;
  hn: string;
  clinic: string;
  visit_type: string;
  has_exacerbation: boolean;
  exacerbation_6m: number;
  drps: { type: string; note: string }[];
  controllers: { name: string; usage: string }[];
  reliever: { name: string; frequency: string };
  remaining_meds: { name: string; count: number }[];
  technique_assessment: {
    mdi_pass?: boolean;
    dpi_pass?: boolean;
    fail_reasons?: string[];
  };
  interventions: string[];
  adherence: number;
  notes: string;
  next_appointment?: string;
  created_at: string;
};

type Stats = {
  totalRecords: number;
  asthmaICS: number;
  copdGuideline: number;
  exacerbationRates: { copd: number; asthma: number; total: number };
  techniquePassRate: number;
};

// --- AI Logic ---
const ai = new GoogleGenAI({ apiKey: "AIzaSyDM2kf6435Vlefv7h8ikuOnl7OHkLCBI-c" });

const AiConsultant = ({ record, onClose }: { record: any, onClose: () => void }) => {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState('');

  const consult = async () => {
    setLoading(true);
    try {
      const prompt = `
        ในฐานะเภสัชกรเชี่ยวชาญคลินิก COPD/Asthma ช่วยวิเคราะห์ข้อมูลผู้ป่วยรายนี้ตามแนวทาง GINA/GOLD ล่าสุด:
        - คลินิก: ${record.clinic}
        - ประเภท Visit: ${record.visit_type}
        - ประวัติ Exacerbation (6ด.): ${record.exacerbation_6m} ครั้ง
        - DRPs ที่พบ: ${record.drps.map((d: any) => `${d.type} (${d.note})`).join(', ')}
        - ยาที่ใช้: Controllers: ${record.controllers.map((c: any) => c.name).join(', ')}, Reliever: ${record.reliever.name}
        - Adherence: ${record.adherence}%
        - เทคนิคการใช้ยา: MDI ${record.technique_assessment.mdi_pass ? 'ผ่าน' : 'ไม่ผ่าน'}, DPI ${record.technique_assessment.dpi_pass ? 'ผ่าน' : 'ไม่ผ่าน'}
        
        ช่วยสรุป:
        1. การประเมินระดับการควบคุมโรค
        2. ข้อเสนอแนะในการปรับยาหรือการบริบาล (GINA/GOLD Guidelines)
        3. จุดที่ต้องเน้นย้ำกับผู้ป่วย
        (ตอบเป็นภาษาไทยที่กระชับและเป็นทางการ)
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setResponse(result.text || 'ไม่สามารถดึงข้อมูลได้');
    } catch (error) {
      setResponse('เกิดข้อผิดพลาดในการติดต่อ AI');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { consult(); }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[60] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-2xl max-h-[85vh] rounded-[2.5rem] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(16,185,129,0.2)] border border-white"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-ai-gradient-bg relative overflow-hidden">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-white p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
              <Info className="text-ai-primary w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white font-display tracking-tight">Gemini AI Consultant</h2>
              <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-widest opacity-80">Clinical Decision Support System</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 bg-white/20 hover:bg-white/30 text-white rounded-2xl transition-all relative z-10 backdrop-blur-md"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-6 py-12">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-ai-primary/20 border-t-ai-primary rounded-full animate-spin" />
                <div className="absolute inset-0 bg-ai-primary/10 rounded-full animate-pulse blur-xl" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-slate-900 font-black font-display text-lg">AI กำลังวิเคราะห์ข้อมูล...</p>
                <p className="text-slate-400 text-xs font-medium">อ้างอิงตาม GINA/GOLD Guidelines ล่าสุด</p>
              </div>
            </div>
          ) : (
            <div className="markdown-body prose prose-slate max-w-none prose-headings:font-black prose-headings:font-display prose-headings:tracking-tight prose-p:text-slate-600 prose-p:leading-relaxed prose-strong:text-ai-primary">
              <Markdown>{response}</Markdown>
            </div>
          )}
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AI-Generated Content • For Clinical Reference Only</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const PatientEducation = ({ record, onClose }: { record: Record, onClose: () => void }) => {
  const educationPoints = [];
  
  if (!record.technique_assessment.mdi_pass || !record.technique_assessment.dpi_pass) {
    educationPoints.push({
      title: "เทคนิคการสูดยาที่ถูกต้อง",
      content: "เน้นย้ำการหายใจออกให้สุดก่อนสูด, การสูดให้แรงและลึก (DPI) หรือการกดยาให้สัมพันธ์กับการสูด (MDI), และการกลั้นหายใจหลังสูด 10 วินาที",
      icon: <Stethoscope className="text-blue-500" />
    });
  }

  if (record.adherence < 80) {
    educationPoints.push({
      title: "ความสม่ำเสมอในการใช้ยา",
      content: "ยา Controller ต้องใช้ทุกวันแม้ไม่มีอาการ เพื่อลดการอักเสบของหลอดลมและป้องกันการกำเริบ",
      icon: <AlertCircle className="text-amber-500" />
    });
  }

  const drpTechniques = record.drps.filter(d => d.type === "เทคนิคการใช้ยาพ่นไม่ถูกต้อง");
  drpTechniques.forEach(d => {
    educationPoints.push({
      title: `เน้นย้ำ: ${d.note}`,
      content: "โปรดปฏิบัติตามคำแนะนำของเภสัชกรอย่างเคร่งครัดในจุดนี้เพื่อประสิทธิภาพสูงสุดของยา",
      icon: <CheckCircle2 className="text-emerald-500" />
    });
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[60] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-3xl max-h-[90vh] rounded-[3rem] overflow-hidden flex flex-col shadow-2xl border border-white"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-900 no-print">
          <div className="flex items-center gap-4">
            <div className="bg-ai-primary p-3 rounded-2xl shadow-lg shadow-ai-primary/20">
              <FileText className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white font-display tracking-tight">Patient Education Guide</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Personalized Care Instructions</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => window.print()} 
              className="px-6 py-3 bg-white text-slate-900 rounded-2xl hover:bg-slate-50 transition-all flex items-center gap-2 text-xs font-black shadow-lg ai-button-glow"
            >
              <Printer size={18} /> <span>พิมพ์เอกสาร</span>
            </button>
            <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all backdrop-blur-md"><X size={20} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-10 space-y-10 print:p-0 custom-scrollbar">
          <div className="text-center space-y-3 border-b border-slate-100 pb-10">
            <div className="inline-block px-4 py-1.5 bg-ai-primary/10 text-ai-primary rounded-full text-[10px] font-black uppercase tracking-widest mb-2">Patient Copy</div>
            <h1 className="text-4xl font-black text-slate-900 font-display tracking-tight">คำแนะนำสำหรับคุณ</h1>
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">HN: {record.hn} • วันที่: {format(new Date(), 'dd MMMM yyyy')}</p>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {educationPoints.map((point, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-[2rem] border border-slate-100 bg-slate-50/50 flex gap-6 items-start hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all border-l-8 border-l-ai-primary"
              >
                <div className="p-4 bg-white rounded-2xl shadow-sm shrink-0">{point.icon}</div>
                <div className="space-y-3">
                  <h3 className="text-xl font-black text-slate-900 font-display tracking-tight">{point.title}</h3>
                  <p className="text-slate-600 leading-relaxed font-medium">{point.content}</p>
                </div>
              </motion.div>
            ))}
            {educationPoints.length === 0 && (
              <div className="text-center py-16 space-y-6">
                <div className="bg-emerald-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="text-emerald-600 w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-black text-slate-900 font-display">ยอดเยี่ยมมาก!</p>
                  <p className="text-slate-500 font-medium">คุณทำได้ดีมาก รักษามาตรฐานการใช้ยาต่อไปนะครับ</p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-12 border-t border-slate-100 text-center space-y-4">
            <div className="flex justify-center gap-8 mb-8 no-print">
              <div className="text-center">
                <div className="w-32 h-1 bg-slate-100 mb-2 mx-auto" />
                <p className="text-[10px] text-slate-400 font-bold uppercase">ลายเซ็นเภสัชกร</p>
              </div>
              <div className="text-center">
                <div className="w-32 h-1 bg-slate-100 mb-2 mx-auto" />
                <p className="text-[10px] text-slate-400 font-bold uppercase">ลายเซ็นผู้ป่วย</p>
              </div>
            </div>
            <p className="text-sm font-black text-slate-900 font-display">ฝ่ายเภสัชกรรม โรงพยาบาลกรงปินัง จ.ยะลา</p>
            <p className="text-xs text-slate-400 italic font-medium">"ดูแลด้วยใจ ห่วงใยดุจญาติมิตร • HA / CQI Clinical Care"</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Components ---

const HighRiskAlert = ({ record }: { record: Record }) => {
  const alerts = [];
  if (record.exacerbation_6m > 2) alerts.push("Exacerbation > 2 ครั้ง/6ด.");
  if (record.adherence < 80) alerts.push("Adherence < 80%");
  if (record.reliever.frequency.toLowerCase().includes('ทุกวัน') || 
      (parseInt(record.reliever.frequency) > 3 && record.reliever.frequency.includes('วัน'))) {
    alerts.push("สงสัย SABA Overuse");
  }

  if (alerts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {alerts.map((alert, i) => (
        <span key={i} className="bg-red-500 text-white text-[9px] font-black px-2 py-1 rounded-full shadow-sm shadow-red-500/20 flex items-center gap-1 uppercase tracking-tighter">
          <AlertTriangle size={10} />
          {alert}
        </span>
      ))}
    </div>
  );
};

const InventoryForecasting = ({ record }: { record: Record }) => {
  const calculateExhaustionDate = (remainingPuffs: number, usage: string) => {
    // Basic parser for usage like "1 puff BID", "2 puff BID"
    const match = usage.match(/(\d+)\s*puff\s*(OD|BID|TID|QID)/i);
    if (!match) return null;
    
    const puffsPerDose = parseInt(match[1]);
    const frequencyMap: {[key: string]: number} = { 'OD': 1, 'BID': 2, 'TID': 3, 'QID': 4 };
    const frequency = frequencyMap[match[2].toUpperCase()] || 1;
    const dailyUsage = puffsPerDose * frequency;
    
    if (dailyUsage === 0) return null;
    const daysLeft = Math.floor(remainingPuffs / dailyUsage);
    const date = new Date();
    date.setDate(date.getDate() + daysLeft);
    return { date, daysLeft };
  };

  return (
    <div className="space-y-4">
      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
        <Sparkles size={14} className="text-amber-500" />
        Inventory Forecasting
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {record.remaining_meds.map((med, i) => {
          // Find usage from controllers or relievers
          const controller = record.controllers.find(c => c.name === med.name);
          const usage = controller ? controller.usage : (record.reliever.name === med.name ? record.reliever.frequency : '');
          const forecast = calculateExhaustionDate(med.count, usage);
          
          if (!forecast) return null;

          const isCritical = record.next_appointment && forecast.date < new Date(record.next_appointment);

          return (
            <div key={i} className={cn(
              "p-4 rounded-2xl border transition-all",
              isCritical ? "bg-red-50 border-red-100 shadow-lg shadow-red-500/5" : "bg-slate-50 border-slate-100"
            )}>
              <p className="text-[11px] font-black text-slate-400 uppercase mb-1">{med.name}</p>
              <div className="flex justify-between items-end">
                <div>
                  <p className={cn("text-sm font-black", isCritical ? "text-red-600" : "text-slate-900")}>
                    {format(forecast.date, 'dd MMM yyyy')}
                  </p>
                  <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tighter">ยาจะหมดใน {forecast.daysLeft} วัน</p>
                </div>
                {isCritical && (
                  <div className="p-1.5 bg-red-500 text-white rounded-lg animate-pulse">
                    <AlertCircle size={14} />
                  </div>
                )}
              </div>
              {isCritical && (
                <p className="mt-2 text-[10px] text-red-500 font-black uppercase tracking-tighter leading-none">⚠️ ยาหมดก่อนวันนัด!</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PopulationAnalytics = ({ records }: { records: Record[] }) => {
  // Analyze common DRPs
  const drpCounts: {[key: string]: number} = {};
  records.forEach(r => {
    r.drps.forEach(d => {
      drpCounts[d.type] = (drpCounts[d.type] || 0) + 1;
    });
  });

  const drpData = Object.entries(drpCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Adherence Trend
  const adherenceTrend = records.slice(-10).map(r => ({
    date: format(new Date(r.created_at), 'dd/MM'),
    adherence: r.adherence
  }));

  const errorCounts: {[key: string]: number} = {};
  const interventionCounts: {[key: string]: number} = {};
  
  records.forEach(r => {
    // Count Technique Errors
    r.technique_assessment.fail_reasons?.forEach(reason => {
      errorCounts[reason] = (errorCounts[reason] || 0) + 1;
    });
    
    // Count Interventions
    r.interventions?.forEach(intv => {
      interventionCounts[intv] = (interventionCounts[intv] || 0) + 1;
    });
  });

  const errorData = Object.entries(errorCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const interventionData = Object.entries(interventionCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
        <div className="glass-card p-8 rounded-[3rem] space-y-6">
          <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-xl text-red-500">
              <AlertTriangle size={20} />
            </div>
            Top 5 Clinical Issues (DRPs)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={drpData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {drpData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-8 rounded-[3rem] space-y-6">
          <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
              <TrendingUp size={20} />
            </div>
            Adherence Performance Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adherenceTrend}>
                <defs>
                  <linearGradient id="colorAdh" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} fontSize={10} fontWeight="bold" />
                <YAxis axisLine={false} tickLine={false} fontSize={10} fontWeight="bold" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="adherence" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAdh)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 rounded-[3rem] space-y-6">
          <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500">
              <Wind size={20} />
            </div>
            Common Technique Errors
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={errorData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={150} axisLine={false} tickLine={false} fontSize={10} fontWeight="bold" />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#f59e0b" radius={[0, 10, 10, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-8 rounded-[3rem] space-y-6">
          <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
              <Sparkles size={20} />
            </div>
            Intervention Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={interventionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {interventionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const PatientSummary = ({ hn, records, onClose }: { hn: string, records: Record[], onClose: () => void }) => {
  const patientRecords = records.filter(r => r.hn === hn).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  
  const chartData = patientRecords.map(r => ({
    date: format(new Date(r.created_at), 'dd/MM'),
    adherence: r.adherence,
    exacerbation: r.has_exacerbation ? 100 : 0
  }));

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-5xl h-full md:h-auto md:max-h-[90vh] md:rounded-[3rem] overflow-hidden flex flex-col shadow-2xl border border-white"
      >
        <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="bg-slate-900 p-3 rounded-2xl shadow-lg">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 font-display tracking-tight">Patient Analytics: {hn}</h2>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Historical Clinical Performance</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-2xl transition-all"><X size={20} /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <InventoryForecasting record={patientRecords[patientRecords.length - 1]} />
              
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <TrendingUp size={16} className="text-ai-primary" />
                    Adherence & Exacerbation Trends
                  </h3>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-ai-primary rounded-full" />
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Adherence</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full" />
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Exacerbation</span>
                    </div>
                  </div>
                </div>
                <div className="h-64 md:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorAdh" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        unit="%" 
                        tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '1rem', 
                          border: 'none', 
                          boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                          padding: '1rem'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="adherence" 
                        stroke="#10b981" 
                        fillOpacity={1} 
                        fill="url(#colorAdh)" 
                        strokeWidth={4} 
                        animationDuration={1500}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="exacerbation" 
                        stroke="#ef4444" 
                        strokeWidth={3} 
                        dot={{ r: 6, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                        animationDuration={2000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-4 bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col justify-between h-full">
              <div className="absolute top-0 right-0 w-64 h-64 bg-ai-primary/20 rounded-full blur-[100px] -mr-32 -mt-32" />
              <div className="relative z-10">
                <h3 className="text-[11px] font-black opacity-50 uppercase tracking-[0.2em] mb-8">Current Clinical Status</h3>
                {patientRecords.length > 0 && (
                  <div className="space-y-8">
                    <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
                      <p className="text-[11px] font-bold text-ai-primary uppercase tracking-widest mb-1">Clinic Type</p>
                      <p className="text-2xl font-black font-display tracking-tight">{patientRecords[patientRecords.length-1].clinic}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Latest Adherence</p>
                      <div className="flex items-end gap-2">
                        <p className="text-6xl font-black text-ai-accent font-display tracking-tighter leading-none">{patientRecords[patientRecords.length-1].adherence}%</p>
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest mb-2",
                          patientRecords[patientRecords.length-1].adherence >= 80 ? "bg-ai-accent/20 text-ai-accent" : "bg-amber-500/20 text-amber-500"
                        )}>
                          {patientRecords[patientRecords.length-1].adherence >= 80 ? 'Good' : 'Needs Review'}
                        </div>
                      </div>
                    </div>
                    <div className="pt-8 border-t border-white/10">
                      <HighRiskAlert record={patientRecords[patientRecords.length-1]} />
                    </div>
                  </div>
                )}
              </div>
              <div className="relative z-10 mt-8">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em]">Last Visit</p>
                <p className="text-sm font-black font-display">{format(new Date(patientRecords[patientRecords.length-1].created_at), 'dd MMMM yyyy')}</p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 font-display tracking-tight">Interactive Patient Journey</h3>
              <div className="px-4 py-1.5 bg-ai-primary/10 rounded-full text-[10px] font-black text-ai-primary uppercase tracking-widest">
                {patientRecords.length} Clinical Milestones
              </div>
            </div>
            
            <div className="relative pl-8 space-y-12 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-ai-primary before:via-ai-secondary before:to-slate-200">
              {patientRecords.slice().reverse().map((r, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative group"
                >
                  {/* Timeline Dot */}
                  <div className={cn(
                    "absolute -left-[29px] top-1.5 w-5 h-5 rounded-full border-4 border-white shadow-lg z-10 transition-transform group-hover:scale-125",
                    r.adherence >= 80 ? "bg-ai-accent" : "bg-amber-500"
                  )} />
                  
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-ai-primary/5 transition-all">
                    <div className="lg:col-span-3">
                      <p className="text-sm font-black text-slate-900 font-display">{format(new Date(r.created_at), 'dd MMMM yyyy')}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{format(new Date(r.created_at), 'HH:mm')}</p>
                      <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full">
                        <div className={cn("w-2 h-2 rounded-full", r.clinic === 'COPD' ? "bg-blue-500" : "bg-purple-500")} />
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">{r.clinic} Clinic</span>
                      </div>
                    </div>
                    
                    <div className="lg:col-span-5 space-y-4">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Medication Regimen</p>
                        <div className="flex flex-wrap gap-2">
                          {r.controllers.map((c, ci) => (
                            <span key={ci} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-black border border-emerald-100">
                              {c.name}
                            </span>
                          ))}
                          <span className="px-3 py-1.5 bg-slate-50 text-slate-500 rounded-xl text-xs font-bold italic border border-slate-100">
                            {r.reliever.name}
                          </span>
                        </div>
                      </div>
                      {r.drps.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-red-400 uppercase tracking-widest">Identified DRPs</p>
                          <div className="space-y-1">
                            {r.drps.map((d, di) => (
                              <p key={di} className="text-xs font-bold text-slate-700 flex items-center gap-2">
                                <AlertTriangle size={12} className="text-red-500" />
                                {d.type}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="lg:col-span-4 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-8">
                      <div className="flex items-end justify-between mb-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Adherence</span>
                        <span className={cn("text-xl font-black font-display", r.adherence >= 80 ? "text-ai-accent" : "text-amber-500")}>{r.adherence}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className={cn("h-full rounded-full transition-all duration-1000", r.adherence >= 80 ? "bg-ai-accent" : "bg-amber-500")}
                          style={{ width: `${r.adherence}%` }}
                        />
                      </div>
                      <div className="mt-4">
                        <HighRiskAlert record={r} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }: { activeTab: string, setActiveTab: (t: string) => void, isOpen: boolean, setIsOpen: (o: boolean) => void }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new', label: 'บันทึกใหม่', icon: PlusCircle },
    { id: 'history', label: 'ประวัติการบริบาล', icon: History },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out flex flex-col border-r border-white/5 shadow-2xl shadow-black/50",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-ai-primary to-ai-secondary p-2.5 rounded-2xl shadow-lg shadow-ai-primary/20">
              <Stethoscope className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-black text-white text-[12px] leading-tight tracking-tight">Krong Pinang</h1>
              <p className="text-[10px] font-black text-ai-primary uppercase tracking-tighter">PHARMA CARE</p>
              <p className="text-[8px] opacity-40 uppercase tracking-[0.2em] font-bold">COPD/ASTHMA</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 text-slate-500 hover:text-white transition-colors lg:hidden">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden",
                activeTab === item.id 
                  ? "bg-white/10 text-white shadow-inner border border-white/10" 
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              )}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-tab"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-ai-primary"
                />
              )}
              <item.icon size={20} className={cn(
                "transition-transform duration-300",
                activeTab === item.id ? "scale-110 text-ai-primary" : "group-hover:scale-110"
              )} />
              <span className="font-semibold text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4">
          <div className="bg-white/5 rounded-[2rem] p-5 border border-white/5 backdrop-blur-sm">
            <div>
              <p className="text-[10px] opacity-40 mb-2 uppercase font-black tracking-widest">Developer</p>
              <p className="text-xs font-bold text-white leading-tight">ภก.อนัส มะยีแต</p>
              <p className="text-[11px] text-slate-500 mt-1 font-medium">ฝ่ายเภสัชกรรม</p>
              <p className="text-[11px] text-slate-500 font-medium">รพ.กรงปินัง จ.ยะลา</p>
            </div>
            <div className="pt-4 mt-4 border-t border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-ai-accent rounded-full animate-pulse" />
                <p className="text-[11px] font-bold text-ai-accent uppercase tracking-wider">AI System Active</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const Dashboard = ({ stats, records }: { stats: Stats | null, records: Record[] }) => {
  if (!stats) return <div className="p-8 text-center">Loading stats...</div>;

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayAppointments = records.filter(r => r.next_appointment === today);

  // Intervention Success Calculation
  const totalInterventions = records.reduce((acc, r) => acc + (r.interventions?.length || 0), 0);
  const successfulInterventions = records.filter(r => 
    r.interventions?.length > 0 && 
    (r.adherence >= 90 || (r.technique_assessment.mdi_pass && r.technique_assessment.dpi_pass))
  ).length;
  const successRate = totalInterventions > 0 ? (successfulInterventions / records.filter(r => r.interventions?.length > 0).length) * 100 : 0;

  const highRiskPatients = records.filter(r => 
    r.adherence < 80 && (r.exacerbation_6m > 0 || r.has_exacerbation)
  ).slice(0, 5);

  const kpis = [
    { label: 'ผู้ป่วยทั้งหมด', value: stats.totalRecords, unit: 'ราย', gradient: 'from-slate-800 to-slate-900', icon: User, accent: 'text-slate-400' },
    { label: 'Asthma ได้ ICS', value: stats.asthmaICS.toFixed(1), unit: '%', gradient: 'from-emerald-500 to-emerald-600', icon: CheckCircle2, accent: 'text-emerald-200' },
    { label: 'COPD ตาม Guideline', value: stats.copdGuideline.toFixed(1), unit: '%', gradient: 'from-ai-primary to-blue-600', icon: Stethoscope, accent: 'text-blue-200' },
    { label: 'Intervention Success', value: successRate.toFixed(1), unit: '%', gradient: 'from-violet-500 to-purple-600', icon: Sparkles, accent: 'text-purple-200' },
  ];

  const exportMonthlyReport = () => {
    const currentMonth = format(new Date(), 'MM/yyyy');
    const headers = ['วันที่', 'HN', 'คลินิก', 'DRPs', 'Adherence', 'นัดครั้งถัดไป'];
    const rows = records.map(r => [
      format(new Date(r.created_at), 'dd/MM/yyyy'),
      r.hn,
      r.clinic,
      r.drps.map(d => d.type).join('; '),
      r.adherence + '%',
      r.next_appointment || '-'
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Monthly_Report_${currentMonth.replace('/', '_')}.csv`;
    link.click();
  };

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <h2 className="text-xl font-display font-black text-slate-900 flex items-center gap-3">
          <div className="p-2 bg-ai-primary/10 rounded-xl text-ai-primary">
            <LayoutDashboard size={20} />
          </div>
          Dashboard Overview
        </h2>
        <button 
          onClick={exportMonthlyReport}
          className="bg-white border border-slate-200 px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 hover:bg-slate-50 transition-all shadow-xl shadow-slate-200/50 ai-button-glow"
        >
          <TrendingUp size={16} className="text-ai-primary" />
          <span>สร้างรายงานประจำเดือน</span>
        </button>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Main KPI Cards */}
        {kpis.map((kpi, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            key={kpi.label} 
            className={cn(
              "p-8 rounded-[2.5rem] shadow-2xl flex flex-col justify-between hover:scale-[1.02] transition-all duration-500 relative overflow-hidden group min-h-[220px]",
              "bg-gradient-to-br", kpi.gradient
            )}
          >
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
            
            <div className="flex justify-between items-start relative z-10">
              <div className="p-4 bg-white/20 backdrop-blur-md rounded-2xl text-white shadow-lg border border-white/20">
                <kpi.icon size={24} />
              </div>
              <span className="text-white/20 font-display font-black text-4xl tracking-tighter">0{i+1}</span>
            </div>
            <div className="mt-8 relative z-10">
              <p className={cn("text-[11px] font-black uppercase tracking-[0.2em] mb-2", kpi.accent)}>{kpi.label}</p>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-display font-black text-white tracking-tighter">{kpi.value}</span>
                <span className={cn("text-sm font-bold opacity-80", kpi.accent)}>{kpi.unit}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Appointments - Bento Item */}
        <div className="lg:col-span-4 glass-card p-8 rounded-[2.5rem] flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
                <Calendar size={20} />
              </div>
              ตารางนัดวันนี้
            </h3>
            <span className="bg-blue-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-lg shadow-blue-500/20">{todayAppointments.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {todayAppointments.length > 0 ? todayAppointments.map((app, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                key={i} 
                className="p-4 bg-white rounded-2xl border border-slate-100 flex justify-between items-center hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">HN: {app.hn}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{app.clinic}</p>
                  </div>
                </div>
                <div className="p-2 rounded-lg group-hover:bg-blue-500 group-hover:text-white transition-all">
                  <ChevronRight size={16} />
                </div>
              </motion.div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 py-12">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="opacity-20" size={32} />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest italic">ไม่มีนัดหมายในวันนี้</p>
              </div>
            )}
          </div>
        </div>

        {/* Exacerbation Chart - Large Bento Item */}
        <div className="lg:col-span-8 bg-slate-900 p-10 rounded-[3rem] shadow-2xl text-white overflow-hidden relative group min-h-[400px]">
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-ai-primary/10 rounded-full blur-[100px] group-hover:bg-ai-primary/20 transition-all duration-1000" />
          
          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
              <h3 className="text-2xl font-display font-black flex items-center gap-4">
                <div className="w-3 h-3 bg-ai-accent rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                Exacerbation Trends
              </h3>
              <div className="flex gap-2">
                <div className="px-3 py-1 bg-white/5 rounded-full text-[11px] font-bold border border-white/5">Real-time Data</div>
                <div className="px-3 py-1 bg-ai-accent/20 text-ai-accent rounded-full text-[11px] font-bold border border-ai-accent/20">AI Monitored</div>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'COPD', rate: stats.exacerbationRates.copd },
                  { name: 'Asthma', rate: stats.exacerbationRates.asthma },
                  { name: 'รวม', rate: stats.exacerbationRates.total },
                ]}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} stroke="rgba(255,255,255,0.4)" fontSize={12} fontWeight="bold" />
                  <YAxis axisLine={false} tickLine={false} unit="%" stroke="rgba(255,255,255,0.4)" fontSize={12} fontWeight="bold" />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', color: '#fff' }}
                  />
                  <Bar dataKey="rate" fill="url(#barGradient)" radius={[15, 15, 0, 0]} barSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Stats - Small Bento Item */}
        <div className="lg:col-span-4 bg-gradient-to-br from-ai-secondary to-purple-700 p-10 rounded-[3rem] shadow-2xl text-white flex flex-col justify-between relative overflow-hidden group min-h-[300px]">
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700" />
          
          <div className="relative z-10">
            <h3 className="text-2xl font-display font-black mb-3">Clinical AI</h3>
            <p className="text-purple-100 text-sm font-medium leading-relaxed opacity-80">ระบบวิเคราะห์คุณภาพการบริบาลทางเภสัชกรรมอัจฉริยะ</p>
          </div>
          <div className="space-y-5 relative z-10">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-widest opacity-60">HA Standard</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-ai-accent rounded-full" />
                <span className="text-sm font-black">CERTIFIED</span>
              </div>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-widest opacity-60">KPI Target</span>
              <span className="text-xl font-display font-black">92.5%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-widest opacity-60">Active Cases</span>
              <span className="text-xl font-display font-black">{stats.totalRecords}</span>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-8">
          <div className="glass-card p-8 rounded-[3rem] space-y-6 min-h-[300px]">
            <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-xl text-red-500">
                <AlertTriangle size={20} />
              </div>
              High-Risk Watchlist (กลุ่มเสี่ยงสูง)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">HN</th>
                    <th className="pb-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Clinic</th>
                    <th className="pb-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Adherence</th>
                    <th className="pb-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Exacerbation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {highRiskPatients.map((patient, i) => (
                    <tr key={i} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 text-sm font-black text-slate-900">{patient.hn}</td>
                      <td className="py-4 text-xs font-bold text-slate-500">{patient.clinic}</td>
                      <td className="py-4">
                        <span className="px-2 py-1 bg-red-100 text-red-600 rounded-lg text-[10px] font-black">
                          {patient.adherence}%
                        </span>
                      </td>
                      <td className="py-4 text-xs font-bold text-red-500">{patient.exacerbation_6m} ครั้ง/6ด.</td>
                    </tr>
                  ))}
                  {highRiskPatients.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-300 font-bold italic text-xs">
                        ไม่มีคนไข้กลุ่มเสี่ยงสูงในขณะนี้
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <PopulationAnalytics records={records} />
      </div>
    </div>
  );
};

const AiGuidelineNavigator = ({ record }: { record: any }) => {
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState('');

  const getGuidelineAdvice = async () => {
    setLoading(true);
    try {
      const prompt = `
        ในฐานะผู้เชี่ยวชาญ GINA/GOLD 2024-2025 ช่วยแนะนำการปรับยาสำหรับผู้ป่วยรายนี้:
        - คลินิก: ${record.clinic}
        - ยาปัจจุบัน: ${record.controllers.map((c: any) => c.name).join(', ')}
        - Exacerbation (6m): ${record.exacerbation_6m}
        - Adherence: ${record.adherence}%
        - DRPs: ${record.drps.map((d: any) => d.type).join(', ')}
        
        ช่วยระบุ:
        1. Step การรักษาปัจจุบัน (ตาม GINA/GOLD)
        2. ข้อเสนอแนะการปรับยา (Step-up/Step-down/Maintain) พร้อมเหตุผล
        3. สิ่งที่ต้องเฝ้าระวังเป็นพิเศษ
        (ตอบเป็นภาษาไทยที่กระชับและเป็นทางการ)
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setAdvice(result.text || '');
    } catch (error) {
      setAdvice('ไม่สามารถดึงข้อมูล Guideline ได้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-900 rounded-[2rem] text-white space-y-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-ai-primary/10 rounded-full blur-3xl" />
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-ai-primary/20 rounded-xl">
            <TrendingUp size={18} className="text-ai-primary" />
          </div>
          <h3 className="text-sm font-black font-display uppercase tracking-widest">AI Guideline Navigator</h3>
        </div>
        <button 
          onClick={getGuidelineAdvice}
          disabled={loading}
          className="px-4 py-2 bg-ai-primary text-white text-[10px] font-black rounded-xl hover:bg-ai-primary/80 transition-all disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Get Advice'}
        </button>
      </div>
      
      {advice && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="text-xs text-slate-300 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/10 relative z-10"
        >
          <Markdown>{advice}</Markdown>
        </motion.div>
      )}
    </div>
  );
};

const RecordForm = ({ onComplete, records, onConsultAi, editingRecord }: { 
  onComplete: () => void, 
  records: Record[], 
  onConsultAi: (r: any) => void,
  editingRecord?: Record | null
}) => {
  const { register, control, handleSubmit, watch, setValue, getValues, reset, formState: { errors } } = useForm({
    defaultValues: editingRecord ? {
      ...editingRecord,
      has_exacerbation: !!editingRecord.has_exacerbation
    } : {
      hn: '',
      clinic: 'COPD',
      visit_type: 'OPD',
      has_exacerbation: false,
      exacerbation_6m: 0,
      drps: [{ type: '', note: '' }],
      controllers: [{ name: '', usage: '' }],
      reliever: { name: '', frequency: '' },
      remaining_meds: [],
      interventions: [],
      technique_assessment: {
        mdi_pass: false,
        dpi_pass: false,
        fail_reasons: []
      },
      adherence: 100,
      notes: '',
      next_appointment: ''
    }
  });

  useEffect(() => {
    if (editingRecord) {
      reset({
        ...editingRecord,
        has_exacerbation: !!editingRecord.has_exacerbation
      });
    }
  }, [editingRecord, reset]);

  const { fields: controllerFields, append: appendController, remove: removeController } = useFieldArray({
    control,
    name: "controllers"
  });

  const { fields: drpFields, append: appendDrp, remove: removeDrp } = useFieldArray({
    control,
    name: "drps"
  });

  const { fields: remainingFields, append: appendRemaining, remove: removeRemaining } = useFieldArray({
    control,
    name: "remaining_meds"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previousRecord, setPreviousRecord] = useState<Record | null>(null);
  
  const hn = watch('hn') || '';
  const clinic = watch('clinic');
  const controllers = watch('controllers');
  const exacerbation6m = watch('exacerbation_6m');
  const visitType = watch('visit_type');
  const adherence = watch('adherence');

  // CDSA Logic
  const cdsaAlerts = [];
  if (clinic === 'Asthma' && exacerbation6m > 0) {
    const hasICS = controllers.some(c => c.name.includes('ICS') || ['Seretide', 'Symbicort', 'Budesonide'].some(brand => c.name.includes(brand)));
    if (!hasICS) {
      cdsaAlerts.push("ควรพิจารณาเพิ่มยาควบคุมอาการ (ICS) ตามแนวทาง GINA เนื่องจากมีประวัติกำเริบ");
    }
  }
  if (clinic === 'COPD' && exacerbation6m >= 2) {
    const hasLAMA = controllers.some(c => c.name.includes('Anoro') || c.name.includes('Spiriva') || c.name.includes('Incruse'));
    if (!hasLAMA) {
      cdsaAlerts.push("ควรพิจารณาปรับยาเป็น Group E (LAMA+LABA) ตามแนวทาง GOLD เนื่องจากมี Exacerbation >= 2 ครั้ง");
    }
  }

  // Auto-fill logic for repeat patients
  useEffect(() => {
    const searchHn = hn.trim();
    if (searchHn.length >= 1) {
      const lastRecord = records.find(r => 
        r.hn.trim() === searchHn && 
        (!editingRecord || r.id !== editingRecord.id)
      );
      setPreviousRecord(lastRecord || null);
    } else {
      setPreviousRecord(null);
    }
  }, [hn, records, editingRecord]);

  const copyPreviousData = () => {
    if (previousRecord) {
      setValue('clinic', previousRecord.clinic);
      setValue('controllers', previousRecord.controllers);
      setValue('reliever', previousRecord.reliever);
      setValue('adherence', previousRecord.adherence);
      setValue('has_exacerbation', !!previousRecord.has_exacerbation);
      setValue('exacerbation_6m', previousRecord.exacerbation_6m);
      alert('คัดลอกข้อมูลเดิมเรียบร้อยแล้ว');
    }
  };

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const url = editingRecord ? `/api/records/${editingRecord.id}` : '/api/records';
      const method = editingRecord ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        alert(editingRecord ? 'แก้ไขข้อมูลสำเร็จ' : 'บันทึกข้อมูลสำเร็จ');
        onComplete();
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-5xl mx-auto space-y-8 pb-32 animate-in slide-in-from-bottom-4 duration-700 px-4 md:px-0">
      {/* Quick Info Bar */}
      <div className="sticky top-4 z-40 glass-header p-5 rounded-[2.5rem] mb-8 flex justify-between items-center shadow-2xl shadow-slate-200/50 border border-white">
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient HN</span>
            <span className="text-lg md:text-2xl font-display font-black text-slate-900 tracking-tight">{hn || '---'}</span>
          </div>
          <div className="h-10 w-px bg-slate-200/50" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinic</span>
            <span className={cn(
              "text-xs md:text-sm font-black px-3 py-1 rounded-full mt-1 shadow-sm",
              clinic === 'COPD' ? "bg-blue-500 text-white shadow-blue-500/20" : "bg-purple-500 text-white shadow-purple-500/20"
            )}>{clinic}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => onConsultAi(getValues())}
            className="bg-slate-900 text-white font-black px-5 py-3 rounded-2xl shadow-xl hover:bg-slate-800 transition-all flex items-center gap-2 text-xs md:text-sm ai-button-glow"
          >
            <div className="w-2 h-2 bg-ai-primary rounded-full animate-pulse" />
            AI ปรึกษา
          </button>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="bg-ai-accent text-white font-black px-6 md:px-10 py-3 rounded-2xl shadow-xl shadow-ai-accent/20 hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-2 text-xs md:text-sm active:scale-95"
          >
            {isSubmitting ? '...' : <><CheckCircle2 size={18} /> บันทึกข้อมูล</>}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Basic Info & DRPs */}
        <div className="lg:col-span-5 space-y-8">
          <section className="bg-white p-8 rounded-[3rem] shadow-xl shadow-slate-200/50 border border-white relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            
            <div className="flex items-center gap-4 border-b border-slate-50 pb-6 mb-6">
              <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                <User size={20} />
              </div>
              <h2 className="font-display font-black text-slate-900 text-lg">ข้อมูลพื้นฐาน</h2>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Search size={12} className="text-ai-primary" />
                  Smart Patient Lookup (HN) <span className="text-red-500">*</span>
                </label>
                <input 
                  {...register('hn', { required: true })}
                  className={cn(
                    "w-full px-5 py-4 rounded-2xl border outline-none transition-all font-mono text-xl shadow-inner",
                    errors.hn ? "border-red-300 bg-red-50" : "border-slate-100 bg-slate-50/50 focus:bg-white focus:border-ai-primary focus:ring-4 focus:ring-ai-primary/10"
                  )}
                  placeholder="ระบุ HN..."
                />
              </div>

              {previousRecord && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-100 rounded-[2rem] space-y-4 shadow-xl shadow-emerald-500/5 relative overflow-hidden"
                >
                  <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
                  
                  <div className="flex justify-between items-center relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                      <p className="text-[11px] font-black text-emerald-700 uppercase tracking-widest">พบประวัติการเยี่ยมล่าสุด</p>
                    </div>
                    <button 
                      type="button"
                      onClick={copyPreviousData}
                      className="text-[11px] bg-emerald-500 text-white px-5 py-2 rounded-xl font-black hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 active:scale-95"
                    >
                      <Copy size={14} />
                      คัดลอกข้อมูล
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-[11px] text-emerald-800 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-emerald-100/50 relative z-10">
                    <div>
                      <span className="font-black opacity-40 uppercase tracking-tighter mr-1">วันที่:</span> {format(new Date(previousRecord.created_at), 'dd/MM/yyyy')}
                    </div>
                    <div>
                      <span className="font-black opacity-40 uppercase tracking-tighter mr-1">คลินิก:</span> {previousRecord.clinic}
                    </div>
                    <div className="col-span-2">
                      <span className="font-black opacity-40 uppercase tracking-tighter mr-1">ยาเดิม:</span> {previousRecord.controllers.map(c => c.name).join(', ')}
                    </div>
                    <div className="col-span-2 mt-2 pt-2 border-t border-emerald-100/50 flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-emerald-100 rounded-full overflow-hidden shadow-inner">
                        <div className="h-full bg-emerald-500 rounded-full shadow-lg" style={{ width: `${previousRecord.adherence}%` }} />
                      </div>
                      <span className="font-black text-emerald-600">{previousRecord.adherence}% Adherence</span>
                    </div>
                  </div>
                  <div className="relative z-10 flex flex-wrap gap-2">
                    <HighRiskAlert record={previousRecord} />
                  </div>
                </motion.div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">ประเภท Visit</label>
                <div className="grid grid-cols-3 gap-3">
                  {VISIT_TYPES.map(v => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setValue('visit_type', v)}
                      className={cn(
                        "py-3 rounded-2xl border text-xs font-black transition-all shadow-sm",
                        visitType === v ? "bg-slate-900 text-white border-slate-900 shadow-slate-900/20" : "bg-white text-slate-600 border-slate-100 hover:bg-slate-50"
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Exacerbation (6ด.)</label>
                  <input 
                    type="number"
                    {...register('exacerbation_6m')}
                    className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:border-ai-primary outline-none font-bold shadow-inner"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <label className={cn(
                    "flex items-center justify-center gap-3 px-5 py-3 rounded-2xl border cursor-pointer transition-all font-black text-[11px] uppercase tracking-widest shadow-sm",
                    watch('has_exacerbation') ? "bg-red-500 text-white border-red-500 shadow-red-500/20" : "bg-slate-50 text-slate-400 border-slate-100"
                  )}>
                    <input type="checkbox" {...register('has_exacerbation')} className="hidden" />
                    <AlertTriangle size={16} />
                    {watch('has_exacerbation') ? 'มี Exacerbation' : 'ไม่มี Exacerbation'}
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 border-l-4 border-l-amber-600 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="text-amber-600" size={20} />
                <h2 className="font-bold text-slate-900">ปัญหา DRPs</h2>
              </div>
              <button 
                type="button" 
                onClick={() => appendDrp({ type: '', note: '' })}
                className="p-1.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-all"
              >
                <PlusCircle size={18} />
              </button>
            </div>

            {cdsaAlerts.length > 0 && (
              <div className="space-y-2">
                {cdsaAlerts.map((alert, i) => (
                  <div key={i} className="p-3 bg-red-50 border border-red-100 rounded-xl flex gap-2 items-start animate-pulse">
                    <AlertTriangle className="text-red-500 shrink-0" size={16} />
                    <p className="text-[11px] font-bold text-red-700 leading-tight">{alert}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {drpFields.map((field, index) => (
                <div key={field.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 relative group animate-in zoom-in-95 duration-200">
                  <button 
                    type="button" 
                    onClick={() => removeDrp(index)} 
                    className="absolute -top-2 -right-2 bg-white shadow-sm border border-slate-200 p-1 rounded-full text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X size={12} />
                  </button>
                  <div className="space-y-3">
                    <select 
                      {...register(`drps.${index}.type` as const)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white font-bold"
                    >
                      <option value="">เลือกประเภท DRP...</option>
                      {DRP_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    
                    {watch(`drps.${index}.type`) === "เทคนิคการใช้ยาพ่นไม่ถูกต้อง" ? (
                      <div className="grid grid-cols-1 gap-1 p-2 bg-white rounded-lg border border-slate-200">
                        <p className="text-[11px] font-bold text-slate-400 mb-1 px-1 uppercase">เลือกสาเหตุ (เลือกได้หลายข้อ)</p>
                        {DRP_TECHNIQUE_DETAILS.map(detail => (
                          <label key={detail} className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 rounded cursor-pointer transition-colors">
                            <input 
                              type="checkbox"
                              checked={(watch(`drps.${index}.note`) || "").split(', ').includes(detail)}
                              onChange={(e) => {
                                const currentNotes = (watch(`drps.${index}.note`) || "").split(', ').filter(Boolean);
                                let newNotes;
                                if (e.target.checked) {
                                  newNotes = [...currentNotes, detail];
                                } else {
                                  newNotes = currentNotes.filter(n => n !== detail);
                                }
                                setValue(`drps.${index}.note`, newNotes.join(', '));
                              }}
                              className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                            />
                            <span className="text-[11px] text-slate-700">{detail}</span>
                          </label>
                        ))}
                      </div>
                    ) : watch(`drps.${index}.type`) === "ความร่วมมือในการใช้ยาต่ำ" ? (
                      <div className="grid grid-cols-1 gap-1 p-2 bg-white rounded-lg border border-slate-200">
                        <p className="text-[11px] font-bold text-slate-400 mb-1 px-1 uppercase">เลือกสาเหตุ (เลือกได้หลายข้อ)</p>
                        {DRP_ADHERENCE_DETAILS.map(detail => (
                          <label key={detail} className="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 rounded cursor-pointer transition-colors">
                            <input 
                              type="checkbox"
                              checked={(watch(`drps.${index}.note`) || "").split(', ').includes(detail)}
                              onChange={(e) => {
                                const currentNotes = (watch(`drps.${index}.note`) || "").split(', ').filter(Boolean);
                                let newNotes;
                                if (e.target.checked) {
                                  newNotes = [...currentNotes, detail];
                                } else {
                                  newNotes = currentNotes.filter(n => n !== detail);
                                }
                                setValue(`drps.${index}.note`, newNotes.join(', '));
                              }}
                              className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                            />
                            <span className="text-[11px] text-slate-700">{detail}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <input 
                        {...register(`drps.${index}.note` as const)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                        placeholder="ระบุรายละเอียด..."
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Meds & Assessment */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 border-l-4 border-l-emerald-600 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <div className="flex items-center gap-3">
                <FileText className="text-emerald-600" size={20} />
                <h2 className="font-bold text-slate-900">รายการยาและการประเมิน</h2>
              </div>
              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => appendController({ name: '', usage: '' })}
                  className="text-[11px] bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-bold hover:bg-blue-100"
                >
                  + Controller
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                {controllerFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start animate-in slide-in-from-right-2 duration-200">
                    <select 
                      {...register(`controllers.${index}.name` as const)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
                    >
                      <option value="">เลือก Controller...</option>
                      {CONTROLLER_DRUGS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                    <select 
                      {...register(`controllers.${index}.usage` as const)}
                      className="w-36 px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50"
                    >
                      <option value="">วิธีใช้...</option>
                      {USAGE_FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                    {index > 0 && (
                      <button type="button" onClick={() => removeController(index)} className="p-2.5 text-red-400 hover:bg-red-50 rounded-xl"><X size={18}/></button>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-blue-50/30 rounded-2xl border border-blue-100/50">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-blue-400 uppercase">Reliever</label>
                  <select 
                    {...register('reliever.name')}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-200 text-sm bg-white"
                  >
                    <option value="">เลือก Reliever...</option>
                    {RELIEVER_DRUGS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-blue-400 uppercase">Frequency</label>
                  <input 
                    {...register('reliever.frequency')}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-200 text-sm bg-white"
                    placeholder="เช่น 2 ครั้ง/สัปดาห์"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase">Inhaler Technique</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setValue('technique_assessment.mdi_pass', !watch('technique_assessment.mdi_pass'))}
                      className={cn(
                        "flex-1 py-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all",
                        watch('technique_assessment.mdi_pass') ? "bg-emerald-500 text-white border-emerald-500" : "bg-white text-slate-400 border-slate-200"
                      )}
                    >
                      {watch('technique_assessment.mdi_pass') ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      MDI Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('technique_assessment.dpi_pass', !watch('technique_assessment.dpi_pass'))}
                      className={cn(
                        "flex-1 py-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all",
                        watch('technique_assessment.dpi_pass') ? "bg-emerald-500 text-white border-emerald-500" : "bg-white text-slate-400 border-slate-200"
                      )}
                    >
                      {watch('technique_assessment.dpi_pass') ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      DPI Pass
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase">Adherence Level</label>
                  <select 
                    {...register('adherence', { valueAsNumber: true })}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border font-bold text-sm outline-none transition-all",
                      adherence >= 90 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : 
                      adherence >= 70 ? "bg-amber-50 border-amber-200 text-amber-700" : 
                      "bg-red-50 border-red-200 text-red-700"
                    )}
                  >
                    {ADHERENCE_LEVELS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 border-l-4 border-l-slate-600 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <div className="flex items-center gap-3">
                <History className="text-slate-600" size={20} />
                <h2 className="font-bold text-slate-900">ยาเดิมคงเหลือ & บันทึกเพิ่มเติม</h2>
              </div>
              <button 
                type="button" 
                onClick={() => appendRemaining({ name: '', count: 0 })}
                className="text-[11px] bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg font-bold hover:bg-slate-200"
              >
                + เพิ่มรายการ
              </button>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-500 uppercase">ยาเดิมคงเหลือ</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {remainingFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-center p-3 bg-slate-50 rounded-xl border border-slate-100 shadow-sm">
                      <select 
                        {...register(`remaining_meds.${index}.name` as const)}
                        className="flex-1 px-2 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option value="">เลือกยา...</option>
                        {[...CONTROLLER_DRUGS, ...RELIEVER_DRUGS].map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                      </select>
                      <div className="flex items-center gap-1">
                        <input 
                          type="number"
                          {...register(`remaining_meds.${index}.count` as const, { valueAsNumber: true })}
                          className="w-16 px-2 py-2 rounded-lg border border-slate-200 text-xs bg-white text-center font-bold"
                          placeholder="0"
                        />
                        <span className="text-[11px] text-slate-400 font-bold">Puff</span>
                      </div>
                      <button type="button" onClick={() => removeRemaining(index)} className="p-1 text-slate-300 hover:text-red-500 transition-colors"><X size={16}/></button>
                    </div>
                  ))}
                </div>
                {remainingFields.length === 0 && <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">ไม่มีข้อมูลยาเหลือ</p>}
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase">Clinical Interventions (กิจกรรมการบริบาล)</p>
                <div className="flex flex-wrap gap-2">
                  {INTERVENTION_TYPES.map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        const current = getValues('interventions') || [];
                        if (current.includes(type)) {
                          setValue('interventions', current.filter(t => t !== type));
                        } else {
                          setValue('interventions', [...current, type]);
                        }
                      }}
                      className={cn(
                        "px-3 py-2 rounded-xl text-[10px] font-black transition-all border",
                        (watch('interventions') || []).includes(type)
                          ? "bg-ai-primary text-white border-ai-primary shadow-lg shadow-ai-primary/20"
                          : "bg-white text-slate-400 border-slate-100 hover:border-slate-200"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6">
                <AiGuidelineNavigator record={getValues()} />
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">นัดครั้งถัดไป (Follow-up)</p>
                    <input 
                      type="date"
                      {...register('next_appointment')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 bg-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">Note การรักษา / ข้อเสนอแนะเภสัชกร</p>
                    <textarea 
                      {...register('notes')}
                      rows={2}
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 resize-none shadow-inner bg-slate-50/30"
                      placeholder="ระบุรายละเอียดการบริบาลเพิ่มเติมที่นี่..."
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Floating Action Button for Mobile */}
      <div className="fixed bottom-6 right-6 lg:hidden z-40">
        <button 
          type="submit"
          disabled={isSubmitting}
          className="w-16 h-16 bg-emerald-500 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all active:scale-95"
        >
          <CheckCircle2 size={32} />
        </button>
      </div>
    </form>
  );
};

const SOAPNoteGenerator = ({ record }: { record: Record }) => {
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  const generateNote = async () => {
    setLoading(true);
    try {
      const prompt = `
        ในฐานะเภสัชกร ช่วยสรุปข้อมูลผู้ป่วยรายนี้เป็น SOAP Note ที่เป็นทางการและกระชับ (ภาษาไทย):
        - HN: ${record.hn}
        - คลินิก: ${record.clinic}
        - ยาที่ใช้: Controllers: ${record.controllers.map(c => `${c.name} (${c.usage})`).join(', ')}, Reliever: ${record.reliever.name}
        - Adherence: ${record.adherence}%
        - DRPs: ${record.drps.map(d => `${d.type}: ${d.note}`).join(', ')}
        - Exacerbation (6m): ${record.exacerbation_6m}
        - Notes: ${record.notes}
        
        รูปแบบ:
        S: (Subjective)
        O: (Objective)
        A: (Assessment)
        P: (Plan)
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setNote(result.text || '');
    } catch (error) {
      setNote('ไม่สามารถสร้าง SOAP Note ได้ในขณะนี้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <FileText size={14} className="text-ai-secondary" />
          AI SOAP Note Draft
        </h3>
        <button 
          onClick={generateNote}
          disabled={loading}
          className="text-[10px] bg-ai-secondary/10 text-ai-secondary px-4 py-1.5 rounded-full font-black hover:bg-ai-secondary hover:text-white transition-all disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate SOAP Note'}
        </button>
      </div>
      {note ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 bg-slate-900 text-slate-300 rounded-2xl font-mono text-[11px] leading-relaxed relative group"
        >
          <button 
            onClick={() => {
              navigator.clipboard.writeText(note);
              alert('คัดลอกลง Clipboard แล้ว');
            }}
            className="absolute top-3 right-3 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
          >
            <Copy size={14} />
          </button>
          <div className="whitespace-pre-wrap">{note}</div>
        </motion.div>
      ) : (
        <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center">
          <p className="text-xs text-slate-400 font-medium italic">คลิกเพื่อร่าง SOAP Note อัตโนมัติด้วย AI</p>
        </div>
      )}
    </div>
  );
};

const ClinicalRiskMeter = ({ record }: { record: Record }) => {
  // Simple logic for risk calculation
  let score = 0;
  if (record.exacerbation_6m > 0) score += 40;
  if (record.exacerbation_6m > 1) score += 30;
  if (record.adherence < 80) score += 20;
  if (record.adherence < 50) score += 10;
  if (record.drps.length > 0) score += 10;
  
  const riskLevel = score >= 70 ? 'High' : score >= 40 ? 'Moderate' : 'Low';
  const riskColor = score >= 70 ? 'text-red-500' : score >= 40 ? 'text-amber-500' : 'text-emerald-500';
  const riskBg = score >= 70 ? 'bg-red-500' : score >= 40 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinical Risk Score</h3>
        <span className={cn("text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100", riskColor)}>{riskLevel} Risk</span>
      </div>
      <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden mb-2 shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={cn("h-full rounded-full shadow-lg", riskBg)}
        />
      </div>
      <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-tighter">
        <span>Stable</span>
        <span>Critical</span>
      </div>
      <p className="mt-4 text-[10px] text-slate-500 leading-relaxed italic">
        {riskLevel === 'High' ? '⚠️ แนะนำติดตามอาการอย่างใกล้ชิดและพิจารณาปรับแผนการรักษา' : 
         riskLevel === 'Moderate' ? '🔔 ควรเน้นย้ำเรื่องเทคนิคการใช้ยาและ Adherence' : 
         '✅ คนไข้มีสภาวะคงที่ รักษามาตรฐานการบริบาลต่อไป'}
      </p>
    </div>
  );
};

const RecordDetails = ({ record, onClose }: { record: Record, onClose: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[70] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] overflow-hidden flex flex-col shadow-2xl border border-white"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="bg-slate-900 p-3 rounded-2xl shadow-lg">
              <FileText className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display tracking-tight">Record Details: {record.hn}</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Visit Date: {format(new Date(record.created_at), 'dd MMMM yyyy HH:mm')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-2xl transition-all"><X size={20} /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-8">
              <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <User size={14} className="text-ai-primary" />
                  General Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Clinic</p>
                    <p className="text-sm font-black text-slate-900">{record.clinic}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Visit Type</p>
                    <p className="text-sm font-black text-slate-900">{record.visit_type}</p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle size={14} className="text-amber-500" />
                  DRPs & Clinical Issues
                </h3>
                <div className="space-y-3">
                  {record.drps.map((drp, i) => (
                    <div key={i} className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
                      <p className="text-xs font-black text-amber-900">{drp.type}</p>
                      {drp.note && <p className="text-xs text-amber-700 mt-1 italic">{drp.note}</p>}
                    </div>
                  ))}
                  {record.drps.length === 0 && <p className="text-xs text-slate-400 italic">No DRPs identified.</p>}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar size={14} className="text-indigo-500" />
                  Follow-up
                </h3>
                <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                  <p className="text-[9px] font-bold text-indigo-400 uppercase mb-1">Next Appointment</p>
                  <p className="text-sm font-black text-indigo-900">{record.next_appointment ? format(new Date(record.next_appointment), 'dd MMMM yyyy') : 'Not scheduled'}</p>
                </div>
              </section>

              <div className="pt-4">
                <ClinicalRiskMeter record={record} />
              </div>
            </div>

            <div className="space-y-8">
              <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Stethoscope size={14} className="text-emerald-500" />
                  Medications & Assessment
                </h3>
                <div className="space-y-4">
                  <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                    <p className="text-[9px] font-bold text-emerald-400 uppercase mb-3">Controllers</p>
                    <div className="space-y-2">
                      {record.controllers.map((c, i) => (
                        <div key={i} className="flex justify-between items-center bg-white p-3 rounded-xl border border-emerald-100 shadow-sm">
                          <span className="text-xs font-black text-slate-800">{c.name}</span>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-lg">{c.usage}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100">
                    <p className="text-[9px] font-bold text-blue-400 uppercase mb-1">Reliever</p>
                    <p className="text-sm font-black text-slate-900">{record.reliever.name}</p>
                    <p className="text-xs text-blue-600 font-bold mt-1">{record.reliever.frequency}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">Adherence</p>
                      <p className="text-2xl font-black text-ai-primary">{record.adherence}%</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">Technique</p>
                      <div className="flex gap-2">
                        <div className={cn("px-2 py-1 rounded-lg text-[10px] font-black", record.technique_assessment.mdi_pass ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>MDI</div>
                        <div className={cn("px-2 py-1 rounded-lg text-[10px] font-black", record.technique_assessment.dpi_pass ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>DPI</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <FileText size={14} className="text-slate-500" />
                    Pharmacist Notes
                  </h3>
                  <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 min-h-[80px]">
                    <p className="text-xs text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">{record.notes || 'No additional notes.'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <SOAPNoteGenerator record={record} />
                </div>
              </section>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const HistoryView = ({ records, onShowEducation, onConsultAi, onEdit, onDelete }: { 
  records: Record[], 
  onShowEducation: (r: Record) => void, 
  onConsultAi: (r: Record) => void,
  onEdit: (r: Record) => void,
  onDelete: (id: number) => void
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHn, setSelectedHn] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [viewingRecord, setViewingRecord] = useState<Record | null>(null);

  const filteredRecords = records.filter(r => 
    r.hn.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.clinic.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.notes.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const printRecord = (record: Record) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const html = `
      <html>
        <head>
          <title>Pharmacist Note - ${record.hn}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
            .header { border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
            .section { margin-bottom: 25px; }
            .label { font-weight: bold; color: #666; font-size: 12px; text-transform: uppercase; }
            .value { font-size: 16px; margin-top: 5px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .footer { margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px; font-size: 12px; color: #999; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin:0; color:#10b981;">Pharmacist Care Note</h1>
            <p style="margin:5px 0 0 0;">โรงพยาบาลกรงปินัง จ.ยะลา</p>
          </div>
          <div class="grid">
            <div class="section"><div class="label">HN</div><div class="value">${record.hn}</div></div>
            <div class="section"><div class="label">วันที่บันทึก</div><div class="value">${format(new Date(record.created_at), 'dd/MM/yyyy HH:mm')}</div></div>
            <div class="section"><div class="label">คลินิก</div><div class="value">${record.clinic}</div></div>
            <div class="section"><div class="label">ประเภท Visit</div><div class="value">${record.visit_type}</div></div>
          </div>
          <div class="section">
            <div class="label">ปัญหาจากการใช้ยา (DRPs)</div>
            <div class="value">
              ${record.drps.length > 0 ? record.drps.map(d => `• ${d.type}: ${d.note}`).join('<br>') : '-'}
            </div>
          </div>
          <div class="section">
            <div class="label">รายการยาพ่น</div>
            <div class="value">
              Controllers: ${record.controllers.map(c => c.name).join(', ') || '-'}<br>
              Reliever: ${record.reliever.name} (${record.reliever.frequency})
            </div>
          </div>
          <div class="section">
            <div class="label">Adherence & Technique</div>
            <div class="value">
              Adherence: ${record.adherence}%<br>
              Technique: ${record.technique_assessment.mdi_pass ? 'MDI Pass' : ''} ${record.technique_assessment.dpi_pass ? 'DPI Pass' : ''}
            </div>
          </div>
          <div class="section">
            <div class="label">Notes / ข้อเสนอแนะ</div>
            <div class="value">${record.notes || '-'}</div>
          </div>
          <div class="footer">
            พิมพ์เมื่อ: ${format(new Date(), 'dd/MM/yyyy HH:mm')} | ระบบบริบาลเภสัชกรรม รพ.กรงปินัง
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const exportToCSV = () => {
    try {
      const headers = ['วันที่', 'HN', 'คลินิก', 'Visit', 'Exacerbation', 'DRPs', 'Adherence (%)', 'Notes'];
      const rows = records.map(r => [
        format(new Date(r.created_at), 'dd/MM/yyyy HH:mm'),
        r.hn,
        r.clinic,
        r.visit_type,
        r.has_exacerbation ? 'Yes' : 'No',
        r.drps.map(d => `${d.type}: ${d.note}`).join(' | ').replace(/,/g, ';'),
        r.adherence,
        r.notes.replace(/,/g, ';').replace(/\n/g, ' ')
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `pharmacy_care_export_${format(new Date(), 'yyyyMMdd')}.csv`);
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-6">
        <div className="relative flex-1 max-w-none sm:max-w-md">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="ค้นหา HN หรือ คลินิก..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-[2rem] bg-white border border-slate-100 outline-none focus:ring-4 focus:ring-ai-primary/10 focus:border-ai-primary shadow-xl shadow-slate-200/50 text-sm font-medium transition-all"
          />
        </div>
        <button 
          onClick={exportToCSV}
          className="flex items-center justify-center gap-3 bg-white border border-slate-100 px-8 py-4 rounded-[2rem] font-black text-slate-700 hover:bg-slate-50 transition-all text-sm shadow-xl shadow-slate-200/50 ai-button-glow"
        >
          <Download size={20} className="text-ai-primary" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-white overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">วันที่</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">HN</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">คลินิก</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Visit</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">DRPs</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Adherence</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">เทคนิค</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Notes</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRecords.map((record) => (
                <tr 
                  key={record.id} 
                  className="hover:bg-slate-50/50 transition-all group cursor-pointer"
                  onClick={() => setViewingRecord(record)}
                >
                  <td className="px-8 py-6 text-xs font-bold text-slate-500 whitespace-nowrap">
                    {format(new Date(record.created_at), 'dd/MM/yyyy HH:mm')}
                  </td>
                  <td className="px-8 py-6 text-sm font-black text-slate-900 font-display tracking-tight">
                    {searchTerm ? (
                      <span dangerouslySetInnerHTML={{ 
                        __html: record.hn.replace(new RegExp(`(${searchTerm})`, 'gi'), '<mark class="bg-yellow-200 rounded px-0.5">$1</mark>') 
                      }} />
                    ) : record.hn}
                  </td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm",
                      record.clinic === 'COPD' ? "bg-blue-500 text-white shadow-blue-500/20" : "bg-purple-500 text-white shadow-purple-500/20"
                    )}>
                      {record.clinic}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-xs font-bold text-slate-600">{record.visit_type}</td>
                  <td className="px-8 py-6">
                    <div className="max-w-[220px] space-y-2">
                      {record.drps.map((drp, i) => (
                        <div key={i} className="text-[11px] leading-tight bg-white p-2 rounded-xl border border-slate-100 shadow-sm">
                          <span className="font-black text-slate-800 block mb-0.5">{drp.type}</span>
                          {drp.note && <span className="text-slate-500 block italic text-[10px]">{drp.note}</span>}
                        </div>
                      ))}
                      {record.drps.length === 0 && <span className="text-slate-300 text-xs font-bold italic">No DRPs</span>}
                      <div className="mt-3">
                        <HighRiskAlert record={record} />
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${record.adherence}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className={cn("h-full rounded-full shadow-lg", record.adherence >= 80 ? "bg-ai-accent" : "bg-amber-500")} 
                        />
                      </div>
                      <span className="text-xs font-black text-slate-700">{record.adherence}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex gap-1.5">
                      {record.technique_assessment.mdi_pass && <div className="p-1 bg-emerald-100 rounded-full"><CheckCircle2 size={16} className="text-emerald-600" /></div>}
                      {record.technique_assessment.dpi_pass && <div className="p-1 bg-emerald-100 rounded-full"><CheckCircle2 size={16} className="text-emerald-600" /></div>}
                      {!record.technique_assessment.mdi_pass && !record.technique_assessment.dpi_pass && <div className="p-1 bg-slate-100 rounded-full"><XCircle size={16} className="text-slate-300" /></div>}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-medium text-slate-500 line-clamp-2 max-w-[180px] leading-relaxed" title={record.notes}>
                      {record.notes || '-'}
                    </p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => onEdit(record)}
                        className="p-2.5 text-blue-500 hover:text-white hover:bg-blue-500 rounded-xl transition-all border border-blue-100 hover:border-blue-500 shadow-sm"
                        title="แก้ไขข้อมูล"
                      >
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => onConsultAi(record)}
                        className="p-2.5 text-ai-primary hover:text-white hover:bg-ai-primary rounded-xl transition-all border border-ai-primary/20 hover:border-ai-primary shadow-sm"
                        title="AI Consultant"
                      >
                        <Info size={18} />
                      </button>
                      <button 
                        onClick={() => onShowEducation(record)}
                        className="p-2.5 text-indigo-500 hover:text-white hover:bg-indigo-500 rounded-xl transition-all border border-indigo-100 hover:border-indigo-500 shadow-sm"
                        title="Patient Education"
                      >
                        <FileText size={18} />
                      </button>
                      <button 
                        onClick={() => setSelectedHn(record.hn)}
                        className="p-2.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-xl transition-all border border-slate-200 hover:border-slate-900 shadow-sm"
                        title="Patient Summary"
                      >
                        <TrendingUp size={18} />
                      </button>
                      <button 
                        onClick={() => printRecord(record)}
                        className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all border border-transparent hover:border-slate-200"
                        title="Print Note"
                      >
                        <Printer size={18} />
                      </button>
                      {confirmDeleteId === record.id ? (
                        <div className="flex items-center gap-1 animate-in fade-in slide-in-from-right-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(record.id);
                              setConfirmDeleteId(null);
                            }}
                            className="bg-red-500 text-white text-[10px] px-3 py-2 rounded-xl font-black hover:bg-red-600 shadow-lg shadow-red-500/20"
                          >
                            ยืนยัน
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(null);
                            }}
                            className="bg-slate-200 text-slate-600 text-[10px] px-3 py-2 rounded-xl font-black hover:bg-slate-300"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      ) : (
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(record.id);
                          }}
                          className="p-2.5 text-red-400 hover:text-white hover:bg-red-500 rounded-xl transition-all border border-red-50 hover:border-red-500 shadow-sm"
                          title="ลบข้อมูล"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRecords.length === 0 && (
            <div className="py-24 flex flex-col items-center justify-center space-y-4">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                <Search size={32} className="text-slate-300" />
              </div>
              <div className="text-center">
                <p className="text-lg font-black text-slate-900 font-display">ไม่พบข้อมูลที่ค้นหา</p>
                <p className="text-sm text-slate-400 font-medium">ลองเปลี่ยนคำค้นหา หรือเพิ่มบันทึกใหม่</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedHn && (
          <PatientSummary 
            hn={selectedHn} 
            records={records} 
            onClose={() => setSelectedHn(null)} 
          />
        )}
        {viewingRecord && (
          <RecordDetails 
            record={viewingRecord} 
            onClose={() => setViewingRecord(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

const AiSidekick = ({ records }: { records: Record[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'สวัสดีครับ ผมคือ AI Clinical Sidekick ของคุณ มีอะไรให้ผมช่วยวิเคราะห์ข้อมูลคนไข้หรือตอบคำถามทางคลินิกไหมครับ?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const prompt = `
        คุณคือ AI Clinical Sidekick ผู้ช่วยเภสัชกรอัจฉริยะในคลินิก COPD/Asthma
        ข้อมูลคนไข้ปัจจุบันในระบบ: ${JSON.stringify(records.slice(-10))} (แสดง 10 รายล่าสุด)
        คำถาม: ${userMsg}
        
        ช่วยตอบคำถามอย่างเป็นทางการ กระชับ และถูกต้องตามหลักการแพทย์ (ภาษาไทย)
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      
      setMessages(prev => [...prev, { role: 'ai', text: result.text || 'ขออภัยครับ ผมไม่สามารถประมวลผลคำถามนี้ได้' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: 'เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-[100] md:bottom-8">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] h-[500px] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden"
          >
            <div className="p-6 bg-ai-gradient-bg flex justify-between items-center relative overflow-hidden">
              <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="bg-white p-2 rounded-xl shadow-lg">
                  <Sparkles className="text-ai-primary w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white font-display">AI Sidekick</h3>
                  <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-widest opacity-80">Online Assistant</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all relative z-10 backdrop-blur-md"><X size={16} /></button>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-50/50 dark:bg-slate-950/50">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] p-4 rounded-2xl text-xs font-medium leading-relaxed shadow-sm",
                    msg.role === 'user' ? "bg-ai-primary text-white rounded-tr-none" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700"
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-ai-primary rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-ai-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-ai-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="ถามคำถามทางคลินิก..."
                  className="w-full pl-5 pr-12 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-xs font-medium focus:ring-2 focus:ring-ai-primary/20 transition-all dark:text-white"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-ai-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-ai-primary/20"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-slate-900 dark:bg-ai-primary text-white rounded-2xl shadow-2xl flex items-center justify-center relative group overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-ai-primary to-ai-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <MessageSquare className="relative z-10 w-6 h-6" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-ai-accent rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
      </motion.button>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [showAiConsultant, setShowAiConsultant] = useState<Record | null>(null);
  const [showEducation, setShowEducation] = useState<Record | null>(null);
  const [editingRecord, setEditingRecord] = useState<Record | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const fetchData = async () => {
    try {
      const [statsRes, recordsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/records')
      ]);
      if (statsRes.ok) setStats(await statsRes.json());
      if (recordsRes.ok) setRecords(await recordsRes.json());
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const deleteRecord = async (id: number) => {
    console.log("Executing delete for ID:", id);
    try {
      const response = await fetch(`/api/records/${id}`, { method: 'DELETE' });
      if (response.ok) {
        alert('ลบข้อมูลสำเร็จ');
        fetchData();
      } else {
        const errorData = await response.json();
        alert('เกิดข้อผิดพลาดในการลบข้อมูล: ' + (errorData.error || 'Unknown error'));
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการลบข้อมูล');
      console.error("Failed to delete record:", error);
    }
  };

  useEffect(() => {
    fetchData();
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row overflow-x-hidden ai-gradient-bg">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
      />
      
      <main className={cn(
        "flex-1 p-4 md:p-8 pb-24 lg:pb-8 transition-all duration-500 ease-in-out",
        isSidebarOpen ? "lg:ml-64" : "lg:ml-0"
      )}>
        <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-5 w-full md:w-auto">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-3 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-white text-slate-600 hover:text-ai-primary hover:scale-105 transition-all active:scale-95"
              title={isSidebarOpen ? "ซ่อนเมนู" : "แสดงเมนู"}
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-black text-slate-900 tracking-tight">
                {activeTab === 'dashboard' && 'ภาพรวมระบบบริบาล'}
                {activeTab === 'new' && 'บันทึกข้อมูลใหม่'}
                {activeTab === 'history' && 'ประวัติการบริบาล'}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-1.5 h-1.5 bg-ai-primary rounded-full" />
                <p className="text-xs md:text-sm text-slate-500 font-medium">โรงพยาบาลกรงปินัง จ.ยะลา</p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={toggleTheme}
              className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 border border-white dark:border-slate-800 text-slate-400 hover:text-ai-primary transition-all"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="text-right">
              <p className="text-sm font-black text-slate-900 dark:text-white font-display">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">HA / CQI / KPI Clinical System</p>
            </div>
            <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-white dark:border-slate-800 flex items-center justify-center text-ai-primary">
              <User size={24} />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <Dashboard stats={stats} records={records} />}
            {activeTab === 'new' && (
              <RecordForm 
                onComplete={() => {
                  setEditingRecord(null);
                  setActiveTab('history');
                }} 
                records={records} 
                onConsultAi={(r) => setShowAiConsultant(r)}
                editingRecord={editingRecord}
              />
            )}
            {activeTab === 'history' && (
              <HistoryView 
                records={records} 
                onShowEducation={(r) => setShowEducation(r)}
                onConsultAi={(r) => setShowAiConsultant(r)}
                onEdit={(r) => {
                  setEditingRecord(r);
                  setActiveTab('new');
                }}
                onDelete={deleteRecord}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {showAiConsultant && (
            <AiConsultant 
              record={showAiConsultant} 
              onClose={() => setShowAiConsultant(null)} 
            />
          )}
          {showEducation && (
            <PatientEducation 
              record={showEducation} 
              onClose={() => setShowEducation(null)} 
            />
          )}
        </AnimatePresence>
        <AiSidekick records={records} />
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 p-2 flex justify-around items-center lg:hidden z-40 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        {[
          { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
          { id: 'new', icon: PlusCircle, label: 'Add' },
          { id: 'history', icon: History, label: 'History' }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-xl transition-all",
              activeTab === item.id ? "text-emerald-500" : "text-slate-400"
            )}
          >
            <item.icon size={20} />
            <span className="text-[11px] font-bold uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
