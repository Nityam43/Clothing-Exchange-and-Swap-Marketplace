import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Bell } from 'lucide-react';
import { timeAgo } from '../utils/formatDate';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch (err) {
      // silent fail
    }
  };

  const markAllRead = async () => {
    try {
      await axios.patch('/api/notifications/read-all');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      // silent fail
    }
  };

  const getNotificationLink = (notif) => {
    if (notif.relatedSwap) return `/swaps/${notif.relatedSwap}`;
    if (notif.relatedListing) return `/listings/${notif.relatedListing}`;
    return '/dashboard';
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-full hover:bg-white/5 transition-colors text-zinc-400 hover:text-[#c8ff00] focus:outline-none"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute 0 top-0.5 right-0.5 bg-[#c8ff00] text-black text-[10px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-[#08080d]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          <div className="absolute right-0 mt-3 w-84 bg-[#111118]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-50 overflow-hidden text-zinc-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#161622]/50">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#c8ff00] animate-pulse"></span>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-300">Signal Log</h3>
              </div>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllRead} 
                  className="font-mono text-[11px] text-[#c8ff00] hover:underline"
                >
                  Mark read
                </button>
              )}
            </div>

            <div className="max-h-[380px] overflow-y-auto divide-y divide-white/5">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-zinc-500">
                  No signals detected
                </div>
              ) : (
                notifications.slice(0, 15).map((notif) => (
                  <Link
                    key={notif._id}
                    to={getNotificationLink(notif)}
                    onClick={() => setOpen(false)}
                    className={`block px-4 py-3 hover:bg-white/5 transition-colors ${
                      !notif.isRead ? 'bg-[#c8ff00]/5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {!notif.isRead && (
                        <div className="w-1.5 h-1.5 bg-[#c8ff00] rounded-full mt-1.5 flex-shrink-0 shadow-[0_0_8px_#c8ff00]" />
                      )}
                      <div className={!notif.isRead ? '' : 'ml-4'}>
                        <p className="text-xs font-semibold text-zinc-100">{notif.title}</p>
                        <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">{notif.message}</p>
                        <p className="text-[10px] font-mono text-zinc-500 mt-1">{timeAgo(notif.createdAt)}</p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
