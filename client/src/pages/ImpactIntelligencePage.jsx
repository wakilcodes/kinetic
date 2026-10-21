import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { runAIImpactAnalysis } from '../services/api.js';
import IntelligenceSidebar from '../components/IntelligenceSidebar.jsx';
import { Sparkles, Send, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function ImpactIntelligencePage() {
  const location = useLocation();
  const initialData = location.state?.event || location.state?.newsItem || null;

  const [inputTitle, setInputTitle] = useState(
    initialData?.title || 'United CEO Scott Kirby Says US National Wealth Tax Seems Fair'
  );
  const [inputText, setInputText] = useState(
    initialData?.details || initialData?.summary || 'Airlines chief executive indicates targeted wealth brackets could assist fiscal consolidation without chilling entrepreneurial capital expenditure in commercial aerospace.'
  );

  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const executeAnalysis = async (titleToRun, textToRun) => {
    setLoading(true);
    try {
      const res = await runAIImpactAnalysis({
        title: titleToRun || inputTitle,
        text: textToRun || inputText
      });
      setAnalysisResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeAnalysis(inputTitle, inputText);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 className="bloomberg-section-title">Macro Intelligence AI</h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Real-time macroeconomic impact quantification & 11-point structured scenario engine
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '36px',
        alignItems: 'start'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Input Card */}
          <div style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '20px',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <label style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              HEADLINE OR POLICY COMMUNIQUE TO ANALYZE
            </label>
            <input
              type="text"
              value={inputTitle}
              onChange={(e) => setInputTitle(e.target.value)}
              style={{ fontSize: '14px', fontWeight: 700 }}
            />

            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ fontSize: '12px' }}
            />

            <button
              onClick={() => executeAnalysis(inputTitle, inputText)}
              disabled={loading}
              className="btn-pill-black"
              style={{ width: 'fit-content', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              {loading ? <RefreshCw size={12} className="spin" /> : <Sparkles size={12} />}
              <span>{loading ? 'Synthesizing...' : 'Synthesize 11-Point Intelligence'}</span>
            </button>
          </div>

          {/* 11-Point Structured Report */}
          {analysisResult && (
            <div style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: '4px',
              padding: '24px',
              backgroundColor: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000000', paddingBottom: '10px' }}>
                <span style={{ fontSize: '16px', fontWeight: 900, color: 'var(--text-primary)' }}>
                  KineTic Intelligence Report
                </span>
                <span style={{ fontSize: '11px', color: 'var(--color-green)', fontWeight: 700 }}>
                  {analysisResult.confidenceLevel}
                </span>
              </div>

              {/* Points */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ backgroundColor: 'var(--bg-surface-alt)', padding: '12px', borderRadius: '4px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: '#0055aa', textTransform: 'uppercase' }}>1. What Happened</div>
                  <p style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>{analysisResult.whatHappened}</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-surface-alt)', padding: '12px', borderRadius: '4px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-green)', textTransform: 'uppercase' }}>2. What Is Verified</div>
                  <p style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>{analysisResult.whatIsVerified}</p>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--bg-surface-alt)', padding: '12px', borderRadius: '4px' }}>
                <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>3. Why It Matters</div>
                <p style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>{analysisResult.whyItMatters}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <div style={{ borderTop: '2px solid var(--color-green)', padding: '8px', backgroundColor: 'var(--bg-surface-alt)', fontSize: '11px' }}>
                  <strong style={{ color: 'var(--color-green)' }}>Bullish:</strong> {analysisResult.scenarios?.bullish}
                </div>
                <div style={{ borderTop: '2px solid var(--color-red)', padding: '8px', backgroundColor: 'var(--bg-surface-alt)', fontSize: '11px' }}>
                  <strong style={{ color: 'var(--color-red)' }}>Bearish:</strong> {analysisResult.scenarios?.bearish}
                </div>
                <div style={{ borderTop: '2px solid var(--border-strong)', padding: '8px', backgroundColor: 'var(--bg-surface-alt)', fontSize: '11px' }}>
                  <strong style={{ color: 'var(--text-muted)' }}>Neutral:</strong> {analysisResult.scenarios?.neutral}
                </div>
              </div>
            </div>
          )}
        </div>

        <IntelligenceSidebar />
      </div>
    </div>
  );
}
