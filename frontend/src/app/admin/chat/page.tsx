'use client';

import { useState, useEffect, useRef } from 'react';
import {
  MessageSquare, Search, Send, Phone, Mail, User, Clock, Check,
  CheckCheck, Paperclip, X, ChevronDown,
  Archive, Star, StarOff, RefreshCw, Image as ImageIcon
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';

interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: 'active' | 'resolved' | 'pending';
  starred: boolean;
  customerAvatar?: string;
}

interface Message {
  id: string;
  conversationId: string;
  content: string;
  sender: 'admin' | 'customer';
  senderName: string;
  timestamp: string;
  read: boolean;
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
}

const mockConversations: Conversation[] = [
  {
    id: '1', customerId: 'c1', customerName: 'Rahul Sharma', customerEmail: 'rahul@example.com',
    customerPhone: '+91 98765 43210', lastMessage: 'When will my order be delivered?',
    lastMessageTime: new Date(Date.now() - 5 * 60000).toISOString(), unreadCount: 2, status: 'active', starred: true,
  },
  {
    id: '2', customerId: 'c2', customerName: 'Priya Patel', customerEmail: 'priya@example.com',
    customerPhone: '+91 87654 32109', lastMessage: 'Thank you for the quick response!',
    lastMessageTime: new Date(Date.now() - 30 * 60000).toISOString(), unreadCount: 0, status: 'resolved', starred: false,
  },
  {
    id: '3', customerId: 'c3', customerName: 'Amit Kumar', customerEmail: 'amit@example.com',
    lastMessage: 'I need help with product recommendations',
    lastMessageTime: new Date(Date.now() - 2 * 3600000).toISOString(), unreadCount: 1, status: 'pending', starred: false,
  },
  {
    id: '4', customerId: 'c4', customerName: 'Sneha Verma', customerEmail: 'sneha@example.com',
    customerPhone: '+91 76543 21098', lastMessage: 'Can I change my shipping address?',
    lastMessageTime: new Date(Date.now() - 5 * 3600000).toISOString(), unreadCount: 0, status: 'active', starred: true,
  },
];

const mockMessages: Record<string, Message[]> = {
  '1': [
    { id: 'm1', conversationId: '1', content: "Hello, I placed an order 3 days ago but haven't received any shipping update.", sender: 'customer', senderName: 'Rahul Sharma', timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), read: true, type: 'text' },
    { id: 'm2', conversationId: '1', content: 'Hi Rahul! Let me check your order status for you. Could you please provide your order number?', sender: 'admin', senderName: 'Support Team', timestamp: new Date(Date.now() - 1.5 * 3600000).toISOString(), read: true, type: 'text' },
    { id: 'm3', conversationId: '1', content: 'Order #WEL-2024-001234', sender: 'customer', senderName: 'Rahul Sharma', timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), read: true, type: 'text' },
    { id: 'm4', conversationId: '1', content: 'I found your order. It has been shipped via BlueDart and will be delivered by tomorrow. Tracking ID: BD123456789', sender: 'admin', senderName: 'Support Team', timestamp: new Date(Date.now() - 30 * 60000).toISOString(), read: true, type: 'text' },
    { id: 'm5', conversationId: '1', content: 'When will my order be delivered?', sender: 'customer', senderName: 'Rahul Sharma', timestamp: new Date(Date.now() - 5 * 60000).toISOString(), read: false, type: 'text' },
  ],
  '2': [
    { id: 'm6', conversationId: '2', content: 'I received my order in excellent condition. Thank you!', sender: 'customer', senderName: 'Priya Patel', timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), read: true, type: 'text' },
    { id: 'm7', conversationId: '2', content: "We're glad to hear that, Priya! Thank you for shopping with us. Feel free to reach out if you need anything.", sender: 'admin', senderName: 'Support Team', timestamp: new Date(Date.now() - 45 * 60000).toISOString(), read: true, type: 'text' },
    { id: 'm8', conversationId: '2', content: 'Thank you for the quick response!', sender: 'customer', senderName: 'Priya Patel', timestamp: new Date(Date.now() - 30 * 60000).toISOString(), read: true, type: 'text' },
  ],
};

const getStatusBadgeVariant = (status: string): 'forest' | 'gold' | 'muted' => {
  if (status === 'active') return 'forest';
  if (status === 'pending') return 'gold';
  return 'muted';
};

export default function ChatSupportPage() {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showDetails, setShowDetails] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedConversation) {
      setMessages(mockMessages[selectedConversation.id] || []);
      setConversations(prev =>
        prev.map(c => c.id === selectedConversation.id ? { ...c, unreadCount: 0 } : c)
      );
    }
  }, [selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const message: Message = {
      id: `m${Date.now()}`, conversationId: selectedConversation.id, content: newMessage,
      sender: 'admin', senderName: 'Support Team',
      timestamp: new Date().toISOString(), read: true, type: 'text',
    };

    setMessages([...messages, message]);
    setNewMessage('');

    setConversations(prev =>
      prev.map(c =>
        c.id === selectedConversation.id
          ? { ...c, lastMessage: newMessage, lastMessageTime: new Date().toISOString() }
          : c
      )
    );
  };

  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversations(prev => prev.map(c => (c.id === id ? { ...c, starred: !c.starred } : c)));
  };

  const updateStatus = (status: Conversation['status']) => {
    if (!selectedConversation) return;
    setConversations(prev => prev.map(c => (c.id === selectedConversation.id ? { ...c, status } : c)));
    setSelectedConversation({ ...selectedConversation, status });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Chat Support</h1>
          <p className="font-sans text-stone mt-1">
            {totalUnread > 0 ? `${totalUnread} unread messages` : 'All messages read'}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setConversations(mockConversations)}
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 bg-white border border-border rounded-card overflow-hidden flex">
        {/* Conversations List */}
        <div className={`w-full md:w-80 lg:w-96 border-r border-border flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-border space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-sm text-charcoal placeholder:text-muted"
              />
            </div>
            <div className="flex items-center gap-1">
              {['all', 'active', 'pending', 'resolved'].map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg font-sans text-xs font-medium capitalize transition-colors ${
                    statusFilter === status
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-50 text-stone hover:bg-zinc-900/10'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted" />
                <p className="font-sans text-stone font-medium">No conversations</p>
                <p className="font-sans text-sm text-muted mt-1">New messages will appear here</p>
              </div>
            ) : (
              filteredConversations.map(conversation => (
                <button
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`w-full p-4 flex items-start gap-3 border-b border-border hover:bg-zinc-50/50 transition-colors text-left ${
                    selectedConversation?.id === conversation.id ? 'bg-zinc-900/5' : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 bg-zinc-900/10 rounded-full flex items-center justify-center text-zinc-800 font-sans font-semibold">
                      {conversation.customerName.charAt(0)}
                    </div>
                    {conversation.status === 'active' && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-zinc-900 border-2 border-white rounded-full" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-sans font-semibold text-charcoal truncate">
                        {conversation.customerName}
                      </span>
                      <span className="font-sans text-xs text-stone flex-shrink-0">
                        {formatTime(conversation.lastMessageTime)}
                      </span>
                    </div>
                    <p className="font-sans text-sm text-stone truncate mt-0.5">
                      {conversation.lastMessage}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <Badge variant={getStatusBadgeVariant(conversation.status)}>
                        {conversation.status}
                      </Badge>
                      <div className="flex items-center gap-2">
                        {conversation.unreadCount > 0 && (
                          <span className="w-5 h-5 bg-zinc-900 text-white font-sans text-xs font-bold rounded-full flex items-center justify-center">
                            {conversation.unreadCount}
                          </span>
                        )}
                        <button onClick={(e) => toggleStar(conversation.id, e)} className="p-1 hover:bg-zinc-50 rounded">
                          {conversation.starred ? (
                            <Star className="w-4 h-4 text-indigo-700 fill-gold-dark" />
                          ) : (
                            <StarOff className="w-4 h-4 text-stone" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        {selectedConversation ? (
          <div className="flex-1 flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 hover:bg-zinc-50 rounded-lg"
                >
                  <ChevronDown className="w-5 h-5 rotate-90 text-stone" />
                </button>
                <div className="w-10 h-10 bg-zinc-900/10 rounded-full flex items-center justify-center text-zinc-800 font-sans font-semibold">
                  {selectedConversation.customerName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-sans font-semibold text-charcoal">{selectedConversation.customerName}</h3>
                  <p className="font-sans text-xs text-stone">{selectedConversation.customerEmail}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedConversation.status}
                  onChange={(e) => updateStatus(e.target.value as Conversation['status'])}
                  className="px-3 py-1.5 rounded-lg font-sans text-sm font-medium border border-border bg-white text-charcoal cursor-pointer focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="p-2 hover:bg-zinc-50 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5 text-stone" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50">
              {messages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] ${message.sender === 'admin' ? 'order-1' : ''}`}>
                    <div
                      className={`px-4 py-3 rounded-2xl font-sans text-sm ${
                        message.sender === 'admin'
                          ? 'bg-zinc-900 text-white rounded-br-md'
                          : 'bg-white border border-border text-charcoal rounded-bl-md shadow-sm'
                      }`}
                    >
                      {message.content}
                    </div>
                    <div className={`flex items-center gap-1 mt-1 ${message.sender === 'admin' ? 'justify-end' : ''}`}>
                      <span className="font-sans text-xs text-stone">{formatTime(message.timestamp)}</span>
                      {message.sender === 'admin' && (
                        message.read ? (
                          <CheckCheck className="w-3 h-3 text-zinc-800" />
                        ) : (
                          <Check className="w-3 h-3 text-stone" />
                        )
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-white">
              <div className="flex items-center gap-3">
                <button className="p-2 text-stone hover:text-charcoal hover:bg-zinc-50 rounded-lg transition-colors">
                  <Paperclip className="w-5 h-5" />
                </button>
                <button className="p-2 text-stone hover:text-charcoal hover:bg-zinc-50 rounded-lg transition-colors">
                  <ImageIcon className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="p-2.5 bg-zinc-900 text-white rounded-lg hover:bg-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-4 mt-3">
                <button className="font-sans text-xs text-stone hover:text-zinc-800 transition-colors">
                  Quick Reply: Order Status
                </button>
                <button className="font-sans text-xs text-stone hover:text-zinc-800 transition-colors">
                  Quick Reply: Shipping Info
                </button>
                <button className="font-sans text-xs text-stone hover:text-zinc-800 transition-colors">
                  Quick Reply: Return Policy
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 hidden md:flex items-center justify-center bg-zinc-50">
            <div className="text-center">
              <div className="w-20 h-20 bg-white border border-border rounded-card flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-10 h-10 text-stone" />
              </div>
              <h3 className="font-serif font-semibold text-charcoal mb-2">Select a conversation</h3>
              <p className="font-sans text-stone text-sm">Choose a conversation from the list to start chatting</p>
            </div>
          </div>
        )}

        {/* Customer Details Sidebar */}
        {selectedConversation && showDetails && (
          <div className="w-80 border-l border-border bg-white overflow-y-auto hidden lg:block">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-sans font-semibold text-charcoal">Customer Details</h3>
                <button onClick={() => setShowDetails(false)} className="p-1 hover:bg-zinc-50 rounded transition-colors">
                  <X className="w-5 h-5 text-stone" />
                </button>
              </div>

              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-zinc-900/10 rounded-full flex items-center justify-center text-zinc-800 font-serif text-2xl font-bold mx-auto mb-3">
                  {selectedConversation.customerName.charAt(0)}
                </div>
                <h4 className="font-sans font-semibold text-charcoal">{selectedConversation.customerName}</h4>
                <p className="font-sans text-sm text-stone">{selectedConversation.customerEmail}</p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-lg">
                  <Mail className="w-5 h-5 text-stone" />
                  <div>
                    <p className="font-sans text-xs text-stone">Email</p>
                    <p className="font-sans text-sm font-medium text-charcoal">{selectedConversation.customerEmail}</p>
                  </div>
                </div>
                {selectedConversation.customerPhone && (
                  <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-lg">
                    <Phone className="w-5 h-5 text-stone" />
                    <div>
                      <p className="font-sans text-xs text-stone">Phone</p>
                      <p className="font-sans text-sm font-medium text-charcoal">{selectedConversation.customerPhone}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Button variant="primary" size="sm" className="w-full">
                  View Customer Profile
                </Button>
                <Button variant="secondary" size="sm" className="w-full">
                  View Orders
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => updateStatus('resolved')}
                >
                  <Archive className="w-4 h-4" />
                  Mark as Resolved
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
