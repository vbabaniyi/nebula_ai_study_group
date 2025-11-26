import React, { useState, useEffect, useRef } from 'react';
import { AgentType, Message, AppView, StudyMetrics, Note } from './types';
import { getTutorResponse, analyzeSession } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import MetricsPanel from './components/MetricsPanel';
import { 
  Send, Users, BarChart2, BookOpen, MessageSquare, 
  Settings, UserPlus, PlayCircle, Loader2 
} from 'lucide-react';

const INITIAL_METRICS: StudyMetrics = {
  confusionLevel: 10,
  engagementScore: 85,
  sentiment: 'neutral',
  topics: ['Calculus', 'Limits'],
  activeParticipants: 3
};

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.SESSION);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'Nova (AI Tutor)',
      type: AgentType.AI_TUTOR,
      content: "Welcome to the session! I'm Nova, your AI study guide. We're joined by Alice and Bob. What STEM topic are we tackling today? I can help with Python code and LaTeX math.",
      timestamp: Date.now()
    }
  ]);
  const [metrics, setMetrics] = useState<StudyMetrics>(INITIAL_METRICS);
  const [metricsHistory, setMetricsHistory] = useState<StudyMetrics[]>([INITIAL_METRICS]);
  const [notes, setNotes] = useState<Note[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showPeers, setShowPeers] = useState(true);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Periodic Analysis (Agent 3 - Feedback Loop)
  useEffect(() => {
    // Analyze every 5 messages or every 30 seconds
    if (messages.length > 0 && messages.length % 4 === 0) {
      runAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const runAnalysis = async () => {
    console.log("Running feedback loop analysis...");
    const recentMsgs = messages.slice(-10); // Analyze last 10 messages
    const newMetrics = await analyzeSession(recentMsgs);
    setMetrics({ ...newMetrics, activeParticipants: 3 }); // Mock 3 participants
    setMetricsHistory(prev => [...prev, newMetrics]);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'You',
      type: AgentType.USER,
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsProcessing(true);

    // AI Thinking Placeholder
    const thinkingId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: thinkingId,
      sender: 'Nova (AI Tutor)',
      type: AgentType.AI_TUTOR,
      content: '...',
      timestamp: Date.now(),
      isThinking: true
    }]);

    try {
      const responseText = await getTutorResponse(messages, input);
      
      // Parse notes from response if any
      const noteRegex = /---NOTE: (.*?)---\n([\s\S]*?)(?=(---NOTE|$))/g;
      let match;
      let cleanText = responseText;
      
      const newNotes: Note[] = [];
      while ((match = noteRegex.exec(responseText)) !== null) {
        newNotes.push({
          id: Date.now().toString() + Math.random(),
          title: match[1].trim(),
          content: match[2].trim()
        });
        // Remove the note part from the chat display text for cleaner UI
        cleanText = cleanText.replace(match[0], '');
      }

      if (newNotes.length > 0) {
        setNotes(prev => [...prev, ...newNotes]);
      }

      // Update AI Message
      setMessages(prev => prev.map(msg => 
        msg.id === thinkingId 
          ? { ...msg, content: cleanText.trim() || "Added to notes.", isThinking: false }
          : msg
      ));
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.filter(msg => msg.id !== thinkingId));
    } finally {
      setIsProcessing(false);
    }
  };

  const simulatePeerMessage = () => {
    const peers = ['Alice', 'Bob'];
    const peer = peers[Math.floor(Math.random() * peers.length)];
    const queries = [
      "Wait, I don't understand the last step.",
      "Can you show the Python code for that integration?",
      "So if x approaches infinity, does the limit exist?",
      "I think we need to use the chain rule here.",
      "Could you explain that concept simply?"
    ];
    const content = queries[Math.floor(Math.random() * queries.length)];
    
    const peerMsg: Message = {
      id: Date.now().toString(),
      sender: peer,
      type: AgentType.PEER,
      content,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, peerMsg]);
    
    // Trigger AI response to peer automatically after short delay
    setTimeout(() => {
       handlePeerResponse(peerMsg, content);
    }, 1000);
  };

  const handlePeerResponse = async (peerMsg: Message, peerContent: string) => {
     setIsProcessing(true);
     const thinkingId = (Date.now() + 1).toString();
     setMessages(prev => [...prev, {
        id: thinkingId,
        sender: 'Nova (AI Tutor)',
        type: AgentType.AI_TUTOR,
        content: '...',
        timestamp: Date.now(),
        isThinking: true
      }]);

     const response = await getTutorResponse([...messages, peerMsg], peerContent);
     
     setMessages(prev => prev.map(msg => 
        msg.id === thinkingId 
          ? { ...msg, content: response, isThinking: false }
          : msg
      ));
      setIsProcessing(false);
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-16 md:w-20 flex flex-col items-center py-6 bg-slate-950 border-r border-slate-800 gap-8 z-20">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <BookOpen className="text-white w-6 h-6" />
        </div>
        
        <nav className="flex flex-col gap-6 w-full items-center">
          <button 
            onClick={() => setView(AppView.SESSION)}
            className={`p-3 rounded-xl transition-all duration-200 ${view === AppView.SESSION ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <MessageSquare className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setView(AppView.DASHBOARD)}
            className={`p-3 rounded-xl transition-all duration-200 ${view === AppView.DASHBOARD ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <BarChart2 className="w-6 h-6" />
          </button>
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <button className="p-3 text-slate-500 hover:text-slate-300">
            <Settings className="w-6 h-6" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* View Switcher */}
        {view === AppView.SESSION ? (
          <div className="flex-1 flex flex-col md:flex-row h-full">
            
            {/* Chat Column */}
            <div className="flex-1 flex flex-col h-full relative">
              
              {/* Header */}
              <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/95 backdrop-blur z-10">
                <div>
                  <h1 className="text-lg font-bold text-slate-100">Calculus 101 Group</h1>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Live Session • {metrics.activeParticipants} Participants
                  </span>
                </div>
                <div className="flex items-center gap-3">
                   <button 
                    onClick={simulatePeerMessage}
                    className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg transition-colors border border-slate-700"
                    title="Simulate a message from another student to test collaboration"
                   >
                     <UserPlus className="w-4 h-4" />
                     Simulate Peer
                   </button>
                   <button 
                    onClick={() => setShowPeers(!showPeers)}
                    className={`p-2 rounded-lg ${showPeers ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:bg-slate-800'}`}
                   >
                     <Users className="w-5 h-5" />
                   </button>
                </div>
              </header>

              {/* Chat Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 scrollbar-hide">
                {messages.map((msg) => (
                  <ChatMessage key={msg.id} message={msg} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 bg-slate-900 border-t border-slate-800">
                <form 
                  onSubmit={handleSendMessage}
                  className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-800 p-2 rounded-xl border border-slate-700 focus-within:border-indigo-500 transition-colors shadow-lg"
                >
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if(e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Ask Nova a question or type a math problem..."
                    className="flex-1 bg-transparent text-slate-200 placeholder-slate-500 p-2 max-h-32 min-h-[44px] resize-none focus:outline-none text-sm"
                  />
                  <button 
                    type="submit"
                    disabled={isProcessing || !input.trim()}
                    className={`p-2 rounded-lg transition-all ${
                      input.trim() 
                        ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20' 
                        : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </button>
                </form>
                <div className="text-center mt-2">
                   <p className="text-[10px] text-slate-500">
                     Nova uses Gemini 2.5 Flash. Math is rendered with KaTeX. Code execution is simulated.
                   </p>
                </div>
              </div>

            </div>

            {/* Context/Notes Sidebar (Right Panel) */}
            {showPeers && (
              <div className="w-full md:w-80 border-l border-slate-800 bg-slate-950 flex flex-col animate-in slide-in-from-right duration-300">
                <div className="p-4 border-b border-slate-800 font-semibold text-slate-300 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  Key Takeaways
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {notes.length === 0 ? (
                    <div className="text-center text-slate-500 mt-10 text-sm">
                      <p>No notes yet.</p>
                      <p className="mt-2 text-xs">Nova will automatically extract key concepts from the discussion and pin them here.</p>
                    </div>
                  ) : (
                    notes.map(note => (
                      <div key={note.id} className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-sm hover:border-slate-600 transition-colors">
                        <h4 className="text-indigo-400 font-medium text-sm mb-1">{note.title}</h4>
                        <p className="text-slate-300 text-xs leading-relaxed">{note.content}</p>
                      </div>
                    ))
                  )}
                </div>
                
                {/* Mini Metric */}
                <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-slate-400">Confusion Level</span>
                      <span className={`text-xs font-bold ${metrics.confusionLevel > 40 ? 'text-red-400' : 'text-green-400'}`}>
                        {metrics.confusionLevel}%
                      </span>
                   </div>
                   <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${metrics.confusionLevel > 40 ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${metrics.confusionLevel}%` }}
                      ></div>
                   </div>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="flex-1 overflow-y-auto bg-slate-900 p-8">
            <header className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Session Analytics</h1>
              <p className="text-slate-400">Real-time observability of study group dynamics.</p>
            </header>
            <MetricsPanel currentMetrics={metrics} history={metricsHistory} />
          </div>
        )}

      </main>

    </div>
  );
};

export default App;