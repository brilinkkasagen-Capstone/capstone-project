'use client';

import type { ServiceItem } from './ServiceGrid';

interface TransactionFormProps {
  selectedService: ServiceItem | null;
  accountNumber: string;
  amount: number;
  onAccountNumberChange: (v: string) => void;
  onAmountChange: (v: number) => void;
  recommendedNominals?: number[];
}

export function TransactionForm({
  selectedService,
  accountNumber,
  amount,
  onAccountNumberChange,
  onAmountChange,
  recommendedNominals = [100000, 200000, 500000, 1000000, 2000000],
}: TransactionFormProps) {
  if (!selectedService) {
    return (
      <div className="flex flex-col gap-0 rounded-2xl border border-brand-beige overflow-hidden shadow-sm">
        <div className="flex items-center gap-2.5 px-5 py-4 bg-brand-dark">
          <div className="w-1 h-4 rounded-full bg-brand-terracotta" />
          <h2 className="text-[13px] font-black uppercase tracking-wider text-white/90">Input Transaksi</h2>
        </div>
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center bg-[#FAF8F5]">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-brand-beige shadow-xs text-2xl">
            ✨
          </div>
          <p className="text-[14px] font-bold text-brand-dark">Pilih jenis layanan di atas</p>
          <p className="mt-1 text-[12px] text-brand-charcoal/60">Klik salah satu kartu transaksi di katalog untuk memulai input</p>
        </div>
      </div>
    );
  }

  const formatDisplay = (val: number) =>
    val > 0 ? val.toLocaleString('id-ID') : '';

  const handleAmountInput = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    onAmountChange(cleaned ? parseInt(cleaned, 10) : 0);
  };

  const nameLower = selectedService.name.toLowerCase();
  const idLower = selectedService.id.toLowerCase();
  const needsAccountNumber =
    Boolean(selectedService.requiresCustomerRef) ||
    Boolean(selectedService.customerRefLabel) ||
    ['transfer', 'setor', 'tarik', 'ppob', 'pln', 'pulsa'].some((kw) =>
      nameLower.includes(kw) || idLower.includes(kw)
    );

  const refLabel = selectedService.customerRefLabel || (nameLower.includes('transfer') ? 'Nomor Rekening Tujuan' : 'Nomor Rekening / ID Pelanggan');

  const formatChipLabel = (n: number) => {
    if (n >= 1000000) {
      const millions = n / 1000000;
      return `${millions % 1 === 0 ? millions : millions.toLocaleString('id-ID')} Jt`;
    }
    if (n >= 1000) {
      return `${n / 1000}rb`;
    }
    return n.toLocaleString('id-ID');
  };

  const nominalOptions = recommendedNominals && recommendedNominals.length > 0
    ? recommendedNominals
    : [50000, 100000, 200000, 500000, 1000000];

  return (
    <div className="flex flex-col gap-0 rounded-2xl border border-brand-beige overflow-hidden shadow-sm">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2.5 px-5 py-4 bg-brand-dark">
        <div className="flex items-center gap-2.5">
          <div className="w-1 h-4 rounded-full bg-brand-terracotta" />
          <h2 className="text-[13px] font-black uppercase tracking-wider text-white/90">Input Transaksi</h2>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10">
          <span className="text-[16px] leading-none shrink-0">{selectedService.icon}</span>
          <span className="text-[12px] font-bold text-white/90 truncate max-w-[160px]">{selectedService.name}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5 bg-[#FAF8F5]">

      {/* Nomor Rekening / ID Pelanggan */}
      {needsAccountNumber && (
        <div>
          <label className="mb-1.5 block text-[12px] font-bold text-brand-charcoal">
            {refLabel} <span className="text-brand-terracotta">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => onAccountNumberChange(e.target.value)}
              placeholder={`Masukkan ${refLabel.toLowerCase()}...`}
              className="w-full rounded-xl border border-brand-beige bg-white py-3 px-4 text-[14px] font-bold text-brand-charcoal placeholder:text-brand-charcoal/40 focus:border-brand-dark focus:outline-none focus:shadow-[0_0_0_3px_rgba(83,105,114,0.12)] transition-all font-mono"
            />
          </div>
        </div>
      )}

      {/* Nominal */}
      <div>
        <label className="mb-1.5 block text-[12px] font-bold text-brand-charcoal">
          Nominal Transaksi <span className="text-brand-terracotta">*</span>
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-4 text-[16px] font-bold text-brand-charcoal/40">Rp</span>
          <input
            type="text"
            inputMode="numeric"
            value={formatDisplay(amount)}
            onChange={(e) => handleAmountInput(e.target.value)}
            placeholder="0"
            className="w-full rounded-xl border border-brand-beige bg-white py-3.5 pl-12 pr-4 text-[22px] font-black text-brand-dark placeholder:text-brand-charcoal/30 focus:border-brand-dark focus:outline-none focus:shadow-[0_0_0_3px_rgba(83,105,114,0.12)] transition-all font-mono"
          />
        </div>
      </div>

        {/* Quick Chips */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/50 mb-2 block">
            Pilihan Cepat Nominal
          </span>
          <div className="flex flex-wrap gap-2">
            {nominalOptions.map((val) => {
              const isSelected = amount === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onAmountChange(val)}
                  className={`
                    group relative inline-flex items-center gap-1 rounded-xl px-4 py-2 text-[12px] font-bold
                    transition-all duration-200 ease-out
                    ${isSelected
                      ? 'bg-gradient-to-b from-brand-dark to-[#45575F] text-white shadow-[0_2px_10px_rgba(83,105,114,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] scale-[1.04]'
                      : 'bg-white/80 backdrop-blur-sm border border-brand-beige/80 text-brand-charcoal/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-brand-dark/30 hover:bg-white hover:shadow-[0_3px_12px_rgba(83,105,114,0.12)] hover:scale-[1.03] hover:text-brand-charcoal active:scale-[0.97]'
                    }
                  `}
                >
                  {/* Rp prefix badge on selected */}
                  {isSelected && (
                    <span className="text-[10px] font-black text-white/60 tracking-tight">Rp</span>
                  )}
                  <span>{formatChipLabel(val)}</span>
                  {/* Glow accent bar */}
                  {isSelected && (
                    <span className="absolute -bottom-px left-2.5 right-2.5 h-[2px] rounded-full bg-gradient-to-r from-brand-terracotta/50 via-brand-terracotta to-brand-terracotta/50" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
