import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area 
} from 'recharts';
import { StudyMetrics } from '../types';
import { Activity, Brain, Users, TrendingUp } from 'lucide-react';

interface MetricsPanelProps {
  currentMetrics: StudyMetrics;
  history: StudyMetrics[];
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ currentMetrics, history }) => {
  
  const confusionData = history.map((h, i) => ({ index: i, value: h.confusionLevel }));
  const engagementData = history.map((h, i) => ({ index: i, value: h.engagementScore }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Heads-up Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Brain className="w-4 h-4" />
            <span className="text-sm font-medium">Confusion Index</span>
          </div>
          <div className="text-2xl font-bold text-white flex items-baseline gap-2">
            {currentMetrics.confusionLevel}%
            <span className={`text-xs px-2 py-0.5 rounded-full ${currentMetrics.confusionLevel > 50 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
              {currentMetrics.confusionLevel > 50 ? 'High' : 'Low'}
            </span>
          </div>
        </div>

        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Activity className="w-4 h-4" />
            <span className="text-sm font-medium">Engagement</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {currentMetrics.engagementScore}%
          </div>
        </div>

         <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">Sentiment</span>
          </div>
          <div className="text-2xl font-bold text-white capitalize">
            {currentMetrics.sentiment}
          </div>
        </div>

        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Users className="w-4 h-4" />
            <span className="text-sm font-medium">Participants</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {currentMetrics.activeParticipants}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Engagement Trend */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold text-white mb-4">Engagement Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={engagementData}>
                <defs>
                  <linearGradient id="colorEngage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="index" hide />
                <YAxis hide domain={[0, 100]} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEngage)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confusion Monitor */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold text-white mb-4">Real-time Confusion Monitor</h3>
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={confusionData}>
                <XAxis dataKey="index" hide />
                <YAxis hide domain={[0, 100]} />
                 <RechartsTooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Bar dataKey="value" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Topics Cloud */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Detected Concepts</h3>
        <div className="flex flex-wrap gap-2">
          {currentMetrics.topics.map((topic, idx) => (
            <span key={idx} className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-sm border border-indigo-500/30">
              #{topic}
            </span>
          ))}
          {currentMetrics.topics.length === 0 && (
            <span className="text-slate-500 italic">No topics detected yet...</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetricsPanel;