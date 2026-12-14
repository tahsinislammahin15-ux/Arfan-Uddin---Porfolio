import { useState, type FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { GrowthStatItem } from '../../types/cms';

interface SiteSettingsTabProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function SiteSettingsTab({ onNotify }: SiteSettingsTabProps) {
  const { data, updateDataLocally, refreshData } = useSiteData();
  const settings = data.settings;

  const [tagline, setTagline] = useState(settings.tagline);
  const [heroSummary, setHeroSummary] = useState(settings.heroSummary);
  const [aboutShort, setAboutShort] = useState(settings.about_short || settings.aboutShort || '');
  const [mission, setMission] = useState(settings.mission || '');
  const [vision, setVision] = useState(settings.vision || '');

  // Story paragraphs list
  const initialStory: string[] = Array.isArray(settings.about_story)
    ? settings.about_story
    : typeof settings.about_story === 'string'
    ? [settings.about_story]
    : data.about.bioParagraphs || [];
  const [storyParagraphs, setStoryParagraphs] = useState<string[]>(initialStory);

  // Dynamic stats list
  const initialStats: GrowthStatItem[] =
    settings.stats && settings.stats.length > 0
      ? settings.stats
      : [
          { label: 'Personal Facebook Profile', value: '6.3K → 10K Followers', context: 'Organic growth milestone' },
          { label: 'Asbab Shop Business Page', value: '146 → 6.9K Followers', context: 'Verified page scaling' },
          { label: 'Social Media Ads Campaigns', value: '3+ Projects', context: 'Targeted campaign management' },
        ];
  const [statsList, setStatsList] = useState<GrowthStatItem[]>(initialStats);

  const [saving, setSaving] = useState(false);

  // Story paragraph handlers
  const handleAddParagraph = () => {
    setStoryParagraphs([...storyParagraphs, '']);
  };

  const handleUpdateParagraph = (idx: number, text: string) => {
    const updated = [...storyParagraphs];
    updated[idx] = text;
    setStoryParagraphs(updated);
  };

  const handleDeleteParagraph = (idx: number) => {
    setStoryParagraphs(storyParagraphs.filter((_, i) => i !== idx));
  };

  // Stat handlers
  const handleAddStat = () => {
    setStatsList([...statsList, { label: '', value: '', context: '' }]);
  };

  const handleUpdateStat = (idx: number, field: keyof GrowthStatItem, val: string) => {
    const updated = [...statsList];
    updated[idx] = { ...updated[idx], [field]: val };
    setStatsList(updated);
  };

  const handleDeleteStat = (idx: number) => {
    setStatsList(statsList.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const cleanStory = storyParagraphs.filter((p) => p.trim().length > 0);
    const cleanStats = statsList.filter((s) => s.label.trim().length > 0 && s.value.trim().length > 0);

    // Optimistic local update across the entire app
    updateDataLocally((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        tagline: tagline.trim(),
        heroSummary: heroSummary.trim(),
        about_short: aboutShort.trim(),
        aboutShort: aboutShort.trim(),
        about_story: cleanStory,
        mission: mission.trim(),
        vision: vision.trim(),
        stats: cleanStats,
      },
      about: {
        ...prev.about,
        summary: aboutShort.trim(),
        bioParagraphs: cleanStory,
      },
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('site_settings')
          .update({
            tagline: tagline.trim(),
            hero_summary: heroSummary.trim(),
            about_short: aboutShort.trim(),
            about_story: cleanStory,
            mission: mission.trim(),
            vision: vision.trim(),
            stats: cleanStats,
            updated_at: new Date().toISOString(),
          })
          .eq('id', settings.id || 'default');

        if (error) {
          onNotify('error', `Failed to save to Supabase: ${error.message}`);
          setSaving(false);
          return;
        }
      } catch (err) {
        onNotify('error', 'Error connecting to database');
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    onNotify('success', 'Site & About settings saved successfully!');
    void refreshData();
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Site Copy & About Content</h2>
        <p className="text-xs text-text-muted mt-0.5">
          Edit brand tagline, hero statements, mission, vision, and real follower stats.
        </p>
      </div>

      {/* Hero & Tagline */}
      <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-5 shadow-sm">
        <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider text-gold-text">
          Hero Banner Copy
        </h3>

        <div>
          <label className="block text-xs font-semibold text-navy-900">Brand Tagline (H1 subtext)</label>
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-900">Concise Hero Summary</label>
          <textarea
            rows={2}
            required
            value={heroSummary}
            onChange={(e) => setHeroSummary(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-900">Short About Bio (Home page preview)</label>
          <textarea
            rows={3}
            required
            value={aboutShort}
            onChange={(e) => setAboutShort(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Dynamic Growth Stats List */}
      <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider text-gold-text">
              Verified Growth Stats Strip
            </h3>
            <p className="text-xs text-text-muted">Metrics shown in the Home Page stats banner</p>
          </div>
          <button
            type="button"
            onClick={handleAddStat}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-soft px-3 py-1.5 text-xs font-semibold text-navy-950 hover:bg-gold-500/20"
          >
            <Plus className="h-3.5 w-3.5 text-gold-text" />
            <span>Add Stat</span>
          </button>
        </div>

        <div className="space-y-3">
          {statsList.map((stat, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-lg border border-surface-border bg-surface-bg p-3"
            >
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Metric Value (e.g. 6.3K → 10K Followers)"
                  value={stat.value}
                  onChange={(e) => handleUpdateStat(idx, 'value', e.target.value)}
                  className="w-full rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs font-bold text-navy-900"
                />
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Label (e.g. Personal Facebook Profile)"
                  value={stat.label}
                  onChange={(e) => handleUpdateStat(idx, 'label', e.target.value)}
                  className="w-full rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-text-primary"
                />
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Context / Note (e.g. Organic milestone)"
                  value={stat.context || ''}
                  onChange={(e) => handleUpdateStat(idx, 'context', e.target.value)}
                  className="w-full rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-text-muted"
                />
              </div>
              <button
                type="button"
                onClick={() => handleDeleteStat(idx)}
                className="self-end sm:self-center inline-flex min-h-[40px] min-w-[40px] items-center justify-center p-2 text-slate-400 hover:text-red-600 rounded-lg border border-transparent hover:border-red-200"
                aria-label="Delete stat"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-2 shadow-sm">
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
            Our Mission
          </label>
          <textarea
            rows={4}
            value={mission}
            onChange={(e) => setMission(e.target.value)}
            className="block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-2 shadow-sm">
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
            Our Vision
          </label>
          <textarea
            rows={4}
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            className="block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Full Story Paragraphs */}
      <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider text-gold-text">
              About Page Story Paragraphs
            </h3>
            <p className="text-xs text-text-muted">Paragraphs rendered on /about</p>
          </div>
          <button
            type="button"
            onClick={handleAddParagraph}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-soft px-3 py-1.5 text-xs font-semibold text-navy-950 hover:bg-gold-500/20"
          >
            <Plus className="h-3.5 w-3.5 text-gold-text" />
            <span>Add Paragraph</span>
          </button>
        </div>

        <div className="space-y-4">
          {storyParagraphs.map((paragraph, idx) => (
            <div key={idx} className="relative rounded-lg border border-surface-border bg-surface-bg p-3">
              <div className="flex items-center justify-between mb-1.5 text-xs text-text-muted">
                <span className="font-semibold text-navy-900">Paragraph {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteParagraph(idx)}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                  aria-label={`Delete paragraph ${idx + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={paragraph}
                onChange={(e) => handleUpdateParagraph(idx, e.target.value)}
                className="w-full rounded border border-surface-border bg-surface-card p-2.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gold-500 px-7 py-2.5 text-sm font-semibold text-navy-950 shadow-md hover:bg-gold-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving Changes...' : 'Save Site & About Settings'}</span>
        </button>
      </div>
    </form>
  );
}
