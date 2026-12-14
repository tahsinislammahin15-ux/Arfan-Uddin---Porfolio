import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { PortfolioCategory, PortfolioMetric, PortfolioProject } from '../../types/cms';

interface PortfolioTabProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const CATEGORY_MAP: { value: PortfolioCategory; label: string }[] = [
  { value: 'organic-growth', label: 'Page Growth' },
  { value: 'page-setup', label: 'Page Setup' },
  { value: 'ads-campaign', label: 'Ads Campaigns' },
  { value: 'consultation', label: 'Consultation' },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function PortfolioTab({ onNotify }: PortfolioTabProps) {
  const { data, updateDataLocally, refreshData } = useSiteData();
  const projects = data.projects;

  // Modal & Selection State
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState<PortfolioCategory>('organic-growth');
  const [categoryLabel, setCategoryLabel] = useState('Page Growth');
  const [summary, setSummary] = useState('');
  const [overview, setOverview] = useState('');
  const [challenge, setChallenge] = useState('');
  const [outcomeSummary, setOutcomeSummary] = useState('');
  const [results, setResults] = useState('');
  const [featured, setFeatured] = useState(false);
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [galleryImageUrls, setGalleryImageUrls] = useState<string[]>([]);
  const [strategyItems, setStrategyItems] = useState<string[]>(['']);
  const [keyActionItems, setKeyActionItems] = useState<string[]>(['']);
  const [metrics, setMetrics] = useState<PortfolioMetric[]>([
    { label: 'Followers Growth', beforeValue: '', afterValue: '', context: '' },
  ]);

  const openCreateModal = () => {
    setEditingProject(null);
    setIsCreating(true);
    setTitle('');
    setSlug('');
    setClientName('');
    setCategory('organic-growth');
    setCategoryLabel('Page Growth');
    setSummary('');
    setOverview('');
    setChallenge('');
    setOutcomeSummary('');
    setResults('');
    setFeatured(false);
    setCoverImageUrl('[placeholder_project_image]');
    setGalleryImageUrls([]);
    setStrategyItems(['']);
    setKeyActionItems(['']);
    setMetrics([{ label: 'Followers Growth', beforeValue: '', afterValue: '', context: '' }]);
  };

  const openEditModal = (proj: PortfolioProject) => {
    setEditingProject(proj);
    setIsCreating(false);
    setTitle(proj.title);
    setSlug(proj.slug);
    setClientName(proj.clientName);
    setCategory(proj.category);
    setCategoryLabel(proj.categoryLabel || 'Case Study');
    setSummary(proj.summary);
    setOverview(proj.overview);
    setChallenge(proj.challenge || '');
    setOutcomeSummary(proj.outcomeSummary);
    setResults(proj.results || '');
    setFeatured(proj.featured);
    setCoverImageUrl(proj.coverImageUrl);
    setGalleryImageUrls(proj.galleryImageUrls || []);
    setStrategyItems(proj.strategy && proj.strategy.length > 0 ? [...proj.strategy] : ['']);
    setKeyActionItems(proj.keyActions && proj.keyActions.length > 0 ? [...proj.keyActions] : ['']);
    setMetrics(
      proj.metrics && proj.metrics.length > 0
        ? proj.metrics.map((m) => ({ ...m }))
        : [{ label: 'Metric', beforeValue: '', afterValue: '', context: '' }]
    );
  };

  const closeModal = () => {
    setEditingProject(null);
    setIsCreating(false);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isCreating) {
      setSlug(slugify(val));
    }
  };

  const handleCategoryChange = (val: PortfolioCategory) => {
    setCategory(val);
    const found = CATEGORY_MAP.find((c) => c.value === val);
    if (found) setCategoryLabel(found.label);
  };

  // Image upload handler (Storage bucket: 'media', max 2MB)
  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      onNotify('error', 'File size exceeds 2MB limit. Please upload an image under 2MB.');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      onNotify('error', 'Invalid format. Allowed formats: JPG, PNG, WebP, SVG.');
      return;
    }

    setUploadingImage(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const ext = file.name.split('.').pop() || 'jpg';
        const fileName = `portfolio/${Date.now()}-${slugify(title || 'project')}.${ext}`;

        const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file, {
          cacheControl: '3600',
          upsert: true,
        });

        if (uploadError) {
          onNotify('error', `Upload failed: ${uploadError.message}`);
          fallbackReader(file);
        } else {
          const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(fileName);
          setCoverImageUrl(publicUrlData.publicUrl);
          onNotify('success', 'Cover image uploaded to Supabase Storage!');
        }
      } catch {
        fallbackReader(file);
      } finally {
        setUploadingImage(false);
      }
    } else {
      // Local preview fallback
      fallbackReader(file);
      setUploadingImage(false);
      onNotify('info', 'Image attached in preview mode.');
    }
  };

  const fallbackReader = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Metrics handlers
  const handleAddMetric = () => {
    setMetrics([...metrics, { label: '', beforeValue: '', afterValue: '', context: '' }]);
  };

  const handleUpdateMetric = (index: number, field: keyof PortfolioMetric, value: string) => {
    const updated = [...metrics];
    updated[index] = { ...updated[index], [field]: value };
    setMetrics(updated);
  };

  const handleRemoveMetric = (index: number) => {
    setMetrics(metrics.filter((_, i) => i !== index));
  };

  // Strategy & Actions
  const handleAddStrategy = () => setStrategyItems([...strategyItems, '']);
  const handleUpdateStrategy = (idx: number, val: string) => {
    const copy = [...strategyItems];
    copy[idx] = val;
    setStrategyItems(copy);
  };
  const handleRemoveStrategy = (idx: number) => setStrategyItems(strategyItems.filter((_, i) => i !== idx));

  const handleAddAction = () => setKeyActionItems([...keyActionItems, '']);
  const handleUpdateAction = (idx: number, val: string) => {
    const copy = [...keyActionItems];
    copy[idx] = val;
    setKeyActionItems(copy);
  };
  const handleRemoveAction = (idx: number) => setKeyActionItems(keyActionItems.filter((_, i) => i !== idx));

  // Save Project
  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('error', 'Project title is required');
      return;
    }

    const cleanSlug = slug.trim() || slugify(title);
    const cleanStrategy = strategyItems.map((s) => s.trim()).filter((s) => s.length > 0);
    const cleanActions = keyActionItems.map((a) => a.trim()).filter((a) => a.length > 0);
    const cleanMetrics = metrics.filter((m) => m.label.trim().length > 0 && m.afterValue.trim().length > 0);

    setSaving(true);

    if (isCreating) {
      const newProject: PortfolioProject = {
        id: `proj-${Date.now()}`,
        slug: cleanSlug,
        title: title.trim(),
        clientName: clientName.trim() || 'Verified Client',
        category,
        categoryLabel,
        summary: summary.trim(),
        overview: overview.trim(),
        challenge: challenge.trim() || undefined,
        strategy: cleanStrategy.length > 0 ? cleanStrategy : undefined,
        keyActions: cleanActions,
        outcomeSummary: outcomeSummary.trim(),
        results: results.trim() || undefined,
        metrics: cleanMetrics,
        coverImageUrl: coverImageUrl.trim() || '[placeholder_project_image]',
        galleryImageUrls: galleryImageUrls,
        featured,
        displayOrder: projects.length + 1,
      };

      updateDataLocally((prev) => ({
        ...prev,
        projects: [...prev.projects, newProject],
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const { data: inserted, error } = await supabase
            .from('portfolio_projects')
            .insert({
              slug: newProject.slug,
              title: newProject.title,
              client_name: newProject.clientName,
              category: newProject.category,
              category_label: newProject.categoryLabel,
              summary: newProject.summary,
              overview: newProject.overview,
              challenge: newProject.challenge,
              strategy: newProject.strategy || [],
              key_actions: newProject.keyActions,
              outcome_summary: newProject.outcomeSummary,
              results: newProject.results,
              metrics: newProject.metrics,
              cover_image_url: newProject.coverImageUrl,
              gallery_image_urls: newProject.galleryImageUrls,
              featured: newProject.featured,
              display_order: newProject.displayOrder,
            })
            .select()
            .single();

          if (error) {
            onNotify('error', `Failed to save to Supabase: ${error.message}`);
          } else if (inserted) {
            updateDataLocally((prev) => ({
              ...prev,
              projects: prev.projects.map((p) => (p.id === newProject.id ? { ...p, id: inserted.id } : p)),
            }));
          }
        } catch {
          onNotify('error', 'Error communicating with Supabase.');
        }
      }

      onNotify('success', `Project "${newProject.title}" created successfully!`);
    } else if (editingProject) {
      const updatedProject: PortfolioProject = {
        ...editingProject,
        slug: cleanSlug,
        title: title.trim(),
        clientName: clientName.trim() || 'Verified Client',
        category,
        categoryLabel,
        summary: summary.trim(),
        overview: overview.trim(),
        challenge: challenge.trim() || undefined,
        strategy: cleanStrategy.length > 0 ? cleanStrategy : undefined,
        keyActions: cleanActions,
        outcomeSummary: outcomeSummary.trim(),
        results: results.trim() || undefined,
        metrics: cleanMetrics,
        coverImageUrl: coverImageUrl.trim() || '[placeholder_project_image]',
        galleryImageUrls: galleryImageUrls,
        featured,
      };

      updateDataLocally((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === editingProject.id ? updatedProject : p)),
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase
            .from('portfolio_projects')
            .update({
              slug: updatedProject.slug,
              title: updatedProject.title,
              client_name: updatedProject.clientName,
              category: updatedProject.category,
              category_label: updatedProject.categoryLabel,
              summary: updatedProject.summary,
              overview: updatedProject.overview,
              challenge: updatedProject.challenge,
              strategy: updatedProject.strategy || [],
              key_actions: updatedProject.keyActions,
              outcome_summary: updatedProject.outcomeSummary,
              results: updatedProject.results,
              metrics: updatedProject.metrics,
              cover_image_url: updatedProject.coverImageUrl,
              gallery_image_urls: updatedProject.galleryImageUrls,
              featured: updatedProject.featured,
              updated_at: new Date().toISOString(),
            })
            .eq('id', editingProject.id);

          if (error) {
            onNotify('error', `Update error: ${error.message}`);
          }
        } catch {
          onNotify('error', 'Network error connecting to database.');
        }
      }

      onNotify('success', `Project "${updatedProject.title}" updated successfully!`);
    }

    setSaving(false);
    closeModal();
    void refreshData();
  };

  const handleToggleFeatured = async (proj: PortfolioProject) => {
    const nextFeatured = !proj.featured;

    updateDataLocally((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === proj.id ? { ...p, featured: nextFeatured } : p)),
    }));

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('portfolio_projects')
        .update({ featured: nextFeatured, updated_at: new Date().toISOString() })
        .eq('id', proj.id);
    }

    onNotify('info', `Project "${proj.title}" is ${nextFeatured ? 'Featured on Home' : 'Unfeatured'}`);
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const list = [...projects];
    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);

    const reordered = list.map((p, idx) => ({ ...p, displayOrder: idx + 1 }));

    updateDataLocally((prev) => ({
      ...prev,
      projects: reordered,
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        await Promise.all(
          reordered.map((p) =>
            supabase!
              .from('portfolio_projects')
              .update({ display_order: p.displayOrder, updated_at: new Date().toISOString() })
              .eq('id', p.id)
          )
        );
      } catch {
        // Fallback
      }
    }

    onNotify('success', 'Project order updated');
  };

  const handleDeleteProject = async (id: string) => {
    const target = projects.find((p) => p.id === id);
    const titleText = target?.title || 'Project';

    updateDataLocally((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));

    setConfirmDeleteId(null);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('portfolio_projects').delete().eq('id', id);
    }

    onNotify('success', `Project "${titleText}" deleted`);
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Portfolio & Case Studies</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Manage real campaign results and client case studies shown on /portfolio and /portfolio/:slug.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-xs font-semibold text-navy-950 shadow-md hover:bg-gold-600 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Case Study</span>
        </button>
      </div>

      {/* Projects List */}
      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="rounded-xl border border-surface-border bg-surface-card p-12 text-center text-xs text-text-muted">
            No portfolio projects added yet. Click &quot;Add Case Study&quot; above.
          </div>
        ) : (
          projects.map((proj, idx) => {
            const hasMetric = proj.metrics && proj.metrics.length > 0;
            const primaryMetric = hasMetric ? proj.metrics[0] : null;

            return (
              <div
                key={proj.id}
                className="rounded-xl border border-surface-border bg-surface-card p-4 sm:p-5 shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Thumbnail / Placeholder */}
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-navy-950/10 flex items-center justify-center">
                    {proj.coverImageUrl && !proj.coverImageUrl.startsWith('[') ? (
                      <img
                        src={proj.coverImageUrl}
                        alt={proj.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-1">
                        <ImageIcon className="mx-auto h-5 w-5 text-text-muted" />
                        <span className="text-[9px] text-text-muted leading-none block mt-0.5">Placeholder</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-text-muted">#{idx + 1}</span>
                      <h3 className="text-base font-bold text-navy-900 truncate">{proj.title}</h3>

                      {proj.featured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/20 border border-gold-500/40 px-2 py-0.5 text-[10px] font-bold text-gold-text">
                          <Star className="h-3 w-3 fill-gold-text" />
                          <span>Featured</span>
                        </span>
                      ) : null}

                      <span className="rounded bg-navy-950/10 px-2 py-0.5 text-[10px] font-semibold text-navy-900">
                        {proj.categoryLabel || proj.category}
                      </span>
                    </div>

                    <p className="text-xs text-text-muted line-clamp-1">{proj.summary}</p>

                    {primaryMetric ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-text">
                        <span>{primaryMetric.label}:</span>
                        <span>
                          {primaryMetric.beforeValue ? `${primaryMetric.beforeValue} → ` : ''}
                          {primaryMetric.afterValue}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                  {/* Order */}
                  <div className="flex items-center gap-1 border border-surface-border rounded-lg bg-surface-bg p-0.5">
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(idx, 'up')}
                      disabled={idx === 0}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1 text-navy-900 hover:text-gold-text disabled:opacity-30 rounded"
                      aria-label="Move project up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(idx, 'down')}
                      disabled={idx === projects.length - 1}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1 text-navy-900 hover:text-gold-text disabled:opacity-30 rounded"
                      aria-label="Move project down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Toggle Featured */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(proj)}
                    className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center p-2 rounded-lg border ${
                      proj.featured
                        ? 'border-gold-500/40 bg-gold-soft text-gold-text'
                        : 'border-surface-border bg-surface-card text-slate-400 hover:text-gold-text'
                    }`}
                    title={proj.featured ? 'Remove from Featured' : 'Feature on Home'}
                    aria-label="Toggle featured"
                  >
                    <Star className={`h-4 w-4 ${proj.featured ? 'fill-gold-text' : ''}`} />
                  </button>

                  {/* Public Link */}
                  <a
                    href={`/portfolio/${proj.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center p-2 text-text-muted hover:text-navy-900 rounded-lg border border-surface-border hover:bg-surface-muted"
                    title="View case study page"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => openEditModal(proj)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-surface-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-gold-500/40 hover:bg-gold-soft/30"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-gold-text" />
                    <span>Edit</span>
                  </button>

                  {/* Delete */}
                  {confirmDeleteId === proj.id ? (
                    <div className="flex items-center gap-1.5 bg-red-50 p-1 rounded-lg border border-red-200">
                      <span className="text-[11px] font-bold text-red-700 px-1">Delete?</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj.id)}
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
                      onClick={() => setConfirmDeleteId(proj.id)}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center p-2 text-slate-400 hover:text-red-600 rounded-lg border border-transparent hover:border-red-200"
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Case Study Modal */}
      {(isCreating || editingProject) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-surface-border bg-surface-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <h3 className="text-lg font-bold text-navy-900">
                {isCreating ? 'Add Portfolio Case Study' : `Edit: ${editingProject?.title}`}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 text-text-muted hover:text-navy-900 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">Project Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Asbab Shop Page Growth"
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="asbab-shop-page-growth"
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs font-mono text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900">Client / Brand Name</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Asbab Shop or Personal Profile"
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as PortfolioCategory)}
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  >
                    {CATEGORY_MAP.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cover Image Upload */}
              <div className="rounded-xl border border-surface-border bg-surface-bg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 text-gold-text">
                    Project Screenshot / Cover Image
                  </label>
                  <span className="text-[11px] text-text-muted">Max 2MB (JPG, PNG, WebP)</span>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-surface-card flex items-center justify-center">
                    {coverImageUrl && !coverImageUrl.startsWith('[') ? (
                      <img src={coverImageUrl} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-text-muted text-center p-1">No Image / Placeholder</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border border-surface-border bg-surface-card px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-surface-muted shadow-sm">
                      <Upload className="h-3.5 w-3.5 text-gold-text" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload Image (Supabase Storage)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        onChange={handleCoverUpload}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={coverImageUrl}
                      onChange={(e) => setCoverImageUrl(e.target.value)}
                      placeholder="Or enter direct image URL / [placeholder_project_image]"
                      className="block w-full rounded border border-surface-border bg-surface-card px-3 py-1.5 text-xs font-mono text-text-muted"
                    />
                  </div>
                </div>
              </div>

              {/* Summary and Overview */}
              <div>
                <label className="block text-xs font-semibold text-navy-900">Summary (Card snippet) *</label>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Concise 1-2 sentence executive summary..."
                  className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">Case Study Overview *</label>
                <textarea
                  rows={3}
                  required
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  placeholder="Detailed breakdown of the client's starting point and overall project goal..."
                  className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                />
              </div>

              {/* Metrics */}
              <div className="rounded-xl border border-surface-border bg-surface-bg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 text-gold-text">
                      Key Performance Metrics
                    </label>
                    <p className="text-[11px] text-text-muted">Display badges like &quot;146 → 6.9K Followers&quot;</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddMetric}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded border border-gold-500/40 bg-gold-soft px-2.5 py-1 text-xs font-semibold text-navy-950 hover:bg-gold-500/20"
                  >
                    <Plus className="h-3 w-3 text-gold-text" />
                    <span>Add Metric</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {metrics.map((m, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        placeholder="Label (e.g. Followers)"
                        value={m.label}
                        onChange={(e) => handleUpdateMetric(idx, 'label', e.target.value)}
                        className="flex-1 rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-navy-900"
                      />
                      <input
                        type="text"
                        placeholder="Before (e.g. 146)"
                        value={m.beforeValue || ''}
                        onChange={(e) => handleUpdateMetric(idx, 'beforeValue', e.target.value)}
                        className="w-24 rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-text-muted"
                      />
                      <input
                        type="text"
                        placeholder="After (e.g. 6.9K)"
                        value={m.afterValue}
                        onChange={(e) => handleUpdateMetric(idx, 'afterValue', e.target.value)}
                        className="w-24 rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs font-bold text-gold-text"
                      />
                      <input
                        type="text"
                        placeholder="Context (e.g. Organic scaling)"
                        value={m.context || ''}
                        onChange={(e) => handleUpdateMetric(idx, 'context', e.target.value)}
                        className="flex-1 rounded border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-text-muted"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveMetric(idx)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Remove metric"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Challenge and Outcome */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">Challenge / Problem</label>
                  <textarea
                    rows={2}
                    value={challenge}
                    onChange={(e) => setChallenge(e.target.value)}
                    placeholder="Specific hurdles faced by the client..."
                    className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900">Outcome / Results</label>
                  <textarea
                    rows={2}
                    value={outcomeSummary}
                    onChange={(e) => setOutcomeSummary(e.target.value)}
                    placeholder="Business impact, follower retention, revenue lift..."
                    className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Strategy & Key Actions bullets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-surface-border bg-surface-bg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-navy-900">Strategy Elements</label>
                    <button
                      type="button"
                      onClick={handleAddStrategy}
                      className="p-1 text-gold-text hover:text-navy-900 rounded"
                      aria-label="Add strategy point"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {strategyItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleUpdateStrategy(idx, e.target.value)}
                        placeholder="e.g. Daily engagement rituals"
                        className="flex-1 rounded border border-surface-border bg-surface-card px-2.5 py-1 text-xs text-text-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveStrategy(idx)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-surface-border bg-surface-bg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-navy-900">Key Execution Actions</label>
                    <button
                      type="button"
                      onClick={handleAddAction}
                      className="p-1 text-gold-text hover:text-navy-900 rounded"
                      aria-label="Add execution action"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {keyActionItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleUpdateAction(idx, e.target.value)}
                        placeholder="e.g. A/B testing ad creative sets"
                        className="flex-1 rounded border border-surface-border bg-surface-card px-2.5 py-1 text-xs text-text-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveAction(idx)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Featured toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="proj-featured"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-surface-border text-navy-900 focus:ring-navy-900"
                />
                <label htmlFor="proj-featured" className="text-xs font-semibold text-navy-900 cursor-pointer">
                  Feature this project on the Home Page spotlight carousel
                </label>
              </div>

              {/* Modal footer */}
              <div className="mt-6 flex justify-end gap-3 border-t border-surface-border pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-[40px] rounded-lg border border-surface-border bg-surface-bg px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-surface-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gold-500 px-6 py-2 text-xs font-semibold text-navy-950 shadow-md hover:bg-gold-600 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : isCreating ? 'Create Case Study' : 'Update Case Study'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
