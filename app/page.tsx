'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState, useEffect } from 'react';
import { DynamicScene } from './components/DynamicScene';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api' }),
  });
  const [input, setInput] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isThinking = status === 'streaming';

  if (!mounted) return null;

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050508] text-white font-sans">
      {/* 3D Background */}
      <div className="absolute inset-0">
        <DynamicScene isThinking={isThinking} />
      </div>

      {/* Minimalist Header Overlay */}
      <div className="absolute top-8 left-8 z-10 pointer-events-none">
        <h1 className="text-3xl font-light tracking-tighter text-white/90">
          CREATIVE<span className="text-blue-500 font-bold">.AI</span>
        </h1>
        <p className="text-xs text-white/40 mt-1 tracking-widest uppercase">Interactive Agent</p>
      </div>

      {/* Futuristic Chat HUD */}
      <div className="absolute bottom-8 right-8 z-10 w-full max-w-md">
        <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          {/* Messages Area */}
          <div className="h-[45vh] overflow-y-auto p-5 space-y-4 scrollbar-hide">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-12 h-12 rounded-full border border-blue-500/30 flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                </div>
                <p className="text-white/30 text-xs tracking-wide">SYSTEM READY. ASK ME ANYTHING.</p>
              </div>
            )}
            
            <AnimatePresence>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-blue-600/90 text-white rounded-2xl rounded-br-sm'
                        : 'bg-white/5 border border-white/10 text-white/80 rounded-2xl rounded-bl-sm'
                    }`}
                  >
                    {m.parts.map((part, i) =>
                      part.type === 'text' ? <span key={i}>{part.text}</span> : null
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isThinking && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white/5 border border-white/10 text-blue-400/80 px-4 py-2.5 rounded-2xl rounded-bl-sm text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
                  Processing neural response...
                </div>
              </motion.div>
            )}
          </div>

          {/* Input Terminal */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) {
                sendMessage({ text: input });
                setInput('');
              }
            }}
            className="p-3 border-t border-white/10 flex gap-2 bg-black/20"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Initialize query..."
              className="flex-1 px-4 py-3 bg-transparent text-white text-sm placeholder-white/20 focus:outline-none"
              disabled={isThinking}
            />
            <button
              type="submit"
              disabled={isThinking || !input.trim()}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold tracking-wider uppercase disabled:opacity-20 transition-all"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}