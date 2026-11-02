import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  MessageSquare, 
  ArrowRightLeft, 
  Clock, 
  ShieldCheck, 
  ChevronRight, 
  Loader2, 
  Zap, 
  Inbox,
  ArrowRight
} from 'lucide-react';
import { timeAgo } from '../utils/formatDate';
import { handleAvatarError } from '../utils/imageFallback';

const Conversations = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const lastChatId = localStorage.getItem('last_chat_id');

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await axios.get('/api/swaps/conversations');
      setConversations(res.data.data.conversations || []);
    } catch (err) {
      console.error('Failed to load barter communications', err);
    } finally {
      setLoading(false);
    }
  };

  // If user requested to directly open the previous chat, or if there's only 1 active chat
  const handleOpenPreviousChat = () => {
    if (lastChatId) {
      navigate(`/chat/${lastChatId}`);
    } else if (conversations.length > 0) {
      navigate(`/chat/${conversations[0]._id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
          Deciphering Barter Comms Channels...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-8 pb-32 bg-cyber-grid">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#c8ff00]">
              <span className="w-2 h-2 rounded-full bg-[#c8ff00] animate-pulse" />
              <span>ENCRYPTED P2P TERMINAL</span>
            </div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Negotiation Channels
            </h1>
            <p className="text-zinc-400 font-mono text-xs sm:text-sm mt-1">
              Active barter dialogues, courier coordination, and trade proposals.
            </p>
          </div>

          {/* Quick Resume Button (Feature requested by user) */}
          {(lastChatId || conversations.length > 0) && (
            <button
              onClick={handleOpenPreviousChat}
              className="btn-primary text-xs font-mono font-bold px-5 py-2.5 rounded-full flex items-center gap-2 shadow-[0_0_20px_rgba(200,255,0,0.3)] self-start sm:self-auto"
            >
              <Zap size={14} fill="black" />
              <span>Resume Previous Chat</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>

        {/* Conversations Stream */}
        {conversations.length === 0 ? (
          <div className="bg-[#0e0e16]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-zinc-500">
              <Inbox size={26} />
            </div>
            <h3 className="font-['Syne',sans-serif] font-bold text-xl text-white mb-2">
              No Active Transmissions
            </h3>
            <p className="text-zinc-400 text-xs font-sans leading-relaxed mb-6">
              When you propose a swap or another swapper initiates barter discussions for your pieces, the encrypted channel will open here.
            </p>
            <Link to="/listings" className="btn-primary text-xs font-mono font-bold px-6 py-3 rounded-full">
              Explore The Swap Grid
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conv) => {
              const isRequester = conv.requester?._id?.toString() === user?._id?.toString();
              const partner = conv.otherUser || (isRequester ? conv.receiver : conv.requester);
              const myPiece = isRequester ? conv.offeredItem : conv.requestedItem;
              const theirPiece = isRequester ? conv.requestedItem : conv.offeredItem;

              return (
                <Link
                  key={conv._id}
                  to={`/chat/${conv._id}`}
                  onClick={() => localStorage.setItem('last_chat_id', conv._id)}
                  className="block bg-[#0e0e16]/85 hover:bg-[#13131e] backdrop-blur-xl border border-white/10 hover:border-white/25 rounded-3xl p-4 sm:p-5 transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.5)] group"
                >
                  <div className="flex items-center gap-4">
                    {/* Partner Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#181824] border border-white/15 flex items-center justify-center text-[#c8ff00] font-mono text-base font-bold">
                        {partner?.profileImage ? (
                          <img 
                            src={partner.profileImage} 
                            alt={partner.name} 
                            className="w-full h-full object-cover" 
                            onError={(e) => handleAvatarError(e)}
                          />
                        ) : (
                          partner?.name?.charAt(0) || 'S'
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[#c8ff00] ring-2 ring-[#0e0e16]" />
                    </div>

                    {/* Dialogue Summary */}
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-white text-sm truncate group-hover:text-[#c8ff00] transition-colors">
                            {partner?.name || 'Swapper Node'}
                          </h4>
                          <span className="text-[10px] font-mono text-zinc-500 hidden sm:inline">
                            · {partner?.city || 'India'}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono text-zinc-500 flex-shrink-0">
                          {conv.lastMessage?.createdAt ? timeAgo(conv.lastMessage.createdAt) : timeAgo(conv.updatedAt)}
                        </span>
                      </div>

                      {/* Item exchange pill */}
                      <p className="text-[11px] font-mono text-zinc-400 truncate flex items-center gap-1.5 mb-1">
                        <span className="text-white font-medium">{theirPiece?.title || 'Target Piece'}</span>
                        <ArrowRightLeft size={11} className="text-[#c8ff00]" />
                        <span className="text-zinc-500">{myPiece?.title || 'Your Offer'}</span>
                      </p>

                      {/* Last message preview */}
                      <p className="text-xs text-zinc-400 truncate font-sans">
                        {conv.lastMessage ? (
                          <>
                            <span className="text-zinc-500 font-mono text-[11px]">
                              {conv.lastMessage.sender === user?._id ? 'You: ' : ''}
                            </span>
                            {conv.lastMessage.message}
                          </>
                        ) : (
                          <span className="italic text-zinc-500 font-mono text-[11px]">
                            Transmission channel initialized. Tap to chat...
                          </span>
                        )}
                      </p>
                    </div>

                    {/* Right utilities: Status & Unread */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border hidden sm:inline-block ${
                        conv.status === 'ACCEPTED' ? 'bg-[#c8ff00]/15 text-[#c8ff00] border-[#c8ff00]/30' :
                        conv.status === 'NEGOTIATING' ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' :
                        conv.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                        'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {conv.status}
                      </span>

                      {conv.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-[#c8ff00] text-black font-mono font-black text-[10px] flex items-center justify-center shadow-[0_0_10px_rgba(200,255,0,0.5)]">
                          {conv.unreadCount}
                        </span>
                      )}

                      <ChevronRight size={18} className="text-zinc-600 group-hover:text-white transition-colors" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Conversations;
