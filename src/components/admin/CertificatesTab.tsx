import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle,
  Clock,
  Edit2,
  ExternalLink,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { CertificateItem, CertificateStatus } from '../../types/cms';

interface CertificatesTabProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function CertificatesTab({ onNotify }: CertificatesTabProps) {
  const { data, updateDataLocally, refreshData } = useSiteData();
  const certificates = data.certificates;

  // Modal and editing state
  const [editingCert, setEditingCert] = useState<CertificateItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form inputs
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [status, setStatus] = useState<CertificateStatus>('completed');
  const [description, setDescription] = useState('');
  const [credentialImageUrl, setCredentialImageUrl] = useState('');

  const openCreateModal = () => {
    setEditingCert(null);
    setIsCreating(true);
    setTitle('');
    setIssuer('MOS IT BD');
    setIssueDate('');
    setStatus('completed');
    setDescription('');
    setCredentialImageUrl('[placeholder_certificate_image]');
  };

  const openEditModal = (cert: CertificateItem) => {
    setEditingCert(cert);
    setIsCreating(false);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setIssueDate(cert.issueDate);
    setStatus(cert.status);
    setDescription(cert.description);
    setCredentialImageUrl(cert.credentialImageUrl);
  };

  const closeModal = () => {
    setEditingCert(null);
    setIsCreating(false);
  };

  // Upload handler for Supabase storage 'media' bucket (max 2MB)
  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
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
        const cleanName = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'cert';
        const filePath = `certificates/${Date.now()}-${cleanName}.${ext}`;

        const { error: uploadError } = await supabase.storage.from('media').upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

        if (uploadError) {
          onNotify('error', `Upload failed: ${uploadError.message}`);
          fallbackReader(file);
        } else {
          const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(filePath);
          setCredentialImageUrl(publicUrlData.publicUrl);
          onNotify('success', 'Certificate image uploaded to Supabase Storage!');
        }
      } catch {
        fallbackReader(file);
      } finally {
        setUploadingImage(false);
      }
    } else {
      fallbackReader(file);
      setUploadingImage(false);
      onNotify('info', 'Image attached in local preview mode.');
    }
  };

  const fallbackReader = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCredentialImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !issuer.trim()) {
      onNotify('error', 'Certificate title and issuer are required');
      return;
    }

    setSaving(true);

    if (isCreating) {
      const newCert: CertificateItem = {
        id: `cert-${Date.now()}`,
        title: title.trim(),
        issuer: issuer.trim(),
        issueDate: issueDate.trim() || '25 May 2026',
        status,
        description: description.trim(),
        credentialImageUrl: credentialImageUrl.trim() || '[placeholder_certificate_image]',
        displayOrder: certificates.length + 1,
      };

      updateDataLocally((prev) => ({
        ...prev,
        certificates: [...prev.certificates, newCert],
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const { data: inserted, error } = await supabase
            .from('certificates')
            .insert({
              title: newCert.title,
              issuer: newCert.issuer,
              issue_date: newCert.issueDate,
              status: newCert.status,
              description: newCert.description,
              credential_image_url: newCert.credentialImageUrl,
              display_order: newCert.displayOrder,
            })
            .select()
            .single();

          if (error) {
            onNotify('error', `Database error: ${error.message}`);
          } else if (inserted) {
            updateDataLocally((prev) => ({
              ...prev,
              certificates: prev.certificates.map((c) => (c.id === newCert.id ? { ...c, id: inserted.id } : c)),
            }));
          }
        } catch {
          onNotify('error', 'Error connecting to database.');
        }
      }

      onNotify('success', `Certificate "${newCert.title}" added successfully!`);
    } else if (editingCert) {
      const updatedCert: CertificateItem = {
        ...editingCert,
        title: title.trim(),
        issuer: issuer.trim(),
        issueDate: issueDate.trim(),
        status,
        description: description.trim(),
        credentialImageUrl: credentialImageUrl.trim() || '[placeholder_certificate_image]',
      };

      updateDataLocally((prev) => ({
        ...prev,
        certificates: prev.certificates.map((c) => (c.id === editingCert.id ? updatedCert : c)),
      }));

      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase
            .from('certificates')
            .update({
              title: updatedCert.title,
              issuer: updatedCert.issuer,
              issue_date: updatedCert.issueDate,
              status: updatedCert.status,
              description: updatedCert.description,
              credential_image_url: updatedCert.credentialImageUrl,
              updated_at: new Date().toISOString(),
            })
            .eq('id', editingCert.id);

          if (error) {
            onNotify('error', `Failed to update certificate: ${error.message}`);
          }
        } catch {
          onNotify('error', 'Error updating certificate in database.');
        }
      }

      onNotify('success', `Certificate "${updatedCert.title}" updated successfully!`);
    }

    setSaving(false);
    closeModal();
    void refreshData();
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= certificates.length) return;

    const list = [...certificates];
    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);

    const reordered = list.map((c, idx) => ({ ...c, displayOrder: idx + 1 }));

    updateDataLocally((prev) => ({
      ...prev,
      certificates: reordered,
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        await Promise.all(
          reordered.map((c) =>
            supabase!
              .from('certificates')
              .update({ display_order: c.displayOrder, updated_at: new Date().toISOString() })
              .eq('id', c.id)
          )
        );
      } catch {
        // Fallback
      }
    }

    onNotify('success', 'Certificate display order updated');
  };

  const handleDeleteCert = async (id: string) => {
    const target = certificates.find((c) => c.id === id);
    const titleText = target?.title || 'Certificate';

    updateDataLocally((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((c) => c.id !== id),
    }));

    setConfirmDeleteId(null);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('certificates').delete().eq('id', id);
    }

    onNotify('success', `Certificate "${titleText}" deleted`);
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Certificates & Training</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Manage official credentials, completions, and ongoing training programs shown on /certificates.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-xs font-semibold text-navy-950 shadow-md hover:bg-gold-600 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certificate</span>
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {certificates.length === 0 ? (
          <div className="rounded-xl border border-surface-border bg-surface-card p-12 text-center text-xs text-text-muted">
            No certificates added yet. Click &quot;Add Certificate&quot; above.
          </div>
        ) : (
          certificates.map((cert, idx) => (
            <div
              key={cert.id}
              className="rounded-xl border border-surface-border bg-surface-card p-4 sm:p-5 shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* Image preview / placeholder */}
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-navy-950/10 flex items-center justify-center">
                  {cert.credentialImageUrl && !cert.credentialImageUrl.startsWith('[') ? (
                    <img
                      src={cert.credentialImageUrl}
                      alt={cert.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-1">
                      <Award className="mx-auto h-5 w-5 text-gold-text" />
                      <span className="text-[9px] text-text-muted leading-none block mt-0.5">Preview Pending</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-text-muted">#{idx + 1}</span>
                    <h3 className="text-base font-bold text-navy-900 truncate">{cert.title}</h3>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        cert.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-navy-950/10 text-navy-900'
                      }`}
                    >
                      {cert.status === 'completed' ? (
                        <>
                          <CheckCircle className="h-3 w-3" />
                          <span>Completed</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3" />
                          <span>Ongoing</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-navy-900">
                    {cert.issuer} • <span className="text-text-muted font-normal">{cert.issueDate}</span>
                  </p>

                  <p className="text-xs text-text-muted line-clamp-1">{cert.description}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                {/* Reorder */}
                <div className="flex items-center gap-1 border border-surface-border rounded-lg bg-surface-bg p-0.5">
                  <button
                    type="button"
                    onClick={() => handleMoveOrder(idx, 'up')}
                    disabled={idx === 0}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1 text-navy-900 hover:text-gold-text disabled:opacity-30 rounded"
                    aria-label="Move certificate up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveOrder(idx, 'down')}
                    disabled={idx === certificates.length - 1}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center p-1 text-navy-900 hover:text-gold-text disabled:opacity-30 rounded"
                    aria-label="Move certificate down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>

                {/* Edit */}
                <button
                  type="button"
                  onClick={() => openEditModal(cert)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-surface-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-gold-500/40 hover:bg-gold-soft/30"
                >
                  <Edit2 className="h-3.5 w-3.5 text-gold-text" />
                  <span>Edit</span>
                </button>

                {/* Delete */}
                {confirmDeleteId === cert.id ? (
                  <div className="flex items-center gap-1.5 bg-red-50 p-1 rounded-lg border border-red-200">
                    <span className="text-[11px] font-bold text-red-700 px-1">Delete?</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCert(cert.id)}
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
                    onClick={() => setConfirmDeleteId(cert.id)}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center p-2 text-slate-400 hover:text-red-600 rounded-lg border border-transparent hover:border-red-200"
                    aria-label="Delete certificate"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {(isCreating || editingCert) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="my-8 w-full max-w-xl rounded-2xl border border-surface-border bg-surface-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <h3 className="text-lg font-bold text-navy-900">
                {isCreating ? 'Add Training Certificate' : `Edit: ${editingCert?.title}`}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 text-text-muted hover:text-navy-900 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900">Course / Certificate Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Facebook Marketing Course"
                  className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">Issuing Organization *</label>
                  <input
                    type="text"
                    required
                    value={issuer}
                    onChange={(e) => setIssuer(e.target.value)}
                    placeholder="e.g. MOS IT BD"
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900">Date / Timeframe *</label>
                  <input
                    type="text"
                    required
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    placeholder="e.g. 25 May 2026 or Ongoing"
                    className="mt-1 block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg px-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">Status *</label>
                <div className="mt-1 flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-navy-900">
                    <input
                      type="radio"
                      name="cert-status"
                      value="completed"
                      checked={status === 'completed'}
                      onChange={() => setStatus('completed')}
                      className="text-navy-900"
                    />
                    <span>Completed (Graduated / Certified)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-navy-900">
                    <input
                      type="radio"
                      name="cert-status"
                      value="in-progress"
                      checked={status === 'in-progress'}
                      onChange={() => setStatus('in-progress')}
                      className="text-navy-900"
                    />
                    <span>Ongoing (In Training)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">Description / Focus Areas</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary of skills acquired or curriculum covered..."
                  className="mt-1 block w-full rounded-lg border border-surface-border bg-surface-bg p-3 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
                />
              </div>

              {/* Image Upload */}
              <div className="rounded-xl border border-surface-border bg-surface-bg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy-900 text-gold-text">
                    Certificate Document Image
                  </label>
                  <span className="text-[11px] text-text-muted">Max 2MB</span>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="h-18 w-28 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-surface-card flex items-center justify-center">
                    {credentialImageUrl && !credentialImageUrl.startsWith('[') ? (
                      <img src={credentialImageUrl} alt="Certificate preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-text-muted text-center p-1">No Image / Coming Soon</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border border-surface-border bg-surface-card px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-surface-muted shadow-sm">
                      <Upload className="h-3.5 w-3.5 text-gold-text" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload Image (Supabase Storage)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={credentialImageUrl}
                      onChange={(e) => setCredentialImageUrl(e.target.value)}
                      placeholder="Or enter direct image URL / [placeholder_certificate_image]"
                      className="block w-full rounded border border-surface-border bg-surface-card px-3 py-1.5 text-xs font-mono text-text-muted"
                    />
                  </div>
                </div>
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
                  disabled={saving || uploadingImage}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gold-500 px-6 py-2 text-xs font-semibold text-navy-950 shadow-md hover:bg-gold-600 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : isCreating ? 'Add Certificate' : 'Update Certificate'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
