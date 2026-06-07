'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Upload, Scan, AlertCircle, Brain, RefreshCw, X } from 'lucide-react';

type VisionResult = {
  foodType: string;
  confidence: number;
  wasteLevel: 'Low' | 'Medium' | 'High';
  wasteRange: string;
  avgWastePct: number;
  recommendation: string;
  top3: { label: string; confidence: number }[];
  modelUsed: string;
};

const LEVEL_STYLE = {
  High:   'text-red-400 bg-red-600/10 border-red-500/20',
  Medium: 'text-orange-400 bg-orange-600/10 border-orange-500/20',
  Low:    'text-green-400 bg-green-600/10 border-green-500/20',
};

export default function VisionPage() {
  const [image, setImage]   = useState<string | null>(null);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [mode, setMode]     = useState<'upload' | 'camera'>('upload');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  // Stop camera stream when component unmounts
  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  // Assign stream to video element when it renders
  useEffect(() => {
    if (mode === 'camera' && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [mode, stream]);

  const startCamera = async () => {
    setError('');
    setImage(null);
    setResult(null);
    setMode('camera');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
    } catch (err) {
      console.error(err);
      setError('Could not access camera. Please allow camera permissions.');
      setMode('upload');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        setImage(canvas.toDataURL('image/jpeg'));
        stopCamera();
      }
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setImage(reader.result as string); setResult(null); setError(''); setMode('upload'); };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true); setError('');
    const res = await fetch('/api/vision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image }),
    });
    if (res.ok) {
      setResult(await res.json());
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error ?? 'Analysis failed. Is the ML service running?');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Computer Vision</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Capture or upload a food image — AI identifies the dish and predicts waste level.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2"><Camera className="w-5 h-5" /> Image Input</span>
              {mode === 'camera' && stream && (
                <Button variant="ghost" size="sm" onClick={() => { stopCamera(); setMode('upload'); }} className="h-8 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4 mr-2" /> Cancel
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Input Area */}
            {mode === 'camera' && stream ? (
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-border">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                  <Button onClick={capturePhoto} className="rounded-full w-14 h-14 bg-white/20 hover:bg-white/40 border-4 border-white backdrop-blur-sm p-0 shadow-lg" />
                </div>
              </div>
            ) : image ? (
              <div className="relative rounded-xl overflow-hidden bg-secondary border border-border">
                <img src={image} alt="Food" className="max-h-64 mx-auto object-cover" />
                <div className="absolute top-2 right-2 flex gap-2">
                  <Button size="icon" variant="secondary" onClick={() => setImage(null)} className="h-8 w-8 shadow-sm">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div 
                  onClick={startCamera}
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center min-h-[200px]"
                >
                  <Camera className="w-10 h-10 text-muted-foreground mb-3" />
                  <p className="text-sm font-medium">Use Camera</p>
                  <p className="text-xs text-muted-foreground mt-1">Take a live photo</p>
                </div>
                <div 
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center min-h-[200px]"
                >
                  <Upload className="w-10 h-10 text-muted-foreground mb-3" />
                  <p className="text-sm font-medium">Upload File</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10 MB</p>
                </div>
              </div>
            )}
            
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-600/10 border border-red-500/20 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <Button onClick={analyze} disabled={!image || loading} className="w-full">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing with MobileNetV2...
                </span>
              ) : (
                <span className="flex items-center gap-2"><Scan className="w-4 h-4" /> Analyze Image</span>
              )}
            </Button>

            {/* Supported classes hint */}
            <p className="text-xs text-muted-foreground text-center">
              Supports 34 food classes: pizza, burger, biryani, samosa, idli, dosa, curry and more
            </p>
          </CardContent>
        </Card>

        {/* Result */}
        <Card>
          <CardHeader><CardTitle>Analysis Result</CardTitle></CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                {/* Food type + confidence */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-secondary rounded-xl p-4 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Detected Food</p>
                    <p className="text-xl font-bold text-foreground capitalize">
                      {result.foodType.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <div className={`rounded-xl p-4 border ${LEVEL_STYLE[result.wasteLevel]}`}>
                    <p className="text-xs text-gray-400 mb-1">Waste Level</p>
                    <p className="text-xl font-bold">{result.wasteLevel}</p>
                    <p className="text-xs mt-0.5 opacity-70">{result.wasteRange}</p>
                  </div>
                </div>

                {/* Confidence bar */}
                <div className="bg-secondary border border-border rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs text-muted-foreground">Model Confidence</p>
                    <p className="text-sm font-medium text-foreground">{result.confidence}%</p>
                  </div>
                  <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${result.confidence > 70 ? 'bg-green-500' : result.confidence > 40 ? 'bg-yellow-500' : 'bg-destructive'}`}
                      style={{ width: `${result.confidence}%` }}
                    />
                  </div>
                </div>

                {/* Avg waste % */}
                <div className="bg-secondary border border-border rounded-xl p-4">
                  <p className="text-xs text-muted-foreground mb-1">Typical Waste for this Item</p>
                  <p className="text-2xl font-bold text-orange-500">{result.avgWastePct}%</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Range: {result.wasteRange}</p>
                </div>

                {/* Recommendation */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                  <p className="text-xs text-blue-500 mb-1 font-semibold">Recommendation</p>
                  <p className="text-sm text-foreground">{result.recommendation}</p>
                </div>

                {/* Top-3 predictions */}
                {result.top3?.length > 0 && (
                  <div className="bg-secondary border border-border rounded-xl p-4">
                    <p className="text-xs text-muted-foreground mb-3 font-semibold">Top Predictions</p>
                    <div className="space-y-3">
                      {result.top3.map((p, i) => (
                        <div key={p.label} className="flex items-center gap-3">
                          <span className="text-xs font-mono text-muted-foreground w-4">{i + 1}</span>
                          <span className="text-sm text-foreground font-medium flex-1 capitalize">
                            {p.label.replace(/_/g, ' ')}
                          </span>
                          <div className="w-24 h-1.5 bg-background rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${p.confidence}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-muted-foreground w-10 text-right">{p.confidence.toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Model info */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 pt-4 border-t border-border">
                  <Brain className="w-3.5 h-3.5" />
                  <span>Powered by {result.modelUsed}</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
                <Scan className="w-12 h-12 opacity-20" />
                <p className="text-sm">Capture or upload an image to see results</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
