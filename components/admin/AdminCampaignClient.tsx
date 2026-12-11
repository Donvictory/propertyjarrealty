'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { CampaignContent } from '@/lib/campaign';

const AdminCampaignClient = () => {
  const [content, setContent] = useState<CampaignContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/campaign')
      .then(res => res.json())
      .then(data => {
        setContent(data);
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Campaign content updated successfully!' });
      } else {
        throw new Error('Failed to update');
      }
    } catch {
      setMessage({ type: 'error', text: 'Error updating campaign content.' });
    } finally {
      setSaving(false);
    }
  };

  const updatePoint = (section: 'whyInvestPoints' | 'investmentOptions' | 'offerStack', index: number, pointIndex: number, value: string) => {
    if (!content) return;
    const newContent = { ...content };
    if (section === 'whyInvestPoints') {
      newContent.whyInvestPoints[index] = value;
    } else {
      const optionsOrStack = newContent[section] as { title: string; points: string[]; }[];
      optionsOrStack[index].points[pointIndex] = value;
    }
    setContent(newContent);
  };

  if (loading) return <div className="p-8 text-center">Loading campaign settings...</div>;

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-medium tracking-[-0.02em]">Campaign Management</h2>
          <p className="mt-3 text-muted">Update the text and offerings on the investment campaign page.</p>
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl mb-6 font-medium ${
            message.type === 'success' ? 'bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/30' : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      <form onSubmit={handleSave} className="space-y-8 pb-20">
        {}
        <div className="bg-paper p-5 sm:p-8 rounded-xl border border-line">
          <h3 className="text-xl font-medium text-ink mb-6 border-b border-line pb-4">&quot; Why Invest&quot; Section</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-2">Section Title</label>
              <input
                type="text"
                value={content?.whyInvestTitle}
                onChange={(e) => setContent({ ...content!, whyInvestTitle: e.target.value })}
                className="w-full bg-panel border border-line rounded-xl px-4 py-3 focus:outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-2">Subtitle</label>
              <input
                type="text"
                value={content?.whyInvestSubtitle}
                onChange={(e) => setContent({ ...content!, whyInvestSubtitle: e.target.value })}
                className="w-full bg-panel border border-line rounded-xl px-4 py-3 focus:outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-2">Bullet Points</label>
              <div className="space-y-2">
                {content?.whyInvestPoints.map((point, i) => (
                  <input
                    key={i}
                    type="text"
                    value={point}
                    onChange={(e) => updatePoint('whyInvestPoints', i, 0, e.target.value)}
                    className="w-full bg-panel border border-line rounded-xl px-4 py-3 focus:outline-none focus:border-ink"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="bg-paper p-5 sm:p-8 rounded-xl border border-line">
          <h3 className="text-xl font-medium text-ink mb-6 border-b border-line pb-4">ROI Projections</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-2">ROI Value</label>
              <input
                type="text"
                value={content?.projectedRoi}
                onChange={(e) => setContent({ ...content!, projectedRoi: e.target.value })}
                className="w-full bg-panel border border-line rounded-xl px-4 py-3 focus:outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-2">Subtext</label>
              <input
                type="text"
                value={content?.roiSubtext}
                onChange={(e) => setContent({ ...content!, roiSubtext: e.target.value })}
                className="w-full bg-panel border border-line rounded-xl px-4 py-3 focus:outline-none focus:border-ink"
              />
            </div>
          </div>
        </div>

        {}
        <div className="bg-paper p-5 sm:p-8 rounded-xl border border-line">
          <h3 className="text-xl font-medium text-ink mb-6 border-b border-line pb-4">Investment Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content?.investmentOptions.map((opt, i) => (
              <div key={i} className="p-4 bg-panel rounded-xl border border-line">
                <input
                  type="text"
                  value={opt.title}
                  onChange={(e) => {
                    const newOpt = [...content!.investmentOptions];
                    newOpt[i].title = e.target.value;
                    setContent({ ...content!, investmentOptions: newOpt });
                  }}
                  className="w-full bg-paper border border-line px-3 py-2 mb-4 font-medium text-sm focus:border-ink focus:outline-none"
                />
                <div className="space-y-2">
                  {opt.points.map((p, j) => (
                    <input
                      key={j}
                      type="text"
                      value={p}
                      onChange={(e) => updatePoint('investmentOptions', i, j, e.target.value)}
                      className="w-full bg-paper border border-line px-3 py-2 text-sm focus:border-ink focus:outline-none"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fixed bottom-8 right-8 z-[50]">
          <button
            type="submit"
            disabled={saving}
            className="bg-brand text-on-brand h-12 px-8 rounded-lg font-medium text-sm whitespace-nowrap btn-fill btn-brand disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminCampaignClient;
