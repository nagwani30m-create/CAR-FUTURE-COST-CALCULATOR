/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, 
  Calculator, 
  TrendingUp, 
  AlertTriangle, 
  ShieldCheck, 
  ArrowLeft,
  History, 
  MapPin, 
  Fuel, 
  Settings,
  Info
} from 'lucide-react';
import { 
  predictCosts, 
  CarInput, 
  PredictionResult
} from './lib/predictor';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

// --- UI Components ---

const InputField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

const Select = ({ value, onChange, options }: { value: string; onChange: (v: any) => void; options: string[] }) => (
  <select 
    value={value} 
    onChange={(e) => onChange(e.target.value)}
    className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
  >
    {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
  </select>
);

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white border border-zinc-100 rounded-2xl shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

// --- Dashboard Component ---

function Dashboard({ result, input }: { result: PredictionResult; input: CarInput }) {
  const COLORS = ['#ea580c', '#f97316', '#fb923c', '#fdba74', '#fed7aa'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Summary & Verdict */}
      <div className="lg:col-span-1 space-y-6">
        <Card className="p-6 bg-orange-600 text-white border-none shadow-orange-200 shadow-2xl">
          <div className="flex justify-between items-start mb-4">
            <span className="text-orange-100 text-sm font-medium uppercase tracking-wider">Estimated 1-Year Cost</span>
            <TrendingUp className="w-5 h-5 text-orange-200" />
          </div>
          <div className="space-y-1">
            <h3 className="text-4xl font-black">₹{result.totalCostRange[0].toLocaleString()} - ₹{result.totalCostRange[1].toLocaleString()}</h3>
            <p className="text-orange-100 opacity-80 text-sm">Realistic maintenance range for next 12 months</p>
          </div>
          <div className="mt-6 pt-6 border-t border-orange-500/50 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-orange-200">Best Case</span>
              <p className="font-bold">₹{result.bestCase.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-orange-200">Worst Case</span>
              <p className="font-bold">₹{result.worstCase.toLocaleString()}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-bold text-lg">Risk Assessment</h4>
            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter ${
              result.verdict === 'Good Buy' ? 'bg-emerald-100 text-emerald-700' :
              result.verdict === 'Buy with Caution' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }`}>
              {result.verdict}
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500 font-medium">Risk Score</span>
                <span className="font-bold">{result.riskScore}/100</span>
              </div>
              <div className="h-3 bg-zinc-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${result.riskScore}%` }}
                  className={`h-full rounded-full ${
                    result.riskScore < 30 ? 'bg-emerald-500' :
                    result.riskScore < 70 ? 'bg-amber-500' :
                    'bg-red-500'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block mb-1">Confidence</span>
                <p className="text-lg font-black text-zinc-800">{result.confidenceLevel}%</p>
              </div>
              <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block mb-1">Cost vs Value</span>
                <p className="text-lg font-black text-zinc-800">{result.costVsValuePercent}%</p>
              </div>
            </div>
          </div>
        </Card>

        {result.hiddenAlerts.length > 0 && (
          <Card className="p-6 bg-red-50 border-red-100">
            <div className="flex items-center gap-2 mb-4 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              <h4 className="font-bold">Hidden Cost Alerts</h4>
            </div>
            <ul className="space-y-3">
              {result.hiddenAlerts.map((alert, i) => (
                <li key={i} className="text-sm text-red-600 flex items-start gap-2 leading-tight">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  {alert}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {/* Middle & Right Column: Charts & Timeline */}
      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h4 className="font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-600" />
              Monthly Cost Breakdown
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.monthlyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#71717a' }} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{ fill: '#fff7ed' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="cost" fill="#ea580c" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6">
            <h4 className="font-bold mb-6 flex items-center gap-2">
              <Settings className="w-4 h-4 text-orange-600" />
              Component Risk Share
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={result.componentCosts}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="cost"
                  >
                    {result.componentCosts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {result.componentCosts.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-[10px] text-zinc-500 truncate">{c.name}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h4 className="font-bold mb-6 flex items-center gap-2">
            <History className="w-4 h-4 text-orange-600" />
            Upcoming 12-Month Timeline
          </h4>
          <div className="space-y-4">
            {result.monthlyBreakdown.filter(m => m.event !== 'Regular Maintenance').map((m, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-100 hover:border-orange-200 transition-all group">
                <div className="flex flex-col items-center justify-center bg-white border border-zinc-200 rounded-xl w-14 h-14 shrink-0 shadow-sm group-hover:bg-orange-600 group-hover:border-orange-600 transition-colors">
                  <span className="text-[10px] font-bold text-zinc-400 group-hover:text-orange-100 uppercase tracking-tighter">Month</span>
                  <span className="text-lg font-black text-zinc-800 group-hover:text-white leading-none">{m.month}</span>
                </div>
                <div className="flex-1">
                  <h5 className="font-bold text-zinc-800">{m.event}</h5>
                  <p className="text-xs text-zinc-500">Estimated probability-based repair cost</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-orange-600 text-lg">₹{m.cost.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white border border-zinc-100 rounded-2xl flex items-center gap-3">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><MapPin className="w-4 h-4" /></div>
            <div>
              <p className="text-[10px] uppercase font-bold text-zinc-400">Location</p>
              <p className="text-sm font-bold">{input.cityTier}</p>
            </div>
          </div>
          <div className="p-4 bg-white border border-zinc-100 rounded-2xl flex items-center gap-3">
            <div className="bg-purple-50 p-2 rounded-lg text-purple-600"><Fuel className="w-4 h-4" /></div>
            <div>
              <p className="text-[10px] uppercase font-bold text-zinc-400">Fuel Type</p>
              <p className="text-sm font-bold">{input.fuelType}</p>
            </div>
          </div>
          <div className="p-4 bg-white border border-zinc-100 rounded-2xl flex items-center gap-3">
            <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600"><ShieldCheck className="w-4 h-4" /></div>
            <div>
              <p className="text-[10px] uppercase font-bold text-zinc-400">History</p>
              <p className="text-sm font-bold">{input.serviceHistory}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="lg:col-span-3 mt-8 pt-8 border-t border-zinc-200">
        <p className="text-[10px] text-zinc-400 text-center leading-relaxed">
          DISCLAIMER: This prediction is based on statistical models and historical data for the Indian market. 
          Actual costs may vary based on individual driving habits, specific part availability, and unforeseen mechanical failures. 
          Always get a professional inspection before purchasing a used vehicle.
        </p>
      </div>
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [step, setStep] = useState<'input' | 'result'>('input');
  const [input, setInput] = useState<CarInput>({
    brand: 'Maruti Suzuki',
    model: 'Swift',
    year: 2018,
    km: 45000,
    fuelType: 'Petrol',
    transmission: 'Manual',
    cityTier: 'Tier 1',
    drivingPattern: 'Mixed',
    ownershipCount: 1,
    serviceHistory: 'Full',
    condition: 'Good',
  });

  const [result, setResult] = useState<PredictionResult | null>(null);

  const handleCalculate = () => {
    const res = predictCosts(input);
    setResult(res);
    setStep('result');
  };

  const brands = [
    'Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Honda', 
    'Toyota', 'Volkswagen', 'Skoda', 'Ford', 'MG', 'Kia', 
    'BMW', 'Mercedes-Benz', 'Audi'
  ];

  const years = Array.from({ length: 25 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-orange-600 p-1.5 rounded-lg shadow-lg shadow-orange-200">
            <Car className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg tracking-tight">CarCost<span className="text-orange-600">AI</span></h1>
        </div>
        {step === 'result' && (
          <button 
            onClick={() => setStep('input')}
            className="text-sm font-medium text-zinc-600 flex items-center gap-1 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Edit Input
          </button>
        )}
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {step === 'input' ? (
            <motion.div 
              key="input-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="max-w-2xl mx-auto text-center space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Predict Your Car's Future</h2>
                <p className="text-zinc-500 text-lg">Advanced maintenance risk modeling for the Indian used car market.</p>
              </div>

              <Card className="max-w-3xl mx-auto p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField label="Car Brand">
                    <Select 
                      value={input.brand} 
                      onChange={(v) => setInput({...input, brand: v})} 
                      options={brands} 
                    />
                  </InputField>

                  <InputField label="Manufacturing Year">
                    <Select 
                      value={input.year.toString()} 
                      onChange={(v) => setInput({...input, year: parseInt(v)})} 
                      options={years.map(y => y.toString())} 
                    />
                  </InputField>

                  <InputField label="Kilometers Driven">
                    <input 
                      type="number" 
                      value={input.km}
                      onChange={(e) => setInput({...input, km: parseInt(e.target.value) || 0})}
                      className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                      placeholder="e.g. 45000"
                    />
                  </InputField>

                  <InputField label="Fuel Type">
                    <Select 
                      value={input.fuelType} 
                      onChange={(v) => setInput({...input, fuelType: v})} 
                      options={['Petrol', 'Diesel', 'CNG', 'Electric']} 
                    />
                  </InputField>

                  <InputField label="Transmission">
                    <Select 
                      value={input.transmission} 
                      onChange={(v) => setInput({...input, transmission: v})} 
                      options={['Manual', 'Automatic']} 
                    />
                  </InputField>

                  <InputField label="City Tier">
                    <Select 
                      value={input.cityTier} 
                      onChange={(v) => setInput({...input, cityTier: v})} 
                      options={['Tier 1', 'Tier 2', 'Tier 3']} 
                    />
                  </InputField>

                  <InputField label="Driving Pattern">
                    <Select 
                      value={input.drivingPattern} 
                      onChange={(v) => setInput({...input, drivingPattern: v})} 
                      options={['City', 'Highway', 'Mixed']} 
                    />
                  </InputField>

                  <InputField label="Previous Owners">
                    <input 
                      type="number" 
                      value={input.ownershipCount}
                      onChange={(e) => setInput({...input, ownershipCount: parseInt(e.target.value) || 1})}
                      className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                    />
                  </InputField>

                  <InputField label="Service History">
                    <Select 
                      value={input.serviceHistory} 
                      onChange={(v) => setInput({...input, serviceHistory: v})} 
                      options={['Full', 'Partial', 'Unknown']} 
                    />
                  </InputField>

                  <InputField label="Car Condition">
                    <Select 
                      value={input.condition} 
                      onChange={(v) => setInput({...input, condition: v})} 
                      options={['Excellent', 'Good', 'Average', 'Poor']} 
                    />
                  </InputField>
                </div>

                <div className="mt-10">
                  <button 
                    onClick={handleCalculate}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl shadow-xl shadow-orange-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                  >
                    <Calculator className="w-5 h-5" />
                    Generate Prediction Report
                  </button>
                  <p className="text-center text-xs text-zinc-400 mt-4 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Powered by AI-driven component failure simulation
                  </p>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div 
              key="result-step"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {result && <Dashboard result={result} input={input} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
