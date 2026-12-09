import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl } from '../utils/apiConfig';
import { Send, ArrowLeft, Info, Loader2, ShieldCheck } from 'lucide-react';
import { handleAvatarError } from '../utils/imageFallback';

const Chat = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [swap, setSwap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);

  const socketRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messagesRef = useRef([]);
  const isInitialScrollDoneRef = useRef(false);

  // Scroll only the internal chat container so the outer page never jumps
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior
    });
  }, []);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [messagesRes, swapRes] = await Promise.all([
        axios.get(`/api/swaps/${id}/messages`),
        axios.get(`/api/swaps/${id}`)
      ]);
      const initialMsgs = messagesRes.data.data.messages || [];
      messagesRef.current = initialMsgs;
      setMessages(initialMsgs);
      setSwap(swapRes.data.data.swap);
    } catch (err) {
      console.error(err);
      if (localStorage.getItem('last_chat_id') === id) {
        localStorage.removeItem('last_chat_id');
      }
      setSwap(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await axios.get(`/api/swaps/${id}/messages`);
      const incoming = res.data.data.messages || [];
      const current = messagesRef.current;
      const hasNew =
        incoming.length > current.length ||
        (incoming.length > 0 && incoming[incoming.length - 1]?._id !== current[current.length - 1]?._id);

      if (hasNew) {
        messagesRef.current = incoming;
        setMessages(incoming);
        requestAnimationFrame(() => scrollToBottom('smooth'));
      }
    } catch (err) {
      console.error(err);
    }
  }, [id, scrollToBottom]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    isInitialScrollDoneRef.current = false;
    if (id) {
      localStorage.setItem('last_chat_id', id);
    }
    fetchInitialData();
  }, [id, fetchInitialData]);

  useEffect(() => {
    if (!loading && swap && !isInitialScrollDoneRef.current) {
      isInitialScrollDoneRef.current = true;
      requestAnimationFrame(() => scrollToBottom('auto'));
    }
  }, [loading, swap, scrollToBottom]);

  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem('auth_token');

    socketRef.current = io(getApiBaseUrl(), {
      withCredentials: true,
      auth: { token }
    });

    socketRef.current.emit('join_swap_room', id);

    socketRef.current.on('user_typing', ({ userId, isTyping: typingStatus }) => {
      if (userId !== user._id) {
        setIsTyping(typingStatus);
      }
    });

    socketRef.current.on('new_message', (incomingMessage) => {
      if (incomingMessage.swap === id) {
        let added = false;
        setMessages((prev) => {
          if (prev.some(m => m._id === incomingMessage._id)) return prev;
          added = true;
          const next = [...prev, incomingMessage];
          messagesRef.current = next;
          return next;
        });
        if (added) {
          requestAnimationFrame(() => scrollToBottom('smooth'));
        }
      }
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [id, user, scrollToBottom]);

  useEffect(() => {
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    if (socketRef.current) {
      socketRef.current.emit('typing', { swapId: id, isTyping: e.target.value.length > 0 });
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageText = newMessage;
    setNewMessage('');
    if (socketRef.current) socketRef.current.emit('typing', { swapId: id, isTyping: false });

    try {
      const res = await axios.post(`/api/swaps/${id}/messages`, { message: messageText });
      const sentMsg = res.data.data.message;
      setMessages((prev) => {
        if (prev.some(m => m._id === sentMsg._id)) return prev;
        const next = [...prev, sentMsg];
        messagesRef.current = next;
        return next;
      });
      requestAnimationFrame(() => scrollToBottom('smooth'));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send message');
      setNewMessage(messageText);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">Connecting Encrypted Terminal...</p>
      </div>
    );
  }

  if (!swap) {
    return (
      <div className="min-h-[60vh] bg-[#08080d] flex flex-col items-center justify-center p-6 text-center text-zinc-400 font-mono text-xs gap-4">
        <p>Swap channel terminated or invalid.</p>
        <Link to="/chat" className="btn-secondary text-xs font-mono inline-flex items-center gap-2">
          <ArrowLeft size={14} /> View All Chats
        </Link>
      </div>
    );
  }

  const otherUser = user?._id === swap.requester?._id ? swap.receiver : swap.requester;
  const isClosed = ['CANCELLED', 'COMPLETED', 'REJECTED'].includes(swap.status);

  return (
    <div className="bg-[#08080d] text-white min-h-[calc(100vh-4rem)] py-6 pb-28 bg-cyber-grid">
      <div className="max-w-4xl mx-auto px-4">
        
        <div className="bg-[#0e0e16] rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col h-[78vh]">
          
          {/* Terminal Header */}
          <div className="p-4 sm:px-6 border-b border-white/10 flex items-center justify-between bg-[#12121e]/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-3">
              <Link
                to="/chat"
                title="All Chats"
                aria-label="Back to all chats"
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-400 hover:text-white"
              >
                <ArrowLeft size={18} />
              </Link>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-[#1c1c28] border border-white/15 overflow-hidden flex items-center justify-center font-mono text-sm text-[#c8ff00]">
                    {otherUser?.profileImage ? (
                      <img 
                        src={otherUser.profileImage} 
                        alt={otherUser.name} 
                        className="w-full h-full object-cover" 
                        onError={(e) => handleAvatarError(e)}
                      />
                    ) : (
                      otherUser?.name?.[0] || 'S'
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#c8ff00] ring-2 ring-[#0e0e16]" />
                </div>
                <div>
                  <h2 className="font-semibold text-white text-sm leading-tight flex items-center gap-1.5">
                    {otherUser?.name}
                    <ShieldCheck size={13} className="text-[#c8ff00]" />
                  </h2>
                  <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                    P2P Channel · <span className="text-[#c8ff00] uppercase font-bold">{swap.status}</span>
                  </p>
                </div>
              </div>
            </div>

            <Link 
              to={`/swaps/${id}`} 
              className="flex items-center gap-1.5 text-xs font-mono text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition-colors"
            >
              <Info size={13} />
              <span className="hidden sm:inline">Swap Telemetry</span>
            </Link>
          </div>

          {/* Messages Stream */}
          <div ref={messagesContainerRef} className="flex-grow p-4 sm:p-6 overflow-y-auto space-y-4 font-sans bg-[#0c0c14]">
            <div className="text-center my-2">
              <span className="bg-[#141420] text-zinc-400 border border-white/10 text-[10px] font-mono px-3 py-1 rounded-full uppercase tracking-wider">
                ● Encrypted Barter Channel Established
              </span>
            </div>

            {messages.map((msg) => {
              const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
              return (
                <div key={msg._id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                    isMine 
                      ? 'bg-[#c8ff00] text-black font-medium rounded-tr-xs shadow-[0_0_15px_rgba(200,255,0,0.15)]' 
                      : 'bg-[#151522] border border-white/10 text-zinc-100 rounded-tl-xs'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 mt-1 mx-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}
            
            {isTyping && (
              <div className="flex items-start">
                <div className="bg-[#151522] border border-white/10 rounded-2xl rounded-tl-xs px-3.5 py-2 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-[#c8ff00] rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-[#c8ff00] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1.5 h-1.5 bg-[#c8ff00] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
          </div>

          {/* Terminal Input */}
          <div className="p-3 sm:p-4 bg-[#12121e] border-t border-white/10">
            {isClosed ? (
              <div className="text-center p-2.5 bg-[#181824] text-zinc-400 rounded-xl text-xs font-mono">
                Swap cycle is {swap.status.toLowerCase()}. Transmission closed.
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={handleTyping}
                  placeholder="Transmit message to swapper (address, size inquiries, courier notes)..."
                  className="flex-grow bg-[#0c0c14] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#c8ff00] focus:ring-1 focus:ring-[#c8ff00] transition-all"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()} 
                  className="btn-primary p-2.5 rounded-xl disabled:opacity-40"
                  aria-label="Send Message"
                >
                  <Send size={15} />
                </button>
              </form>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Chat;
