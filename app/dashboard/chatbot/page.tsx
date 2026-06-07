'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
  'How can I reduce food waste?',
  'What are my most wasted items?',
  'Tips for better food planning',
  'How does the prediction work?',
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I\'m your FoodSense AI assistant. Ask me anything about food waste reduction, your data trends, or how to use the platform.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: msg }]);
    setLoading(true);

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg, history: messages }),
    });
    const data = await res.json();
    setMessages((m) => [...m, { role: 'assistant', content: data.reply ?? 'Sorry, I could not process that.' }]);
    setLoading(false);
  };

  return (
    <div className="space-y-4 h-[calc(100dvh-8rem)] sm:h-[calc(100vh-8rem)] flex flex-col pb-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Chatbot</h1>
        <p className="text-muted-foreground text-sm mt-1">Ask anything about food waste, trends, and recommendations</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden shadow-sm border-border">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 pt-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'assistant' ? 'bg-primary/10 border border-primary/20' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                {m.role === 'assistant' ? <Bot className="w-4 h-4 text-primary" /> : <User className="w-4 h-4 text-blue-500" />}
              </div>
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed border ${m.role === 'assistant' ? 'bg-secondary border-border text-foreground' : 'bg-blue-500/10 border-blue-500/20 text-foreground'}`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-secondary border border-border rounded-2xl px-4 py-3 flex gap-1.5 items-center">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </CardContent>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div className="px-4 pb-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="text-xs px-3 py-1.5 bg-secondary hover:bg-secondary/80 border border-border rounded-full text-muted-foreground hover:text-foreground transition-colors font-medium shadow-sm">
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="p-4 border-t border-border flex gap-2 bg-muted/10">
          <Input
            placeholder="Ask about food waste, trends, recommendations..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !loading && send()}
            disabled={loading}
            className="flex-1 bg-background"
          />
          <Button onClick={() => send()} disabled={loading || !input.trim()} size="icon" className="shadow-sm">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
