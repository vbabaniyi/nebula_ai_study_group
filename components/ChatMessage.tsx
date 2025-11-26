import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Message, AgentType } from '../types';
import { Bot, User, Users } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.type === AgentType.USER;
  const isPeer = message.type === AgentType.PEER;
  const isAI = message.type === AgentType.AI_TUTOR;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg
          ${isAI ? 'bg-indigo-600' : isPeer ? 'bg-emerald-600' : 'bg-slate-600'}
        `}>
          {isAI && <Bot className="w-5 h-5 text-white" />}
          {isPeer && <Users className="w-5 h-5 text-white" />}
          {isUser && <User className="w-5 h-5 text-white" />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <span className="text-xs text-slate-400 mb-1 ml-1">{message.sender}</span>
          <div 
            className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-md break-words overflow-hidden
              ${isUser 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : isAI 
                  ? 'bg-slate-800 border border-slate-700 text-slate-200 rounded-bl-none' 
                  : 'bg-slate-700 text-slate-200 rounded-bl-none'}
            `}
          >
            {message.isThinking ? (
               <div className="flex gap-1 h-5 items-center">
                 <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                 <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                 <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
               </div>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  code({node, inline, className, children, ...props}: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="my-2 rounded-md overflow-hidden bg-slate-900 border border-slate-700">
                        <div className="bg-slate-800 px-3 py-1 text-xs text-slate-400 border-b border-slate-700 flex justify-between">
                          <span>{match[1]}</span>
                        </div>
                        <code className={`${className} block p-3 text-xs md:text-sm overflow-x-auto`} {...props}>
                          {children}
                        </code>
                      </div>
                    ) : (
                      <code className={`${className} bg-slate-900/50 px-1 py-0.5 rounded text-amber-300 font-mono`} {...props}>
                        {children}
                      </code>
                    );
                  },
                  p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />
                }}
              >
                {message.content}
              </ReactMarkdown>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;