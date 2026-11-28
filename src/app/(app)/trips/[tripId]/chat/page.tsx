'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button, getButtonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Send, Sparkles, CheckCircle2, XCircle, Key, Lightbulb } from 'lucide-react';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripModulePage } from '@/components/layout/TripModuleLayout';

export default function ChatPage() {
  const params = useParams();
  const tripId = (params?.tripId as string) || '';

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const [loading, setLoading] = React.useState(true);
  const [sending, setSending] = React.useState(false);
  const [hasKey, setHasKey] = React.useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [messages, setMessages] = React.useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pendingActions, setPendingActions] = React.useState<any[]>([]);
  const [inputMsg, setInputMsg] = React.useState('');

  const fetchChat = React.useCallback(async () => {
    try {
      setLoading(true);
      const [keyRes, chatRes] = await Promise.all([
        fetch('/api/v1/settings/ai/key'),
        fetch(`/api/v1/trips/${encodeURIComponent(tripId)}/chat`),
      ]);

      if (keyRes.ok) {
        const keyJson = await keyRes.json().catch(() => null);
        setHasKey(keyJson?.data?.hasKey || false);
      }

      if (chatRes.ok) {
        const json = await chatRes.json().catch(() => null);
        setMessages(json?.data?.messages || []);
        setPendingActions(json?.data?.pendingActions || []);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  React.useEffect(() => {
    fetchChat();
  }, [fetchChat]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim() || sending) return;

    try {
      setSending(true);
      setInputMsg('');

      const res = await fetch(`/api/v1/trips/${tripId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      if (res.ok) fetchChat();
    } catch {
      // Ignore
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage();
  };

  const handleApproveProposal = async (actionId: string) => {
    try {
      const res = await fetch(`/api/v1/actions/${actionId}/approve`, { method: 'POST' });
      if (res.ok) fetchChat();
    } catch {
      // Ignore
    }
  };

  const handleRejectProposal = async (actionId: string) => {
    try {
      const res = await fetch(`/api/v1/actions/${actionId}/reject`, { method: 'POST' });
      if (res.ok) fetchChat();
    } catch {
      // Ignore
    }
  };

  const starterChips = [
    'Top 5 cozy cafes in Myeongdong',
    'What to pack for Pyeongchang in winter',
    'Draft a 3-day Seoul winter itinerary',
    'Best halal / Muslim-friendly restaurants in Seoul',
  ];

  return (
    <TripModulePage className="h-[calc(100vh-140px)] min-h-[450px] flex flex-col">
      {/* Banner */}
      <TripModuleHeader
        title="Ask Dubu"
        subtitle="Grounded Korea winter recommendations"
        icon="/illustrations/features/feature-ai.svg"
        backHref={`/trips/${tripId}/overview`}
        backLabel="Back to trip overview"
        className="flex-shrink-0"
        actions={
          <Link href="/settings/ai" className={getButtonClassName({ variant: 'outline', size: 'sm' })}>
            <Key size={16} aria-hidden="true" />
            <span>AI settings</span>
          </Link>
        }
      />

      {!hasKey && (
        <Card variant="surface" className="p-3 bg-amber-50 border-amber-200 flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-amber-900 font-semibold">No BYOK Gemini key connected. Fallback rules active.</p>
          <Link href="/settings/ai" className={getButtonClassName({ variant: 'secondary', size: 'sm' })}>
            <Key size={16} aria-hidden="true" />
            <span>Add AI key</span>
          </Link>
        </Card>
      )}

      {pendingActions.map((act) => (
        <Card key={act.id} variant="surface" className="p-3 border-2 border-primary/60 bg-lilac/10 space-y-2 flex-shrink-0">
          <div className="flex items-center space-x-2">
            <Sparkles size={16} className="text-primary flex-shrink-0" />
            <h3 className="text-xs font-extrabold text-ink">Pending AI Proposal</h3>
          </div>
          <p className="text-xs font-semibold text-ink/80">Dubu proposed changes for your trip. Review and choose action:</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button size="sm" variant="danger" onClick={() => handleRejectProposal(act.id)} leadingIcon={<XCircle size={16} />}>
              Reject proposal
            </Button>
            <Button size="sm" onClick={() => handleApproveProposal(act.id)} leadingIcon={<CheckCircle2 size={16} />}>
              Approve proposal
            </Button>
          </div>
        </Card>
      ))}

      {/* Main Chat Scroll Box */}
      <div className="flex-1 min-h-[250px] overflow-y-auto p-3 border border-lilac/50 rounded-2xl bg-surface/60 space-y-3">
        {loading ? (
          <div className="py-12 flex justify-center items-center">
            <LoadingSpinner label="Loading conversation..." />
          </div>
        ) : messages.length === 0 ? (
          <div className="py-6 text-center space-y-4 max-w-md mx-auto">
            <Image src="/mascots/dubu/dubu-avatar.svg" alt="Dubu" width={64} height={64} className="mx-auto w-16 h-16 object-contain" />
            <div>
              <h2 className="text-sm font-extrabold text-ink">Say hello to Dubu!</h2>
              <p className="text-xs font-medium text-ink/80 mt-1">Ask anything about Korea winter travel, cafe spots, or itinerary planning.</p>
            </div>

            {/* Starter Suggestion Chips */}
            <div className="pt-2 text-left space-y-2">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-ink/80 px-1">
                <Lightbulb size={14} className="text-primary" />
                <span>Try asking:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {starterChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSendMessage(chip)}
                    className="text-left text-xs font-semibold text-primary bg-lilac/40 hover:bg-primary hover:text-white border border-lilac/80 px-3 py-1.5 rounded-xl transition-all shadow-sm"
                  >
                    "{chip}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 text-xs leading-relaxed font-medium shadow-sm ${m.role === 'user' ? 'bg-primary text-white font-semibold' : 'bg-surface border border-lilac/60 text-ink'}`}>
                  {m.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleFormSubmit} className="flex space-x-2 pt-1 flex-shrink-0">
        <Input
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          placeholder="Ask Dubu anything about your trip..."
          disabled={sending}
          className="flex-1 text-xs font-semibold"
        />
        <Button
          type="submit"
          size="sm"
          isLoading={sending}
          loadingLabel="Sending..."
          disabled={sending || !inputMsg.trim()}
          aria-label="Send message"
          leadingIcon={<Send size={16} />}
        />
      </form>
    </TripModulePage>
  );
}


