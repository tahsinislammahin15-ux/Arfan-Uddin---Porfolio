import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export interface ContactMessageRecord {
  id: string;
  name: string;
  phone: string;
  is_international?: boolean;
  message: string;
  service_interest?: string | null;
  status: 'new' | 'read' | 'archived';
  created_at: string;
}

interface MessagesTabProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const DEMO_MESSAGES: ContactMessageRecord[] = [
  {
    id: 'msg-1',
    name: 'Tanvir Hossain',
    phone: '01711223344',
    is_international: false,
    service_interest: 'Facebook Page Setup & Optimization',
    message: 'Hello, I have a new clothing shop page on Facebook. I need a complete setup and branding configuration.',
    status: 'new',
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'msg-2',
    name: 'Sarah Jenkins',
    phone: '+14155552671',
    is_international: true,
    service_interest: 'Social Media Ads & Campaign Management',
    message: 'Looking for an experienced Facebook ads manager to run targeted ad sets for our e-commerce brand.',
    status: 'read',
    created_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
  },
];

export function MessagesTab({ onNotify }: MessagesTabProps) {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'new' | 'read'>('all');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchMessages = async () => {
    setLoading(true);

    if (!isSupabaseConfigured || !supabase) {
      // Load from localStorage or default demo
      try {
        const local = localStorage.getItem('arfan_demo_admin_messages');
        if (local) {
          setMessages(JSON.parse(local));
        } else {
          setMessages(DEMO_MESSAGES);
          localStorage.setItem('arfan_demo_admin_messages', JSON.stringify(DEMO_MESSAGES));
        }
      } catch {
        setMessages(DEMO_MESSAGES);
      }
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        onNotify('error', `Failed to load messages: ${error.message}`);
        setMessages(DEMO_MESSAGES);
      } else {
        setMessages(data as ContactMessageRecord[]);
      }
    } catch {
      onNotify('error', 'Network error loading messages');
      setMessages(DEMO_MESSAGES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchMessages();
  }, []);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'new' ? 'read' : 'new';

    // Optimistic update
    setMessages((prev) => {
      const updated = prev.map((m) => (m.id === id ? { ...m, status: nextStatus as 'new' | 'read' } : m));
      try {
        localStorage.setItem('arfan_demo_admin_messages', JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('contact_messages')
        .update({ status: nextStatus })
        .eq('id', id);

      if (error) {
        onNotify('error', `Failed to update status: ${error.message}`);
        void fetchMessages();
        return;
      }
    }

    onNotify('success', `Message marked as ${nextStatus}`);
  };

  const deleteMessage = async (id: string) => {
    setMessages((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem('arfan_demo_admin_messages', JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });

    setConfirmDeleteId(null);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('contact_messages').delete().eq('id', id);
      if (error) {
        onNotify('error', `Failed to delete message: ${error.message}`);
        void fetchMessages();
        return;
      }
    }

    onNotify('success', 'Message deleted successfully');
  };

  const exportToCSV = () => {
    if (messages.length === 0) {
      onNotify('info', 'No messages to export');
      return;
    }

    const headers = ['Date', 'Name', 'Phone', 'Type', 'Service Interest', 'Status', 'Message'];
    const rows = messages.map((m) => [
      `"${new Date(m.created_at).toLocaleString()}"`,
      `"${m.name.replace(/"/g, '""')}"`,
      `"${m.phone}"`,
      `"${m.is_international ? 'International' : 'Bangladesh'}"`,
      `"${(m.service_interest || 'General').replace(/"/g, '""')}"`,
      `"${m.status}"`,
      `"${m.message.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `arfan-digital-zone-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onNotify('success', 'CSV exported successfully');
  };

  // Filter and search
  const filteredMessages = messages.filter((m) => {
    if (filter === 'new' && m.status !== 'new') return false;
    if (filter === 'read' && m.status !== 'read') return false;
    if (search.trim()) {
      const term = search.toLowerCase();
      const matchName = m.name.toLowerCase().includes(term);
      const matchPhone = m.phone.toLowerCase().includes(term);
      const matchText = m.message.toLowerCase().includes(term);
      const matchService = m.service_interest?.toLowerCase().includes(term) ?? false;
      return matchName || matchPhone || matchText || matchService;
    }
    return true;
  });

  const newCount = messages.filter((m) => m.status === 'new').length;

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Contact Inquiries & Leads</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Total {messages.length} inquiries ({newCount} unread)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchMessages}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-surface-border bg-surface-card px-3.5 py-2 text-xs font-semibold text-navy-900 shadow-sm hover:bg-surface-muted"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={exportToCSV}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-soft px-3.5 py-2 text-xs font-semibold text-navy-950 shadow-sm hover:bg-gold-500/20"
          >
            <Download className="h-3.5 w-3.5 text-gold-text" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Status Filters */}
        <div className="flex rounded-lg border border-surface-border bg-surface-bg p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[40px] rounded-md px-3.5 py-2 transition-all ${
              filter === 'all' ? 'bg-navy-950 text-white shadow-sm' : 'text-text-muted hover:text-navy-900'
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('new')}
            className={`min-h-[40px] rounded-md px-3.5 py-2 transition-all ${
              filter === 'new' ? 'bg-navy-950 text-white shadow-sm' : 'text-text-muted hover:text-navy-900'
            }`}
          >
            New ({newCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('read')}
            className={`min-h-[40px] rounded-md px-3.5 py-2 transition-all ${
              filter === 'read' ? 'bg-navy-950 text-white shadow-sm' : 'text-text-muted hover:text-navy-900'
            }`}
          >
            Read ({messages.length - newCount})
          </button>
        </div>

        {/* Search input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, phone, or message..."
            className="min-h-[44px] w-full rounded-lg border border-surface-border bg-surface-card pl-9 pr-3 text-xs text-text-primary placeholder:text-text-muted focus:border-navy-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="rounded-xl border border-surface-border bg-surface-card p-12 text-center text-xs text-text-muted">
          Loading messages...
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="rounded-xl border border-surface-border bg-surface-card p-12 text-center text-xs text-text-muted">
          <MessageSquare className="mx-auto h-8 w-8 text-slate-300 mb-2" />
          <p className="font-semibold text-navy-900">No inquiries found</p>
          <p className="mt-1">Inquiries submitted via the Contact page will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-5 transition-all ${
                msg.status === 'new'
                  ? 'border-gold-500/40 bg-gold-soft/20 shadow-sm'
                  : 'border-surface-border bg-surface-card'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        msg.status === 'new'
                          ? 'border border-gold-500/40 bg-gold-soft text-gold-text'
                          : 'border border-surface-border bg-surface-muted text-text-muted'
                      }`}
                    >
                      {msg.status === 'new' ? 'New Lead' : 'Read'}
                    </span>

                    <h3 className="text-sm font-bold text-navy-900">{msg.name}</h3>

                    {msg.service_interest ? (
                      <span className="rounded bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-navy-900 border border-surface-border">
                        {msg.service_interest}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-text-muted">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-navy-900 font-semibold">
                      <Phone className="h-3.5 w-3.5 text-gold-text" />
                      {msg.phone}
                    </span>
                    <span>{msg.is_international ? 'International' : 'Bangladesh'}</span>
                    <span>{new Date(msg.created_at).toLocaleString()}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleStatus(msg.id, msg.status)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-surface-border bg-surface-card px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-surface-muted"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{msg.status === 'new' ? 'Mark Read' : 'Mark New'}</span>
                  </button>

                  {confirmDeleteId === msg.id ? (
                    <div className="flex items-center gap-1.5 bg-red-50 p-1 rounded-md border border-red-200">
                      <span className="text-[11px] font-semibold text-red-700 px-1">Delete?</span>
                      <button
                        type="button"
                        onClick={() => deleteMessage(msg.id)}
                        className="min-h-[36px] rounded bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] rounded bg-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(msg.id)}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-surface-border text-slate-400 hover:text-red-600 hover:border-red-300"
                      aria-label="Delete message"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3.5 rounded-lg border border-surface-border bg-surface-bg p-3.5 text-xs sm:text-sm leading-relaxed text-text-primary whitespace-pre-wrap">
                {msg.message}
              </div>

              {/* Direct response action button */}
              <div className="mt-3 flex items-center gap-3 text-xs">
                <a
                  href={`tel:${msg.phone.replace(/[\s-]/g, '')}`}
                  className="font-semibold text-navy-900 hover:text-gold-text inline-flex items-center gap-1"
                >
                  <Phone className="h-3 w-3 text-gold-text" />
                  <span>Call {msg.phone}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
