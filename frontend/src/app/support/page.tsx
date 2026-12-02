'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { Headphones, Plus, Package, CreditCard, Truck } from 'lucide-react';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface Ticket {
  id: string;
  ticketNumber: string;
  category: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  messages: { message: string; createdAt: string }[];
}

type BadgeVariant = 'forest' | 'gold' | 'muted' | 'destructive' | 'default' | 'success';

const statusConfig: Record<string, { variant: BadgeVariant; label: string }> = {
  OPEN:             { variant: 'default',     label: 'Open' },
  IN_PROGRESS:      { variant: 'gold',        label: 'In Progress' },
  WAITING_CUSTOMER: { variant: 'gold',        label: 'Awaiting Your Reply' },
  WAITING_ADMIN:    { variant: 'muted',       label: 'Awaiting Response' },
  RESOLVED:         { variant: 'forest',      label: 'Resolved' },
  CLOSED:           { variant: 'muted',       label: 'Closed' },
};

const categoryLabels: Record<string, string> = {
  ORDER_ISSUE:      'Order Issue',
  RETURN_REFUND:    'Return & Refund',
  PAYMENT_ISSUE:    'Payment',
  PRODUCT_INQUIRY:  'Product Inquiry',
  SHIPPING:         'Shipping',
  ACCOUNT:          'Account',
  GENERAL:          'General',
};

const quickHelp = [
  { label: 'Order Issue',     category: 'ORDER_ISSUE',    icon: Package },
  { label: 'Return & Refund', category: 'RETURN_REFUND',  icon: Headphones },
  { label: 'Payment',         category: 'PAYMENT_ISSUE',  icon: CreditCard },
  { label: 'Shipping',        category: 'SHIPPING',       icon: Truck },
];

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch('/api/v1/support/tickets', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setTickets(data.tickets);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 items-start">
          <AccountSidebar />

          <main className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="font-serif text-2xl text-charcoal font-semibold">Help & Support</h1>
                <p className="text-stone text-sm mt-1">Get help with your orders and account</p>
              </div>
              <Link href="/support/new">
                <Button size="sm">
                  <Plus size={15} />
                  New Ticket
                </Button>
              </Link>
            </div>

            {/* Quick Help */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {quickHelp.map(({ label, category, icon: Icon }) => (
                <Link
                  key={category}
                  href={`/support/new?category=${category}`}
                >
                  <Card hover className="p-4 text-center cursor-pointer">
                    <div className="w-10 h-10 bg-gold/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Icon size={18} className="text-gold-dark" />
                    </div>
                    <p className="font-sans text-xs font-medium text-charcoal">{label}</p>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Tickets */}
            <h2 className="font-sans font-semibold text-charcoal mb-4">Your Tickets</h2>

            {tickets.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Headphones size={32} className="text-gold" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mb-2">No support tickets</h3>
                <p className="text-stone text-sm mb-5">
                  Need help? Create a support ticket and we&apos;ll assist you.
                </p>
                <Link href="/support/new">
                  <Button>
                    <Plus size={15} />
                    Create Ticket
                  </Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-3">
                {tickets.map((ticket) => {
                  const config = statusConfig[ticket.status] ?? statusConfig.OPEN;
                  return (
                    <Link key={ticket.id} href={`/support/${ticket.id}`}>
                      <Card hover className="p-4 block">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="text-xs text-stone font-sans">#{ticket.ticketNumber}</span>
                              <Badge variant="muted">
                                {categoryLabels[ticket.category] || ticket.category}
                              </Badge>
                            </div>
                            <h3 className="font-sans font-medium text-charcoal truncate">{ticket.subject}</h3>
                            {ticket.messages?.[0] && (
                              <p className="text-xs text-stone mt-1 line-clamp-1">
                                {ticket.messages[0].message}
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <Badge variant={config.variant}>{config.label}</Badge>
                            <p className="text-xs text-stone mt-2">
                              {new Date(ticket.updatedAt).toLocaleDateString('en-IN', {
                                month: 'short', day: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
