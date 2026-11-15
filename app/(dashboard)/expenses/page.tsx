'use client';

import React, { useState, useEffect, useCallback, useTransition } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AIChatDrawer } from '@/components/ai/AIChatDrawer';
import { Banknote, Plus, TrendingDown, Award, Lock, Edit3 } from 'lucide-react';
import { OwnerPageHeader } from '@/components/layout/OwnerPageHeader';
import { useAuth } from '@/lib/hooks/useAuth';
import { ExpenseModal } from './components/ExpenseModal';
import { ExpenseTable } from './components/ExpenseTable';
import { ManageCategoryModal } from './components/ManageCategoryModal';
import { formatRupiah } from '@/lib/utils/format';
import { toast } from 'sonner';
import {
  getExpenses,
  getExpenseCategories,
  createExpense,
  updateExpense,
  deleteExpense,
  createExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
  type ExpenseRow,
  type ExpenseCategoryRow,
} from '@/lib/actions/expense.actions';

// Adapter: konversi ExpenseRow dari Supabase ke format ExpenseItem untuk komponen modal
type ExpenseItem = {
  id: string;
  category: string;
  amount: number;
  description: string;
  receiptUrl?: string;
  createdAt: string;
  createdBy: string;
};

type CustomExpenseCategory = {
  id: string;
  name: string;
  code: string;
  badgeColor: string;
  sortOrder: number;
};

function toExpenseItem(row: ExpenseRow): ExpenseItem {
  return {
    id: row.id,
    category: row.expense_categories?.code ?? '',
    amount: Number(row.amount),
    description: row.description,
    receiptUrl: row.receipt_url ?? undefined,
    createdAt: `${row.expense_date}T00:00:00.000Z`,
    createdBy: '',
  };
}

function toCategoryItem(row: ExpenseCategoryRow): CustomExpenseCategory {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    badgeColor: row.badge_color,
    sortOrder: row.sort_order,
  };
}

export default function ExpensesPage() {
  const { profile, loading: authLoading } = useAuth();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [categories, setCategories] = useState<CustomExpenseCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<ExpenseItem | null>(null);

  const [isPending, startTransition] = useTransition();

  // ── Fetch data dari Supabase ──
  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    const [expRes, catRes] = await Promise.all([
      getExpenses({ month: new Date().toISOString().slice(0, 7) }),
      getExpenseCategories(),
    ]);
    if (expRes.success && expRes.data) setExpenses(expRes.data.map(toExpenseItem));
    if (catRes.success && catRes.data) setCategories(catRes.data.map(toCategoryItem));
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Auth check ──
  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#FAF8F5]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-dark"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#FAF8F5] font-sans">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-dark border-t-transparent mx-auto mb-3" />
          <span className="text-[13px] font-semibold text-brand-charcoal-muted">Memuat profil pengguna...</span>
        </div>
      </div>
    );
  }

  const isAuthorized = profile.role === 'owner' || profile.role === 'developer';

  if (!isAuthorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#FAF8F5] p-5">
        <div className="max-w-md w-full bg-white border border-brand-beige/60 rounded-3xl p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-brand-charcoal leading-tight">Akses Ditolak</h2>
            <p className="text-[12px] text-brand-charcoal-muted mt-1">
              Halaman ini berisi catatan pengeluaran rahasia (OPEX) toko dan hanya dapat diakses oleh Owner atau Developer.
            </p>
          </div>
          <button onClick={() => window.location.href = '/pos'}
            className="w-full py-2 bg-brand-terracotta hover:bg-brand-terracotta-hover text-white font-bold text-[12px] rounded-xl transition-all shadow-sm">
            Kembali ke POS Kasir
          </button>
        </div>
      </div>
    );
  }

  // ── Metrics bulan ini ──
  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const currentMonthExpenses = expenses.filter(exp => exp.createdAt.startsWith(currentMonthPrefix));
  const totalOpexThisMonth = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const categoryTotals: Record<string, number> = {};
  categories.forEach(cat => { categoryTotals[cat.code] = 0; });
  currentMonthExpenses.forEach(exp => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });
  let largestCategoryCode: string | null = null;
  let largestAmount = 0;
  Object.keys(categoryTotals).forEach(code => {
    if (categoryTotals[code] > largestAmount) {
      largestAmount = categoryTotals[code];
      largestCategoryCode = code;
    }
  });
  const largestCategoryName = largestCategoryCode
    ? (categories.find(c => c.code === largestCategoryCode)?.name || largestCategoryCode)
    : null;

  // ── Handlers ──
  const handleCreateOrUpdate = async (formData: Omit<ExpenseItem, 'id' | 'createdBy'> & { id?: string }) => {
    const categoryRow = categories.find(c => c.code === formData.category);
    if (!categoryRow) { toast.error('Pilih kategori yang valid.'); return; }

    startTransition(async () => {
      if (formData.id) {
        const res = await updateExpense(formData.id, {
          category_id: categoryRow.id,
          amount: formData.amount,
          description: formData.description,
          expense_date: formData.createdAt.slice(0, 10),
          receipt_url: formData.receiptUrl ?? null,
        });
        if (res.success) { toast.success('Pengeluaran berhasil diperbarui!'); await fetchAll(); }
        else toast.error(res.error ?? 'Gagal memperbarui pengeluaran.');
      } else {
        const res = await createExpense({
          category_id: categoryRow.id,
          amount: formData.amount,
          description: formData.description,
          expense_date: formData.createdAt.slice(0, 10),
          receipt_url: formData.receiptUrl,
        });
        if (res.success) { toast.success('Pengeluaran baru berhasil dicatat!'); await fetchAll(); }
        else toast.error(res.error ?? 'Gagal mencatat pengeluaran.');
      }
    });
    setIsModalOpen(false);
    setExpenseToEdit(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus catatan pengeluaran ini?')) return;
    startTransition(async () => {
      const res = await deleteExpense(id);
      if (res.success) { toast.success('Catatan pengeluaran berhasil dihapus.'); await fetchAll(); }
      else toast.error(res.error ?? 'Gagal menghapus pengeluaran.');
    });
  };

  const handleEditClick = (expense: ExpenseItem) => {
    setExpenseToEdit(expense);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (cat: CustomExpenseCategory) => {
    const isEdit = categories.some(c => c.id === cat.id);
    startTransition(async () => {
      if (isEdit) {
        const res = await updateExpenseCategory(cat.id, {
          name: cat.name,
          badge_color: cat.badgeColor,
          sort_order: cat.sortOrder,
        });
        if (res.success) { toast.success('Kategori diperbarui!'); await fetchAll(); }
        else toast.error(res.error ?? 'Gagal memperbarui kategori.');
      } else {
        const res = await createExpenseCategory({
          name: cat.name,
          code: cat.code,
          badge_color: cat.badgeColor,
        });
        if (res.success) { toast.success('Kategori baru ditambahkan!'); await fetchAll(); }
        else toast.error(res.error ?? 'Gagal menambahkan kategori.');
      }
    });
  };

  const handleDeleteCategory = async (id: string) => {
    startTransition(async () => {
      const res = await deleteExpenseCategory(id);
      if (res.success) { toast.success('Kategori berhasil dihapus.'); await fetchAll(); }
      else toast.error(res.error ?? 'Gagal menghapus kategori.');
    });
  };

  const enrichedCategories = categories.map(cat => ({
    ...cat,
    expensesCount: expenses.filter(exp => exp.category === cat.code).length,
  }));

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#FAF8F5] relative">
      <div className="hidden lg:block"><Sidebar /></div>
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-xs" onClick={() => setIsMobileSidebarOpen(false)} />
          <div className="relative flex w-auto bg-white shadow-2xl"><Sidebar onClose={() => setIsMobileSidebarOpen(false)} /></div>
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <OwnerPageHeader
          emoji="💸"
          title="Pengeluaran Toko (OPEX)"
          subtitle="Pencatatan & pengawasan pengeluaran operasional toko harian"
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-dark"></div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
                {/* Total OPEX Bulan Ini */}
                <div className="bg-white rounded-2xl border-t-[3px] border-t-rose-500 border border-brand-beige/70 p-4.5 shadow-xs space-y-3 bg-gradient-to-b from-rose-50/20 via-white to-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">Total OPEX Bulan Ini</span>
                    <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-[18px]">
                      📉
                    </div>
                  </div>
                  <div>
                    <p className="text-[20px] font-black text-brand-charcoal leading-tight tabular-nums">
                      {formatRupiah(totalOpexThisMonth)}
                    </p>
                    <p className="text-[10px] text-brand-charcoal-muted mt-1">Akumulasi pengeluaran operasional toko bulan berjalan</p>
                  </div>
                  <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
                    <span>Periode Berjalan</span>
                    <span className="text-rose-600 font-bold">Beban Operasional</span>
                  </div>
                </div>

                {/* Kategori Terbesar */}
                <div className="bg-white rounded-2xl border-t-[3px] border-t-amber-500 border border-brand-beige/70 p-4.5 shadow-xs space-y-3 bg-gradient-to-b from-amber-50/20 via-white to-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">Kategori Terbesar</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[18px]">
                      🏷️
                    </div>
                  </div>
                  <div>
                    <p className="text-[18px] font-black text-brand-charcoal leading-tight truncate">
                      {largestCategoryName || 'Belum Ada Data'}
                    </p>
                    <p className="text-[10px] text-brand-charcoal-muted mt-1 truncate">
                      {largestCategoryCode
                        ? `Alokasi Terbesar: ${formatRupiah(largestAmount)} (${((largestAmount / totalOpexThisMonth) * 100).toFixed(1)}%)`
                        : 'Tidak ada pengeluaran bulan ini'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
                    <span>Alokasi Dominan</span>
                    <span className="text-brand-charcoal font-bold">{largestCategoryCode || '-'}</span>
                  </div>
                </div>
              </div>

              {categories.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-brand-beige p-10 text-center space-y-3">
                  <p className="text-brand-charcoal font-semibold text-[13px]">Belum ada kategori pengeluaran.</p>
                  <p className="text-brand-charcoal-muted text-[11px]">Tambahkan kategori pengeluaran terlebih dahulu untuk mulai mencatat pengeluaran operasional toko.</p>
                  <button
                    onClick={() => setIsCatModalOpen(true)}
                    className="inline-flex items-center gap-1.5 py-1.5 px-3.5 bg-brand-terracotta hover:bg-brand-terracotta-hover text-white text-[12px] font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Kelola Kategori</span>
                  </button>
                </div>
              ) : (
                <ExpenseTable
                  expenses={expenses}
                  onEdit={handleEditClick}
                  onDelete={handleDelete}
                  categories={categories}
                  onAddExpense={() => { setExpenseToEdit(null); setIsModalOpen(true); }}
                  onManageCategories={() => setIsCatModalOpen(true)}
                />
              )}

              <div className="h-4" />
            </>
          )}
        </main>
      </div>

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setExpenseToEdit(null); }}
        onSave={handleCreateOrUpdate}
        expenseToEdit={expenseToEdit}
        categories={categories}
        onAddCategory={handleSaveCategory}
      />

      <ManageCategoryModal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        categories={enrichedCategories}
        onSaveCategory={handleSaveCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <AIChatDrawer />
    </div>
  );
}
