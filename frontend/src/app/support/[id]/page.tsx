'use client';

import { useState, useEffect, useRef } from 'react';
import Cookies from 'js-cookie';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, User, Headphones } from 'lucide-react';

interface Message {
  id: string;
  message: string;
  senderRole: string;
  sender: { firstName: string; lastName: string; role: string };
  attachments: string[];
  createdAt: string;
}

interface Ticket {
  id: string;
  ticketNumber: string;
  category: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
  messages: Message[];
}

const statusConfig: Record<string, { color: string; label: string }> = {
  OPEN: { color: 'bg-blue-100 text-blue-800', label: 'Open' },
  IN_PROGRESS: { color: 'bg-yellow-100 text-yellow-800', label: 'In Progress' },
  WAITING_CUSTOMER: { color: 'bg-orange-100 text-orange-800', label: 'Awaiting Your Reply' },
  WAITING_ADMIN: { color: 'bg-purple-100 text-purple-800', label: 'Awaiting Response' },
  RESOLVED: { color: 'bg-green-100 text-green-800', label: 'Resolved' },
  CLOSED: { color: 'bg-gray-100 text-gray-800', label: 'Closed' },
};

export default function TicketDetailPage() {
  const params = useParams();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTicket();
  }, [params.id]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages]);

  const fetchTicket = async () => {
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch(`/api/v1/support/tickets/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setTicket(data.ticket);
    } catch (error) {
      console.error('Error fetching ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;

    setSending(true);
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch(`/api/v1/support/tickets/${params.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: reply }),
      });
      const data = await res.json();
      if (data.success) {
        setReply('');
        fetchTicket();
      }
    } catch (error) {
      console.error('Error sending reply:', error);
    } finally {
      setSending(false);
    }
  };

  const handleClose = async () => {
    try {
      const token = Cookies.get('accessToken');
      await fetch(`/api/v1/support/tickets/${params.id}/close`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTicket();
    } catch (error) {
      console.error('Error closing ticket:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-xl font-semibold text-gray-700">Ticket not found</h2>
        <Link href="/support" className="mt-4 text-green-600 hover:underline">Back to Support</Link>
      </div>
    );
  }

  const config = statusConfig[ticket.status] || statusConfig.OPEN;
  const isOpen = !['CLOSED', 'RESOLVED'].includes(ticket.status);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <Link href="/support" className="flex items-center text-gray-600 hover:text-green-600 mb-4">
          <ArrowLeft size={20} className="mr-2" />
          Back to Support
        </Link>

        {/* Ticket Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-400">#{ticket.ticketNumber}</p>
              <h1 className="text-xl font-bold text-gray-800">{ticket.subject}</h1>
              <p className="text-sm text-gray-500 mt-1">
                {ticket.category.replace(/_/g, ' ')} &middot; Created {new Date(ticket.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
              </p>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
                {config.label}
              </span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
          <div className="space-y-4 max-h-[500px] overflow-y-auto">
            {ticket.messages.map((msg) => {
              const isCustomer = msg.senderRole === 'CUSTOMER';
              return (
                <div key={msg.id} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] ${isCustomer ? 'order-1' : ''}`}>
                    <div className={`flex items-center gap-2 mb-1 ${isCustomer ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${isCustomer ? 'bg-green-100' : 'bg-blue-100'}`}>
                        {isCustomer ? <User size={14} className="text-green-600" /> : <Headphones size={14} className="text-blue-600" />}
                      </div>
                      <span className="text-xs text-gray-400">
                        {msg.sender?.firstName || (isCustomer ? 'You' : 'Support')} &middot; {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className={`rounded-lg px-4 py-3 ${isCustomer ? 'bg-green-50 text-gray-800' : 'bg-gray-50 text-gray-800'}`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEnd} />
          </div>
        </div>

        {/* Reply Box */}
        {isOpen ? (
          <div className="bg-white rounded-lg shadow-sm p-4">
            <form onSubmit={handleReply} className="flex gap-3">
              <input
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type your reply..."
                className="flex-1 border rounded-lg px-4 py-2"
                disabled={sending}
              />
              <button
                type="submit"
                disabled={sending || !reply.trim()}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </form>
            <div className="mt-3 text-right">
              <button onClick={handleClose} className="text-sm text-gray-500 hover:text-gray-700">
                Close this ticket
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
            This ticket is {ticket.status.toLowerCase()}. Need more help?{' '}
            <Link href="/support/new" className="text-green-600 hover:underline">Create a new ticket</Link>
          </div>
        )}
      </div>
    </div>
  );
}
