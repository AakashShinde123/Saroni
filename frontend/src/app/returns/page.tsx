'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { RotateCcw, Clock, CheckCircle, XCircle, Truck, Package } from 'lucide-react';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface ReturnRequest {
  id: string;
  returnNumber: string;
  status: string;
  reason: string;
  refundAmount: number;
  refundStatus: string;
  createdAt: string;
  order: { orderNumber: string; total: number };
  items: { name: string; quantity: number; price: number }[];
}

type BadgeVariant = 'forest' | 'gold' | 'muted' | 'destructive' | 'default' | 'success';

const statusConfig: Record<string, { variant: BadgeVariant; label: string; icon: typeof Clock }> = {
  PENDING:           { variant: 'gold',        label: 'Pending Review',    icon: Clock },
  APPROVED:          { variant: 'default',      label: 'Approved',          icon: CheckCircle },
  REJECTED:          { variant: 'destructive',  label: 'Rejected',          icon: XCircle },
  PICKUP_SCHEDULED:  { variant: 'default',      label: 'Pickup Scheduled',  icon: Truck },
  PICKED_UP:         { variant: 'default',      label: 'Picked Up',         icon: Truck },
  RECEIVED:          { variant: 'default',      label: 'Received',          icon: Package },
  INSPECTED:         { variant: 'default',      label: 'Inspected',         icon: Package },
  COMPLETED:         { variant: 'forest',       label: 'Completed',         icon: CheckCircle },
  CANCELLED:         { variant: 'muted',        label: 'Cancelled',         icon: XCircle },
};

export default function ReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchReturns(); }, []);

  const fetchReturns = async () => {
    try {
      const token = Cookies.get('accessToken');
      const res = await fetch('/api/v1/returns', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setReturns(data.returns);
    } catch (error) {
      console.error('Error fetching returns:', error);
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
                <h1 className="font-serif text-2xl text-charcoal font-semibold">My Returns</h1>
                <p className="text-stone text-sm mt-1">Track your return & refund requests</p>
              </div>
              <Link href="/orders">
                <Button variant="secondary" size="sm">
                  New Return Request
                </Button>
              </Link>
            </div>

            {returns.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <RotateCcw size={32} className="text-gold" />
                </div>
                <h2 className="font-serif text-lg font-semibold text-charcoal mb-2">No return requests</h2>
                <p className="text-stone text-sm mb-5">
                  You haven&apos;t made any return requests yet.
                  <br />To return an item, go to your delivered orders.
                </p>
                <Link href="/orders">
                  <Button variant="secondary">View Orders</Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-4">
                {returns.map((ret) => {
                  const config = statusConfig[ret.status] ?? statusConfig.PENDING;
                  const StatusIcon = config.icon;
                  return (
                    <Link key={ret.id} href={`/returns/${ret.id}`}>
                      <Card hover className="p-5 block">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-sans font-semibold text-charcoal">
                                Return #{ret.returnNumber}
                              </span>
                              <Badge variant={config.variant}>
                                <StatusIcon size={11} className="mr-0.5" />
                                {config.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-stone">Order #{ret.order.orderNumber}</p>
                            <p className="text-xs text-stone mt-0.5">
                              {new Date(ret.createdAt).toLocaleDateString('en-IN', {
                                year: 'numeric', month: 'short', day: 'numeric',
                              })}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs text-stone mb-1">
                              {ret.items.length} item{ret.items.length > 1 ? 's' : ''} &middot;{' '}
                              {ret.reason.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                            </p>
                            <p className="font-sans font-semibold text-charcoal">
                              Refund: ₹{Number(ret.refundAmount).toLocaleString('en-IN')}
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
