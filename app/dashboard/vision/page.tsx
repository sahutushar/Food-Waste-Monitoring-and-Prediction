'use client';

import { useState, useRef } from 'react';
import { Brain, Upload, Scan, AlertCircle, X, Camera } from 'lucide-react';

type VisionResult = {
  foodType: string;
  confidence: number;
  wasteLevel: string;
  wasteRange: string;
  avgWastePct: number;
  recommendation: string;
  top3: { label: string; confidence: number }[];
  modelUsed: string;
};

export default function VisionPage() {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) { setError('Image must be under 4MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { setImage(reader.result as string); setResult(null); setError(''); };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true); setError(''); setResult(null);

    // Resize to 400px max
    const resized = await new Promise<string>((resolve) => {
      const el = document.createElement('img');
      el.onload = () => {
        const MAX = 400;
        const r = Math.min(1, MAX / Math.max(el.naturalWidth, el.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(el.naturalWidth * r);
        c.height = Math.round(el.naturalHeight * r);
        c.getContext('2d')!.drawImage(el, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      el.onerror = () => resolve(image);
      el.src = image;
    });

    try {
      const res = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: resized }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError(data?.error ?? `Error ${res.status}`);
    } catch (e: any) {
      setError(e?.message ?? 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Computer Vision</h1>
        <p className="text-muted-foreground text-sm mt-1">Upload a food image — MobileNetV2 identifies the dish and predicts waste level.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><Camera className="w-4 h-4" /> Image Input</h2>

          {image ? (
            <div className="relative rounded-xl overflow-hidden border border-border bg-secondary">
              <img src={image} alt="Food" className="w-full max-h-64 object-contain" />
              <button onClick={() => { setImage(null); setResult(null); setError(''); }}
                className="absolute top-2 right-2 bg-background border border-border rounded-md p-1 hover:bg-secondary">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-border rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all">
              <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium">Click to upload image</p>
              <p className="text-xs text-muted-foreground mt-1">PNG or JPG, max 4MB</p>
            </div>
          )}

          <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={handleFile} />

          {error && (
            <div className="flex items-start gap-2 text-red-400 text-sm bg-red-600/10 border border-red-500/20 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /><span>{error}</span>
            </div>
          )}

          <button onClick={analyze} disabled={!image || loading}
            className="w-full h-10 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
              : <><Scan className="w-4 h-4" /> Analyze Image</>}
          </button>
          <p className="text-xs text-muted-foreground text-center">34 food classes: pizza, burger, samosa, idli, dosa, curry and more</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold mb-4">Analysis Result</h2>
          {result ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-secondary rounded-xl p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">Detected Food</p>
                  <p className="text-xl font-bold capitalize">{result.foodType.replace(/_/g, ' ')}</p>
                </div>
                <div className="bg-secondary rounded-xl p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">Waste Level</p>
                  <p className={`text-xl font-bold ${result.wasteLevel === 'High' ? 'text-red-400' : result.wasteLevel === 'Low' ? 'text-green-400' : 'text-orange-400'}`}>
                    {result.wasteLevel}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{result.wasteRange}</p>
                </div>
              </div>

              <div className="bg-secondary border border-border rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <p className="text-xs text-muted-foreground">Model Confidence</p>
                  <p className="text-sm font-medium">{result.confidence}%</p>
                </div>
                <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${result.confidence > 70 ? 'bg-green-500' : result.confidence > 40 ? 'bg-yellow-500' : 'bg-destructive'}`}
                    style={{ width: `${result.confidence}%` }} />
                </div>
              </div>

              <div className="bg-secondary border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">Typical Waste for this Item</p>
                <p className="text-2xl font-bold text-orange-500">{result.avgWastePct}%</p>
                <p className="text-xs text-muted-foreground">Range: {result.wasteRange}</p>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                <p className="text-xs text-blue-500 font-semibold mb-1">Recommendation</p>
                <p className="text-sm">{result.recommendation}</p>
              </div>

              {result.top3?.length > 0 && (
                <div className="bg-secondary border border-border rounded-xl p-4">
                  <p className="text-xs text-muted-foreground font-semibold mb-3">Top Predictions</p>
                  <div className="space-y-2">
                    {result.top3.map((p, i) => (
                      <div key={p.label} className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                        <span className="text-sm flex-1 capitalize">{p.label.replace(/_/g, ' ')}</span>
                        <div className="w-24 h-1.5 bg-background rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${p.confidence}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground w-12 text-right">{p.confidence.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
                <Brain className="w-3.5 h-3.5" /> {result.modelUsed}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-3">
              <Scan className="w-12 h-12 opacity-20" />
              <p className="text-sm">Upload an image and click Analyze</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
