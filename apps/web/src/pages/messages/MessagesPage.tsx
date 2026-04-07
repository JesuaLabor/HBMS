import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Send, MessageSquare } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/auth.store';
import { io } from 'socket.io-client';

export default function MessagesPage() {
  const { user, accessToken } = useAuthStore();
  const [conversations, setConversations] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);

  const { data: convData } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get('/messages/conversations').then(r => r.data.data),
  });

  useEffect(() => { if (convData) setConversations(convData); }, [convData]);

  useEffect(() => {
    if (!accessToken) return;
    const socket = io(import.meta.env.VITE_SOCKET_URL ?? '', { auth: { token: accessToken } });
    socketRef.current = socket;
    socket.on('message:received', (msg: any) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => { socket.disconnect(); };
  }, [accessToken]);

  useEffect(() => {
    if (!active) return;
    api.get(`/messages/${active.id}`).then(r => setMessages(r.data.data));
  }, [active]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = () => {
    if (!text.trim() || !active) return;
    socketRef.current?.emit('message:send', { receiverId: active.id, content: text });
    setMessages(prev => [...prev, { senderId: user?.id, content: text, sentAt: new Date().toISOString(), id: Date.now() }]);
    setText('');
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Messages</h1>
        <p className="page-sub">Chat with your tenants in real time</p>
      </div>

      <div className="card flex overflow-hidden" style={{ height: '70vh' }}>
        {/* Sidebar */}
        <div className="w-72 border-r border-surface-border flex flex-col">
          <div className="p-4 border-b border-surface-border">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {!conversations.length
              ? <p className="p-4 text-sm text-gray-500">No conversations yet</p>
              : conversations.map((c: any) => (
                <button key={c.partner.id} onClick={() => setActive(c.partner)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-hover transition-colors ${active?.id === c.partner.id ? 'bg-primary-600/10' : ''}`}>
                  <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {c.partner.profilePhoto ? <img src={c.partner.profilePhoto} className="w-9 h-9 rounded-full object-cover" alt="" />
                      : c.partner.name?.charAt(0)}
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-medium text-white truncate">{c.partner.name}</p>
                    <p className="text-xs text-gray-500 truncate">{c.lastMessage?.content}</p>
                  </div>
                </button>
              ))}
          </div>
        </div>

        {/* Chat */}
        {active ? (
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-surface-border flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold">
                {active.name?.charAt(0)}
              </div>
              <p className="font-medium text-white">{active.name}</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m: any) => (
                <div key={m.id} className={`flex ${m.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm ${m.senderId === user?.id ? 'bg-primary-600 text-white' : 'bg-surface-hover text-gray-300'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <div className="p-4 border-t border-surface-border flex gap-3">
              <input className="input flex-1" placeholder="Type a message…" value={text}
                onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
              <button id="send-message-btn" onClick={send} className="btn-primary px-4"><Send size={16} /></button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <MessageSquare size={40} className="mb-3 opacity-30" />
            <p className="text-sm">Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}
