"use client";
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { Send, Sparkles, Hash, Users, Settings, LogOut, Circle } from 'lucide-react';

export default function Home() {
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Fetch existing messages
    const fetchMessages = async () => {
      const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: true });
      if (data) setMessages(data);
    };
    fetchMessages();

    // 2. Real-time listener for "interacting with a person"
    const channel = supabase.channel('chat-main').on('postgres_changes', 
      { event: 'INSERT', schema: 'public', table: 'messages' }, 
      (payload) => setMessages((prev) => [...prev, payload.new])
    ).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    // Insert into Supabase table
    await supabase.from('messages').insert([{ content: text, user_name: 'Aukustin' }]);
    setText('');
  };

  return (
    <main className="flex h-screen bg-[#09090b] text-zinc-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-zinc-800 bg-[#09090b]">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
            <Sparkles size={18} />
          </div>
          <span className="font-bold tracking-tight text-lg">AukustinLabs</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <div className="text-[10px] uppercase font-bold text-zinc-500 px-2 mb-2 tracking-widest text-white">Channels</div>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-zinc-800/50 text-blue-400 border border-zinc-700/50">
            <Hash size={18} /> <span className="text-sm font-medium">general-chat</span>
          </button>
        </nav>
        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-900/50 border border-zinc-800">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">Aukustin</p>
              <p className="text-[10px] text-zinc-500 truncate flex items-center gap-1">
                <Circle size={6} className="fill-green-500 text-green-500" /> Online
              </p>
            </div>
            <Settings size={14} className="text-zinc-500 cursor-pointer hover:text-white" />
          </div>
        </div>
      </aside>

      {/* Main Chat Section */}
      <section className="flex-1 flex flex-col relative">
        <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-800 bg-[#09090b]/80 backdrop-blur-xl z-20">
          <div className="flex items-center gap-2">
            <Hash size={20} className="text-zinc-500" />
            <h2 className="font-semibold text-sm">general-chat</h2>
          </div>
          <div className="flex items-center gap-4 text-zinc-400">
            <Users size={18} className="cursor-pointer hover:text-white" />
            <LogOut size={18} className="cursor-pointer hover:text-red-400" />
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-black">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`flex flex-col ${m.user_name === 'Aukustin' ? 'items-end' : 'items-start'}`}
              >
                <div className={`flex items-end gap-2 max-w-[85%] ${m.user_name === 'Aukustin' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-6 h-6 rounded-full flex-shrink-0 ${m.user_name === 'Aukustin' ? 'bg-blue-600' : 'bg-zinc-700'}`} />
                  <div className={`p-3 px-4 rounded-2xl shadow-2xl ${
                    m.user_name === 'Aukustin' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-zinc-800 text-zinc-200 rounded-bl-none border border-zinc-700/50 text-white'
                  }`}>
                    <p className="text-sm leading-relaxed">{m.content}</p>
                  </div>
                </div>
                <span className="text-[10px] text-zinc-500 mt-1 px-8 capitalize font-bold">{m.user_name}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={scrollRef} />
        </div>

        {/* Floating Footer */}
        <footer className="p-4 bg-[#09090b] border-t border-zinc-800">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-2 p-1.5 bg-zinc-900/50 border border-zinc-800 rounded-2xl focus-within:border-blue-500/50 transition-all">
            <input 
              value={text} 
              onChange={(e) => setText(e.target.value)}
              className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-white"
              placeholder="Message #general-chat..."
            />
            <motion.button 
              type="submit"
              disabled={!text.trim()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-blue-600 p-2.5 rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </motion.button>
          </form>
        </footer>
      </section>
    </main>
  );
}