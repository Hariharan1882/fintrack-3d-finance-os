import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Edit3, Plus, Tag, Trash2 } from 'lucide-react';
import { categoriesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { AVAILABLE_ICONS, CategoryIcon } from '../components/IconResolver';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Category, TransactionType } from '../types';
import { CATEGORY_COLORS, extractErrorMessage } from '../utils/format';

interface CatForm {
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export function CategoriesPage() {
  const toast = useToast();
  const [tab, setTab] = useState<TransactionType>('EXPENSE');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  const form = useForm<CatForm>({ defaultValues: { name: '', type: 'EXPENSE', icon: 'tag', color: '#10B981' } });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setCategories(await categoriesApi.list());
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', type: tab, icon: 'tag', color: tab === 'INCOME' ? '#10B981' : '#22D3EE' });
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    form.reset({ name: c.name, type: c.type, icon: c.icon, color: c.color });
    setModalOpen(true);
  };

  const onSubmit = async (vals: CatForm) => {
    setBusy(true);
    try {
      if (editing) {
        await categoriesApi.update(editing.id, vals);
        toast.success('Category updated.');
      } else {
        await categoriesApi.create(vals);
        toast.success('Category created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await categoriesApi.remove(deleting.id);
      toast.success('Category deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const visible = categories.filter((c) => c.type === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Taxonomy</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
            <Tag className="w-7 h-7 text-emerald-400" /> Categories
          </h1>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary self-start">
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      <div className="inline-flex p-1 rounded-2xl border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
        {(['EXPENSE', 'INCOME'] as TransactionType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition ${tab === t ? 'bg-emerald-500/20 text-emerald-400' : ''}`}
            style={tab !== t ? { color: 'var(--text-secondary)' } : undefined}
          >
            {t === 'EXPENSE' ? 'Expense' : 'Income'} ({categories.filter((c) => c.type === t).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 skeleton" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visible.map((c) => (
            <div key={c.id} className="glass-card p-4 flex items-center justify-between gap-3 hover:border-emerald-500/35 transition">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                  style={{ background: `${c.color}1F`, borderColor: `${c.color}48` }}
                >
                  <CategoryIcon name={c.icon} color={c.color} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{c.name}</p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {c.defaultCategory ? 'Default' : 'Custom'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`} className="p-2 rounded-lg hover:bg-emerald-500/12 text-emerald-400 cursor-pointer">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`} className="p-2 rounded-lg hover:bg-rose-500/12 text-rose-400 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'New Category'}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="ft-label">Name *</label>
            <input id="cat-name" className="ft-input" placeholder="e.g., Fitness, Side Hustle" {...form.register('name', { required: true })} />
          </div>
          <div>
            <label htmlFor="cat-type" className="ft-label">Type</label>
            <select id="cat-type" className="ft-select" {...form.register('type')}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          <div>
            <label className="ft-label">Color</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((color) => {
                const active = form.watch('color') === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => form.setValue('color', color)}
                    className={`w-7 h-7 rounded-full cursor-pointer transition ${active ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'}`}
                    style={{ background: color }}
                  />
                );
              })}
            </div>
          </div>
          <div>
            <label className="ft-label">Icon</label>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {AVAILABLE_ICONS.map((iconName) => {
                const active = form.watch('icon') === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => form.setValue('icon', iconName)}
                    className={`h-10 rounded-xl border flex items-center justify-center cursor-pointer transition ${active ? 'border-emerald-400 bg-emerald-500/20' : 'hover:bg-white/5'}`}
                    style={!active ? { borderColor: 'var(--border-subtle)' } : undefined}
                    title={iconName}
                  >
                    <CategoryIcon name={iconName} color={active ? '#34D399' : undefined} className="w-4.5 h-4.5" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Category?"
        message={`Delete "${deleting?.name}"? Categories used by existing transactions, budgets, or recurring schedules cannot be deleted.`}
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
