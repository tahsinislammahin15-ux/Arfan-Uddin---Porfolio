import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit2,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { PortfolioCategory, ServiceItem } from '../../types/cms';

interface ServicesTabProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const CATEGORY_OPTIONS: { value: PortfolioCategory; label: string }[] = [
  { value: 'organic-growth', label: 'Organic Growth' },
  { value: 'page-setup', label: 'Page Setup & Branding' },
  { value: 'ads-campaign', label: 'Ads & Campaigns' },
  { value: 'consultation', label: 'Consultation & Strategy' },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function ServicesTab({ onNotify }: ServicesTabProps) {
  const { data, updateDataLocally, refreshData } = useSiteData();
  const services = data.services;

  // Editing state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formCategory, setFormCategory] = useState<PortfolioCategory>('organic-growth');
  const [formDescription, setFormDescription] = useState('');
  const [formDeliverables, setFormDeliverables] = useState<string[]>(['']);
  const [formIsActive, setFormIsActive] = useState(true);

  const openCreateModal = () => {
    setEditingService(null);
    setIsCreating(true);
    setFormTitle('');
    setFormSlug('');
    setFormCategory('organic-growth');
    setFormDescription('');
    setFormDeliverables(['']);
    setFormIsActive(true);
  };

  const openEditModal = (svc: ServiceItem) => {
    setEditingService(svc);
    setIsCreating(false);
    setFormTitle(svc.title);
    setFormSlug(svc.slug);
    setFormCategory(svc.category);
    setFormDescription(svc.shortDescription);
    setFormDeliverables(svc.deliverables.length > 0 ? [...svc.deliverables] : ['']);
    setFormIsActive(svc.isActive);
  };

  const closeModal = () => {
    setEditingService(null);
    setIsCreating(false);
  };

  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (isCreating) {
      setFormSlug(slugify(val));
    }
  };

  const handleAddDeliverable = () => {
    setFormDeliverables([...formDeliverables, '']);
  };

  const handleDeliverableChange = (idx: number, val: string) => {
    const updated = [...formDeliverables];
    updated[idx] = val;
    setFormDeliverables(updated);
  };

  const handleRemoveDeliverable = (idx: number) => {
    setFormDeliverables(formDeliverables.filter((_, i) => i !== idx));
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      onNotify('error', 'Service title is required');
      return;
    }

    const cleanSlug = formSlug.trim() || slugify(formTitle);
    const cleanDeliverables = formDeliverables.map((d) => d.trim()).filter((d) => d.length > 0);

    setSaving(true);

    if (isCreating) {
      const newService: ServiceItem = {
        id: `svc-${Date.now()}`,
        slug: cleanSlug,
        title: formTitle.trim(),
        shortDescription: formDescription.trim(),
        deliverables: cleanDeliverables,
        category: formCategory,
        displayOrder: services.length + 1,
        isActive: formIsActive,
      };

      // Optimistic update
      updateDataLocally((prev) => ({
        ...prev,
        services: [...prev.services, newService],
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const { data: inserted, error } = await supabase
            .from('services')
            .insert({
              slug: newService.slug,
              title: newService.title,
              short_description: newService.shortDescription,
              deliverables: newService.deliverables,
              category: newService.category,
              display_order: newService.displayOrder,
              is_active: newService.isActive,
            })
            .select()
            .single();

          if (error) {
            onNotify('error', `Database error: ${error.message}`);
          } else if (inserted) {
            updateDataLocally((prev) => ({
              ...prev,
              services: prev.services.map((s) => (s.id === newService.id ? { ...s, id: inserted.id } : s)),
            }));
          }
        } catch {
          onNotify('error', 'Failed to reach Supabase, saved locally.');
        }
      }

      onNotify('success', `Service "${newService.title}" created successfully!`);
    } else if (editingService) {
      const updatedService: ServiceItem = {
        ...editingService,
        slug: cleanSlug,
        title: formTitle.trim(),
        shortDescription: formDescription.trim(),
        deliverables: cleanDeliverables,
        category: formCategory,
        isActive: formIsActive,
      };

      // Optimistic update
      updateDataLocally((prev) => ({
        ...prev,
        services: prev.services.map((s) => (s.id === editingService.id ? updatedService : s)),
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase
            .from('services')
            .update({
              slug: updatedService.slug,
              title: updatedService.title,
              short_description: updatedService.shortDescription,
              deliverables: updatedService.deliverables,
              category: updatedService.category,
              is_active: updatedService.isActive,
              updated_at: new Date().toISOString(),
            })
            .eq('id', editingService.id);

          if (error) {
            onNotify('error', `Failed to update in Supabase: ${error.message}`);
          }
        } catch {
          onNotify('error', 'Database connection error.');
        }
      }

      onNotify('success', `Service "${updatedService.title}" updated successfully!`);
    }

    setSaving(false);
    closeModal();
    void refreshData();
  };

  const toggleServiceActive = async (service: ServiceItem) => {
    const nextActive = !service.isActive;

    updateDataLocally((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === service.id ? { ...s, isActive: nextActive } : s)),
    }));

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('services')
        .update({ is_active: nextActive, updated_at: new Date().toISOString() })
        .eq('id', service.id);

      if (error) {
        onNotify('error', `Error updating active state: ${error.message}`);
        void refreshData();
        return;
      }
    }

    onNotify('info', `Service "${service.title}" is now ${nextActive ? 'Active' : 'Hidden'}`);
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= services.length) return;

    const newServices = [...services];
    const [moved] = newServices.splice(index, 1);
    newServices.splice(targetIndex, 0, moved);

    // Reassign displayOrder
    const reordered = newServices.map((s, idx) => ({ ...s, displayOrder: idx + 1 }));

    updateDataLocally((prev) => ({
      ...prev,
      services: reordered,
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        await Promise.all(
          reordered.map((s) =>
            supabase!
              .from('services')
              .update({ display_order: s.displayOrder, updated_at: new Date().toISOString() })
              .eq('id', s.id)
          )
        );
      } catch {
        // Fallback
      }
    }

    onNotify('success', 'Service order updated');
  };

  const handleDeleteService = async (id: string) => {
    const serviceToDelete = services.find((s) => s.id === id);
    const title = serviceToDelete?.title || 'Service';

    updateDataLocally((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));

    setConfirmDeleteId(null);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) {
        onNotify('error', `Failed to delete from database: ${error.message}`);
        void refreshData();
        return;
      }
    }

    onNotify('success', `Service "${title}" deleted successfully`);
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Services Management</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Manage offerings shown on /services and Home. Quotes are tailored; zero prices displayed.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-xs font-semibold text-navy-950 shadow-md hover:bg-gold-600 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services List Table / Cards */}
      <div className="space-y-3">
        {services.length === 0 ? (
          <div className="rounded-xl border border-surface-border bg-surface-card p-12 text-center text-xs text-text-muted">
            No services configured yet. Click &quot;Add New Service&quot; above.
          </div>
        ) : (
          services.map((svc, idx) => (
            <div
              key={svc.id}
              className={`rounded-xl border p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                svc.isActive
                  ? 'border-surface-border bg-surface-card shadow-sm'
                  : 'border-surface-border/60 bg-surface-bg/60 opacity-70'
              }`}
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-text-muted">#{idx + 1}</span>
                  <h3 className="text-base font-bold text-navy-900 truncate">{svc.title}</h3>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      svc.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {svc.isActive ? 'Active' : 'Hidden'}
                  </span>
                  <span className="rounded bg-navy-950/10 px-2 py-0.5 text-[10px] font-semibold text-navy-900">
                    {svc.category}
                  </span>
                </div>

                <p className="text-xs text-text-muted line-clamp-2">{svc.shortDescription}</p>

                {svc.deliverables && svc.deliverables.length > 0 ? (
                  <p className="text-[11px] text-text-muted">
                    <strong className="text-navy-900">{svc.deliverables.length} Deliverables:</strong>{' '}
                    {svc.deliverables.slice(0, 3).join(' • ')}
                    {svc.deliverables.length > 3 ? '...' : ''}
                  </p>
                ) : null}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                {/* Reorder Buttons */}
                <div className="flex items-center gap-1 border border-surface-border rounded-lg bg-surface-bg p-0.5">
                  <button
                    type="button"
                    onClick={() => handleMoveOrder(idx, 'up')}
                    disabled={idx === 0}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1 text-navy-900 hover:text-gold-text disabled:opacity-30 rounded"
                    aria-label="Move service up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveOrder(idx, 'down')}
                    disabled={idx === services.length - 1}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1 text-navy-900 hover:text-gold-text disabled:opacity-30 rounded"
                    aria-label="Move service down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>

                {/* Toggle Active */}
                <button
                  type="button"
                  onClick={() => toggleServiceActive(svc)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    svc.isActive
                      ? 'border-surface-border bg-surface-bg text-navy-900 hover:bg-surface-muted'
                      : 'border-emerald-500/40 bg-emerald-50 text-emerald-800'
                  }`}
                  aria-label={svc.isActive ? 'Hide service' : 'Show service'}
                >
                  {svc.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{svc.isActive ? 'Hide' : 'Show'}</span>
                </button>

                {/* Edit Button */}
                <button
                  type="button"
                  onClick={() => openEditModal(svc)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-surface-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-gold-500/40 hover:bg-gold-soft/30"
                >
                  <Edit2 className="h-3.5 w-3.5 text-gold-text" />
                  <span>Edit</span>
                </button>

                {/* Delete Button */}
                {confirmDeleteId === svc.id ? (
                  <div className="flex items-center gap-1.5 bg-red-50 p-1 rounded-lg border border-red-200">
                    <span className="text-[11px] font-bold text-red-700 px-1">Delete?</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc.id)}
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
                    onClick={() => setConfirmDeleteId(svc.id)}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center p-2 text-slate-400 hover:text-red-600 rounded-lg border border-transparent hover:border-red-200"
                    aria-label="Delete service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
      {(isCreating || editingService) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-surface-border bg-surface-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <h3 className="text-lg font-bold text-navy-900">
                {isCreating ? 'Add New Digital Marketing Service' : `Edit: ${editingService?.title}`}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 text-text-muted hover:text-navy-900 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900">Service Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Facebook Page Setup & Optimization"
                  className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    placeholder="facebook-page-setup"
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs font-mono text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PortfolioCategory)}
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">Short Description *</label>
                <textarea
                  rows={2}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief high-impact summary of this marketing service..."
                  className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                />
              </div>

              {/* Deliverables bullet list */}
              <div className="rounded-xl border border-surface-border bg-surface-bg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider text-gold-text">
                      Deliverables & Scope (Bullet points)
                    </label>
                    <p className="text-[11px] text-text-muted">Itemized deliverables displayed on the service card</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddDeliverable}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded border border-gold-500/40 bg-gold-soft px-2.5 py-1 text-xs font-semibold text-navy-950 hover:bg-gold-500/20"
                  >
                    <Plus className="h-3 w-3 text-gold-text" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {formDeliverables.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs text-text-muted font-bold font-mono w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleDeliverableChange(idx, e.target.value)}
                        placeholder="e.g. Custom banner and logo alignment"
                        className="flex-1 rounded-md border border-surface-border bg-surface-card px-3 py-1.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDeliverable(idx)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="svc-active"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-surface-border text-navy-900 focus:ring-navy-900"
                />
                <label htmlFor="svc-active" className="text-xs font-semibold text-navy-900 cursor-pointer">
                  Service is active and visible on public website
                </label>
              </div>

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
                  disabled={saving}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gold-500 px-6 py-2 text-xs font-semibold text-navy-950 shadow-md hover:bg-gold-600 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : isCreating ? 'Create Service' : 'Update Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
