'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, Trash2, AlertTriangle, Save, RefreshCw } from 'lucide-react';

export default function AdminSettingsPage() {
  const [threshold, setThreshold] = useState('50');
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState('');

  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(d => {
      if (d.wasteThreshold) setThreshold(d.wasteThreshold);
    });
  }, []);

  const saveSettings = async () => {
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wasteThreshold: threshold }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const resetAllData = async () => {
    if (confirmReset !== 'RESET') return;
    setResetting(true);
    await fetch('/api/admin/reset', { method: 'POST' });
    setResetting(false);
    setConfirmReset('');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">System configuration and data management</p>
      </div>

      {/* Alert threshold */}
      <Card className="shadow-sm">
        <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5 text-muted-foreground" /> Alert Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div>
            <label className="text-sm font-semibold text-foreground block mb-1">Waste Alert Threshold (units)</label>
            <p className="text-xs text-muted-foreground mb-4">Email alerts fire when predicted waste exceeds this value</p>
            <div className="flex gap-3">
              <Input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="max-w-[160px] bg-background"
              />
              <Button onClick={saveSettings} variant="secondary" className="shadow-sm">
                {saved ? <span className="flex items-center gap-2 text-green-500 font-medium">✓ Saved</span> : <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save</span>}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ML Service */}
      <Card className="shadow-sm">
        <CardHeader><CardTitle className="flex items-center gap-2"><RefreshCw className="w-5 h-5 text-muted-foreground" /> ML Service</CardTitle></CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 border border-border rounded-xl">
            <div>
              <p className="text-sm font-semibold text-foreground">ML Service Status</p>
              <p className="text-xs text-muted-foreground mt-0.5">http://localhost:8000</p>
            </div>
            <MLHealthCheck />
          </div>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-destructive/30 shadow-sm">
        <CardHeader><CardTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="w-5 h-5" /> Danger Zone</CardTitle></CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-5">
            <h3 className="font-semibold text-destructive tracking-tight mb-2">Reset All Data</h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              Permanently deletes all food logs and predictions from the database. This cannot be undone.
            </p>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-2 uppercase tracking-wider">Type <strong className="text-foreground">RESET</strong> to confirm</label>
                <Input
                  placeholder="RESET"
                  value={confirmReset}
                  onChange={(e) => setConfirmReset(e.target.value)}
                  className="max-w-[200px] border-destructive/30 bg-background/50 focus-visible:ring-destructive"
                />
              </div>
              <Button
                variant="destructive"
                disabled={confirmReset !== 'RESET' || resetting}
                onClick={resetAllData}
                className="shadow-sm font-medium"
              >
                {resetting ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> Resetting...</span>
                ) : (
                  <span className="flex items-center gap-2"><Trash2 className="w-4 h-4" /> Reset All Data</span>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MLHealthCheck() {
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/ml-health');
      setStatus(res.ok ? 'ok' : 'error');
    } catch {
      setStatus('error');
    }
    setChecking(false);
  };

  return (
    <div className="flex items-center gap-3">
      {status === 'ok' && <span className="text-xs font-medium text-green-500 flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 rounded-full"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Online</span>}
      {status === 'error' && <span className="text-xs font-medium text-destructive flex items-center gap-1.5 px-2.5 py-1 bg-destructive/10 rounded-full"><span className="w-1.5 h-1.5 bg-destructive rounded-full" /> Offline</span>}
      <Button variant="outline" size="sm" onClick={check} disabled={checking} className="shadow-sm">
        {checking ? 'Checking...' : 'Check Status'}
      </Button>
    </div>
  );
}
