import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { runAIImpactAnalysis } from '../services/api.js';
import {
  Sparkles,
  ShieldAlert,
  Send,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sliders
} from 'lucide-react';

export default function ImpactIntelligencePage() {
  const location = useLocation();
  const initialData = location.state?.event || location.state?.newsItem || null;

  const [inputTitle, setInputTitle] = useState(
    initialData?.title || 'RBI Holds Repo Rate at 6.50% & Retains Accommodation Stance'
  );
  const [inputText, setInputText] = useState(
    initialData?.details || initialData?.summary || 'The Reserve Bank of India Monetary Policy Committee kept the policy repo rate unchanged at 6.50% by unanimous vote.'
  );

  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [notice, setNotice] = useState('');

  const executeAnalysis = async (titleToRun, textToRun) => {
    setLoading(true);
    setAnalysisResult(null);
    try {
      const res = await runAIImpactAnalysis({
        title: titleToRun || inputTitle,
        text: textToRun || inputText
      });
      setAnalysisResult(res.data);
      setNotice(res.notice || (res.isLive ? 'LIVE SERVER AI MODEL' : 'LOCAL REASONING ENGINE'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Run initial analysis automatically on page load
    executeAnalysis(inputTitle, inputText);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '6px',
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)',
        padding: '6px 10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={16} style={{ color: 'var(--accent-primary)' }} />
          <div>
            <h1 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              AI MARKET IMPACT INTELLIGENCE ENGINE
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
              Structured 11-point analytical synthesis for financial releases, geopolitics & central bank communiques
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{
            fontSize: '10px',
            padding: '2px 6px',
            borderRadius: '2px',
            backgroundColor: 'var(--bg-table-header)',
            color: 'var(--text-secondary)',
            fontWeight: 700
          }}>
            {notice || 'REASONING STANDBY'}
          </span>
        </div>
      </div>

      {/* Input Analysis Console */}
      <div className="panel-card">
        <div className="panel-header">
          <span>EVENT OR RELEASE PAYLOAD TO ANALYZE</span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            Enter any headline, economic announcement, or intelligence snippet
          </span>
        </div>
        <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>
              EVENT HEADLINE / TITLE:
            </label>
            <input
              type="text"
              value={inputTitle}
              onChange={(e) => setInputTitle(e.target.value)}
              style={{ fontSize: '12px', padding: '4px 8px', fontWeight: 600 }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>
              PRIMARY TEXT / DETAILS:
            </label>
            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ fontSize: '11px', padding: '4px 8px', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '2px' }}>
            <button
              onClick={() => executeAnalysis(inputTitle, inputText)}
              disabled={loading}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#ffffff',
                border: 'none',
                padding: '4px 12px',
                fontWeight: 700
              }}
            >
              {loading ? <RefreshCw size={12} className="spin" /> : <Send size={12} />}
              <span>{loading ? 'Synthesizing...' : 'Generate 11-Point Structured Impact'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 11-Point Structured Output */}
      {analysisResult && (
        <div className="panel-card">
          <div className="panel-header" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={13} style={{ color: 'var(--color-green)' }} />
              <span>STRUCTURED INSTITUTIONAL IMPACT REPORT</span>
            </div>
            <span style={{ fontSize: '10px', color: 'var(--color-green)', fontWeight: 700 }}>
              Confidence: {analysisResult.confidenceLevel}
            </span>
          </div>

          <div className="panel-content" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px' }}>
            {/* 1. What Happened & 2. What Is Verified */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '8px' }}>
              <div style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)', padding: '8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                  1. What Happened
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '3px', lineHeight: 1.4 }}>
                  {analysisResult.whatHappened}
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)', padding: '8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-green)', textTransform: 'uppercase' }}>
                  2. What Is Verified
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '3px', lineHeight: 1.4 }}>
                  {analysisResult.whatIsVerified}
                </div>
              </div>
            </div>

            {/* 3. Why It May Matter */}
            <div style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)', padding: '8px', borderRadius: '2px' }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                3. Why It May Matter
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '3px', lineHeight: 1.4 }}>
                {analysisResult.whyItMatters}
              </div>
            </div>

            {/* 4, 5, 6: Countries, Sectors, Instruments */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
              <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>4. AFFECTED COUNTRIES</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                  {analysisResult.affectedCountries?.map(c => (
                    <span key={c} style={{ fontSize: '10px', padding: '1px 5px', backgroundColor: 'var(--bg-table-header)', borderRadius: '2px' }}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>5. AFFECTED SECTORS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                  {analysisResult.affectedSectors?.map(s => (
                    <span key={s} style={{ fontSize: '10px', padding: '1px 5px', backgroundColor: 'var(--bg-table-header)', borderRadius: '2px' }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>6. RELEVANT INSTRUMENTS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                  {analysisResult.relevantInstruments?.map(ins => (
                    <span key={ins} style={{ fontSize: '10px', padding: '1px 5px', backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', fontWeight: 700, borderRadius: '2px' }}>
                      {ins}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 7. Bullish, Bearish, Neutral Scenarios */}
            <div>
              <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                7. Scenario Contingency Matrix
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '6px' }}>
                <div style={{ backgroundColor: 'var(--bg-surface-alt)', borderTop: '2px solid var(--color-green)', padding: '6px', fontSize: '11px' }}>
                  <strong style={{ color: 'var(--color-green)' }}>Bullish:</strong> {analysisResult.scenarios?.bullish}
                </div>
                <div style={{ backgroundColor: 'var(--bg-surface-alt)', borderTop: '2px solid var(--color-red)', padding: '6px', fontSize: '11px' }}>
                  <strong style={{ color: 'var(--color-red)' }}>Bearish:</strong> {analysisResult.scenarios?.bearish}
                </div>
                <div style={{ backgroundColor: 'var(--bg-surface-alt)', borderTop: '2px solid var(--border-strong)', padding: '6px', fontSize: '11px' }}>
                  <strong style={{ color: 'var(--text-muted)' }}>Neutral:</strong> {analysisResult.scenarios?.neutral}
                </div>
              </div>
            </div>

            {/* 8, 9, 10, 11: Considerations, Evidence, Key Uncertainties */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '8px' }}>
              <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>8. SHORT VS LONG TERM</div>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '3px 0 0', lineHeight: 1.35 }}>
                  {analysisResult.shortVsLongTerm}
                </p>
              </div>

              <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px', borderRadius: '2px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>10. KEY UNCERTAINTIES</div>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '3px 0 0', lineHeight: 1.35 }}>
                  {analysisResult.keyUncertainties}
                </p>
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{
              backgroundColor: 'rgba(234, 179, 8, 0.08)',
              border: '1px solid rgba(234, 179, 8, 0.3)',
              borderRadius: '2px',
              padding: '6px 8px',
              fontSize: '10px',
              color: 'var(--text-muted)'
            }}>
              <strong>Regulatory Disclaimer:</strong> Generated analysis is strictly an analytical synthesis tool for institutional researchers. Does not constitute financial advice, personalized investment recommendation, or guaranteed price predictions.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
