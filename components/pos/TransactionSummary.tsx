'use client';

import { Glyph } from '@/components/common/Glyph'
import { useState, useEffect } from 'react';
import type { ServiceItem } from './ServiceGrid';

export type PaymentMethod = 'CASH' | 'DEPOSIT' | 'STORE_BALANCE' | 'CUSTOMER_BALANCE';

interface TransactionSummaryProps {
  selectedService: ServiceItem | null;
  accountNumber: string;
  amount: number;
  onProcess: (method: PaymentMethod, cashReceived: number) => void;
  processing?: boolean;
}

export function TransactionSummary({
  selectedService,
  accountNumber,
  amount,
  onProcess,
  processing = false,
}: TransactionSummaryProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [cashReceivedRaw, setCashReceivedRaw] = useState('');

  const adminFee = selectedService?.adminFee ?? 0;
  const total = amount + adminFee;
  const cashReceived = parseInt(cashReceivedRaw.replace(/\D/g, '') || '0', 10);

  const nameLower = (selectedService?.name || '').toLowerCase();
  const cfType = selectedService?.cashflowType;

  const isTarikTunai = cfType === 'REDUCE_CASH' || nameLower.includes('tarik');
  const isTransfer = cfType?.startsWith('TRANSFER') || nameLower.includes('transfer');
  const isSetorTunai = cfType === 'ADD_CASH' || nameLower.includes('setor');

  // Set default method when service changes
  useEffect(() => {
    if (isTransfer) {
      if (cfType === 'TRANSFER_CUSTOMER_BALANCE') {
        setPaymentMethod('CUSTOMER_BALANCE');
      } else {
        setPaymentMethod('STORE_BALANCE');
      }
    } else if (isTarikTunai) {
      if (selectedService?.adminFeeRule === 'MANDATORY_DEDUCTED') {
        setPaymentMethod('DEPOSIT');
      } else if (selectedService?.adminFeeRule === 'MANDATORY_CASH') {
        setPaymentMethod('CASH');
      } else {
        setPaymentMethod('DEPOSIT'); // default flexible tarik is gabung potong saldo
      }
    } else {
      setPaymentMethod('CASH');
    }
  }, [selectedService, isTransfer, isTarikTunai, cfType]);

  // Reset cash input when amount or service changes
  useEffect(() => {
    setCashReceivedRaw('');
  }, [amount, selectedService]);

  const formatRp = (val: number) =>
    'Rp ' + val.toLocaleString('id-ID');

  const handleCashInput = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    setCashReceivedRaw(cleaned ? parseInt(cleaned, 10).toLocaleString('id-ID') : '');
  };

  const isRefMissing = selectedService?.requiresCustomerRef && !accountNumber.trim();
  const canProcess = selectedService && amount > 0 && !isRefMissing;

  // Calculate required cash from customer
  let requiredCashAmount = 0;
  if (isTransfer) {
    requiredCashAmount = paymentMethod === 'STORE_BALANCE' ? total : adminFee;
  } else if (isSetorTunai) {
    requiredCashAmount = total;
  } else if (isTarikTunai) {
    requiredCashAmount = paymentMethod === 'CASH' ? adminFee : 0;
  } else {
    requiredCashAmount = total;
  }

  const change = (paymentMethod === 'CASH' || isSetorTunai || (isTransfer && paymentMethod === 'STORE_BALANCE'))
    ? cashReceived - requiredCashAmount
    : 0;

  const isCashValid = requiredCashAmount === 0 || (cashReceived >= requiredCashAmount);

  return (
    <div className="flex flex-col bg-surface">
      {/* Title Header */}
      <div className="flex items-center gap-2.5 px-5 py-4 bg-brand-dark">
        <div className="w-1 h-4 rounded-full bg-brand-terracotta" />
        <h2 className="text-[13px] font-black uppercase tracking-wider text-white/90">
          Ringkasan Transaksi
        </h2>
      </div>

      <div className="flex flex-1 flex-col gap-0 overflow-y-auto">
        {!selectedService ? (
          <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white border border-brand-beige shadow-xs flex items-center justify-center text-3xl mb-4">
              <Glyph e="🧾" />
            </div>
            <h3 className="text-[15px] font-extrabold text-brand-dark">Belum Ada Transaksi</h3>
            <p className="text-[12px] text-brand-charcoal/60 mt-1 max-w-[300px] leading-relaxed">
              Pilih layanan pada katalog di atas untuk memulai kalkulasi kasir.
            </p>
            {/* Alur Cepat */}
            <div className="mt-5 w-full max-w-sm grid grid-cols-3 gap-3">
              {[
                { step: '1', label: 'Pilih Layanan', icon: '🧾' },
                { step: '2', label: 'Input Nominal', icon: '💰' },
                { step: '3', label: 'Proses Struk', icon: '🖨️' },
              ].map(({ step, label, icon }) => (
                <div key={step} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white border border-brand-beige shadow-2xs">
                  <span className="text-xl"><Glyph e={icon} /></span>
                  <span className="text-[10px] font-black text-brand-terracotta uppercase tracking-wider">#{step}</span>
                  <span className="text-[11px] font-semibold text-brand-charcoal text-center leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Service Info */}
            <div className="px-5 py-4 border-b border-brand-beige/50">
              <div className="flex flex-col gap-2.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-brand-charcoal/60">Layanan</span>
                  <span className="font-semibold text-brand-charcoal text-right max-w-[55%]">
                    {selectedService.name}
                  </span>
                </div>
                {accountNumber && (
                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/60">No. Rek / ID</span>
                    <span className="font-semibold text-brand-charcoal font-mono">{accountNumber}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-brand-charcoal/60">Nominal</span>
                  <span className="font-semibold text-brand-charcoal">
                    {amount > 0 ? formatRp(amount) : '—'}
                  </span>
                </div>
                {adminFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/60">Biaya Admin</span>
                    <span className="font-semibold text-brand-charcoal">{formatRp(adminFee)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Total Header */}
            <div className="relative px-5 py-5 border-b border-brand-beige  bg-brand-dark  overflow-hidden">
              {/* Decorative circle */}
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/5" />
              <div className="absolute -right-2 -bottom-8 w-20 h-20 rounded-full bg-white/5" />
              <div className="relative">
                <span className="text-[11px] font-bold text-white/60 uppercase tracking-widest block mb-1">
                  {isTransfer && paymentMethod === 'CUSTOMER_BALANCE' ? 'Admin Jasa' : 'Total Transaksi'}
                </span>
                <span className="text-[30px] font-black text-white leading-none">
                  {amount > 0
                    ? (isTransfer && paymentMethod === 'CUSTOMER_BALANCE' ? formatRp(adminFee) : formatRp(total))
                    : 'Rp —'}
                </span>
              </div>
            </div>

        {/* SKENARIO 1: TRANSFER BANK */}
        {isTransfer && (
          <div className="px-5 py-4 border-b border-brand-beige/50 space-y-2.5 bg-white/40">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3 rounded-full bg-blue-400" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/70">
                Sumber Rekening Transfer
              </p>
            </div>

            {cfType === 'TRANSFER_STORE_BALANCE' && (
              <div className="p-3 bg-brand-cream/50 border border-brand-beige rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-brand-dark font-bold text-[12px]">
                  <span className="text-[16px]"><Glyph e="🏦" /></span>
                  <span>Rekening BRILink (Saldo Toko)</span>
                </div>
                <span className="text-[10px] bg-brand-dark text-white px-2 py-0.5 rounded font-bold">TERKUNCI</span>
              </div>
            )}

            {cfType === 'TRANSFER_CUSTOMER_BALANCE' && (
              <div className="p-3 bg-brand-cream/50 border border-brand-beige rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-brand-dark font-bold text-[12px]">
                  <span className="text-[16px]"><Glyph e="👤" /></span>
                  <span>Rekening Nasabah (Mini ATM EDC)</span>
                </div>
                <span className="text-[10px] bg-brand-dark text-white px-2 py-0.5 rounded font-bold">TERKUNCI</span>
              </div>
            )}

            {cfType !== 'TRANSFER_STORE_BALANCE' && cfType !== 'TRANSFER_CUSTOMER_BALANCE' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('STORE_BALANCE')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 py-2.5 px-2 text-[11.5px] font-bold transition-all cursor-pointer ${
                      paymentMethod === 'STORE_BALANCE'
                        ? 'border-brand-dark bg-brand-dark text-white shadow-xs'
                        : 'border-brand-beige bg-white text-brand-charcoal/70 hover:border-brand-bluegray'
                    }`}
                  >
                    <span className="text-[18px]"><Glyph e="🏦" /></span>
                    <span>Rekening BRILink</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CUSTOMER_BALANCE')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 py-2.5 px-2 text-[11.5px] font-bold transition-all cursor-pointer ${
                      paymentMethod === 'CUSTOMER_BALANCE'
                        ? 'border-brand-dark bg-brand-dark text-white shadow-xs'
                        : 'border-brand-beige bg-white text-brand-charcoal/70 hover:border-brand-bluegray'
                    }`}
                  >
                    <span className="text-[18px]"><Glyph e="👤" /></span>
                    <span>Rekening Nasabah</span>
                  </button>
                </div>

                {paymentMethod === 'STORE_BALANCE' ? (
                  <div className="p-2.5 bg-brand-cream/50 border border-brand-beige rounded-xl text-[11px] text-brand-charcoal space-y-1">
                    <div className="flex justify-between font-extrabold">
                      <span>Saldo Toko Terpotong:</span>
                      <span className="font-mono text-rose-600">-{formatRp(amount)}</span>
                    </div>
                    <div className="flex justify-between font-extrabold border-t border-brand-beige/80 pt-0.5">
                      <span>Nasabah Wajib Setor Tunai:</span>
                      <span className="font-mono text-brand-dark">+{formatRp(total)}</span>
                    </div>
                    <p className="text-[10px] text-brand-charcoal/60 pt-0.5 leading-tight">
                      <Glyph e="💡" className="mr-1" /> Kasir mentransfer dari saldo toko, nasabah menyetorkan uang tunai nominal + admin ke laci kasir.
                    </p>
                  </div>
                ) : (
                  <div className="p-2.5 bg-brand-cream/50 border border-brand-beige rounded-xl text-[11px] text-brand-charcoal space-y-1">
                    <div className="flex justify-between font-extrabold">
                      <span>Saldo Digital Toko:</span>
                      <span className="font-mono text-emerald-600">Rp 0 (Aman)</span>
                    </div>
                    <div className="flex justify-between font-extrabold border-t border-brand-beige/80 pt-0.5">
                      <span>Nasabah Bayar Admin Tunai:</span>
                      <span className="font-mono text-brand-terracotta">+{formatRp(adminFee)}</span>
                    </div>
                    <p className="text-[10px] text-brand-charcoal/60 pt-0.5 leading-tight">
                      <Glyph e="💡" className="mr-1" /> Nasabah gesek kartu ATM di Mini ATM EDC. Saldo toko tidak berkurang, kas laci bertambah uang admin tunai.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SKENARIO 2: TARIK TUNAI */}
        {isTarikTunai && (
          <div className="px-5 py-4 border-b border-brand-beige/50 space-y-2.5 bg-white/40">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3 rounded-full bg-amber-400" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/70">
                Metode Penagihan Biaya Admin
              </p>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('DEPOSIT')}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 py-2.5 px-2 text-[11.5px] font-bold transition-all cursor-pointer ${
                    paymentMethod === 'DEPOSIT'
                      ? 'border-brand-dark bg-brand-dark text-white shadow-xs'
                      : 'border-brand-beige bg-white text-brand-charcoal/70 hover:border-brand-bluegray'
                  }`}
                >
                  <span className="text-[18px]"><Glyph e="💳" /></span>
                  <span>Potong Saldo (Gabung)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH')}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 py-2.5 px-2 text-[11.5px] font-bold transition-all cursor-pointer ${
                    paymentMethod === 'CASH'
                      ? 'border-brand-dark bg-brand-dark text-white shadow-xs'
                      : 'border-brand-beige bg-white text-brand-charcoal/70 hover:border-brand-bluegray'
                  }`}
                >
                  <span className="text-[18px]"><Glyph e="💵" /></span>
                  <span>Tunai Pas (Pisah)</span>
                </button>
              </div>

              {paymentMethod === 'DEPOSIT' ? (
                <div className="p-2.5 bg-brand-cream/50 border border-brand-beige rounded-xl text-[11px] text-brand-charcoal space-y-1">
                  <div className="flex justify-between font-extrabold">
                    <span>Gesek EDC / Masuk Saldo:</span>
                    <span className="font-mono text-brand-dark">+{formatRp(total)}</span>
                  </div>
                  <div className="flex justify-between text-brand-charcoal/70">
                    <span>Kas Fisik Laci Diserahkan:</span>
                    <span className="font-mono font-bold text-rose-600">-{formatRp(amount)}</span>
                  </div>
                  <p className="text-[10px] text-brand-charcoal/60 pt-0.5 leading-tight">
                    <Glyph e="💡" className="mr-1" /> Biaya admin <strong>{formatRp(adminFee)}</strong> sudah digabung dalam gesekan kartu nasabah. Nasabah tidak perlu bayar uang tunai.
                  </p>
                </div>
              ) : (
                <div className="p-2.5 bg-brand-cream/50 border border-brand-beige rounded-xl text-[11px] text-brand-charcoal space-y-1">
                  <div className="flex justify-between font-extrabold">
                    <span>Gesek EDC / Masuk Saldo:</span>
                    <span className="font-mono text-brand-dark">+{formatRp(amount)}</span>
                  </div>
                  <div className="flex justify-between text-brand-charcoal/70">
                    <span>Kas Fisik Laci Diserahkan:</span>
                    <span className="font-mono font-bold text-rose-600">-{formatRp(amount)}</span>
                  </div>
                  <div className="flex justify-between text-brand-terracotta font-bold border-t border-brand-beige/80 pt-0.5">
                    <span>Nasabah Bayar Admin Tunai:</span>
                    <span className="font-mono">+{formatRp(adminFee)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SKENARIO 3: SETOR TUNAI & PPOB */}
        {!isTransfer && !isTarikTunai && (
          <div className="px-5 py-4 border-b border-brand-beige/50 space-y-2 bg-white/40">
            <div className="flex items-center gap-2">
              <div className="w-1 h-3 rounded-full bg-emerald-400" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/70">
                Metode Pembayaran Pelanggan
              </p>
            </div>
            <div className="p-3 bg-brand-cream/50 border border-brand-beige rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand-dark font-bold text-[12px]">
                <span className="text-[16px]"><Glyph e="💵" /></span>
                <span>Tunai (Pelanggan Menyerahkan Uang Fisik Penuh)</span>
              </div>
              <span className="text-[10px] bg-brand-dark text-white px-2 py-0.5 rounded font-bold">TUNAI</span>
            </div>
          </div>
        )}

        {/* Kalkulator Uang Masuk & Kembalian */}
        {requiredCashAmount > 0 && (
          <div className="px-5 py-4 border-b border-brand-beige/50 bg-white/40">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-0.5">
                <div className="w-1 h-3 rounded-full bg-brand-terracotta" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/70">Kalkulator Kasir</span>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/60">
                    Uang Fisik Diterima <span className="text-brand-terracotta">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setCashReceivedRaw(requiredCashAmount.toLocaleString('id-ID'))}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold text-white bg-brand-dark hover:bg-brand-dark-hover rounded-full shadow-2xs hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer select-none"
                    title="Klik untuk mengisi nominal uang pas otomatis"
                  >
                    <span className="font-extrabold">Uang Pas</span>
                    <span className="text-white/60">•</span>
                    <span className="font-mono font-black">{formatRp(requiredCashAmount)}</span>
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-[13px] font-bold text-brand-charcoal/40">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cashReceivedRaw}
                    onChange={(e) => handleCashInput(e.target.value)}
                    placeholder={requiredCashAmount.toLocaleString('id-ID')}
                    className={`w-full rounded-xl border py-3 pl-10 pr-4 text-[16px] font-bold placeholder:text-brand-charcoal/30 focus:outline-none transition-all ${
                      cashReceived > 0 && !isCashValid
                        ? 'border-rose-300 bg-rose-50/50 text-rose-900 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.1)]'
                        : isCashValid && cashReceived > 0
                          ? 'border-emerald-300 bg-emerald-50/30 text-emerald-900 focus:border-emerald-500 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.1)]'
                          : 'border-brand-beige bg-white text-brand-charcoal focus:border-brand-dark focus:shadow-[0_0_0_3px_rgba(83,105,114,0.12)]'
                    }`}
                  />
                </div>

                {/* Quick Tender Additional Chips */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50 mr-0.5">
                    Tambah Cepat:
                  </span>
                  {[20000, 50000, 100000, 200000].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => {
                        const cur = parseInt(cashReceivedRaw.replace(/\D/g, '') || '0', 10);
                        setCashReceivedRaw((cur + inc).toLocaleString('id-ID'));
                      }}
                      className="px-2.5 py-1 rounded-lg border border-brand-beige bg-white hover:border-brand-bluegray hover:bg-brand-cream/70 text-[11px] font-bold text-brand-charcoal transition-all cursor-pointer shadow-2xs active:scale-95"
                    >
                      +{inc >= 1000 ? `${inc / 1000}rb` : inc}
                    </button>
                  ))}
                  {cashReceived > 0 && (
                    <button
                      type="button"
                      onClick={() => setCashReceivedRaw('')}
                      className="ml-auto px-2 py-0.5 rounded-lg text-[10.5px] font-bold text-brand-charcoal/50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              <div className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                change < 0 && cashReceived > 0
                  ? 'bg-rose-50 border-rose-200'
                  : 'bg-brand-cream/70 border-brand-beige'
              }`}>
                <span className={`text-[13px] font-bold ${change < 0 && cashReceived > 0 ? 'text-rose-700' : 'text-brand-charcoal'}`}>
                  {change < 0 && cashReceived > 0 ? 'Kurang Bayar' : 'Kembalian'}
                </span>
                <span className={`text-[22px] font-black ${
                  cashReceived === 0
                    ? 'text-brand-charcoal/40'
                    : change >= 0
                      ? 'text-brand-terracotta'
                      : 'text-rose-600'
                }`}>
                  {cashReceived > 0 ? formatRp(Math.abs(change)) : 'Rp —'}
                </span>
              </div>
              {change < 0 && cashReceived > 0 && (
                <p className="text-[11px] text-rose-600 font-bold text-center">
                  <Glyph e="⚠" className="mr-1" /> Uang diterima kurang {formatRp(Math.abs(change))} dari total tagihan
                </p>
              )}
            </div>
          </div>
        )}
          </>
        )}
      </div>

      {/* CTA Button */}
      <div className="border-t border-brand-beige p-4  bg-brand-cream/50 ">
        <button
          onClick={() => canProcess && isCashValid && onProcess(paymentMethod, cashReceived)}
          disabled={!canProcess || processing || !isCashValid}
          className={`flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl text-[14px] font-bold text-white transition-all ${
            !canProcess || processing || !isCashValid
              ? 'bg-brand-bluegray/50 text-brand-charcoal/50 cursor-not-allowed'
              : 'bg-brand-terracotta hover:bg-brand-terracotta-hover shadow-md active:scale-[0.98] cursor-pointer'
          }`}
        >
          {processing ? (
            <span>Memproses...</span>
          ) : (
            <>
              <span className="text-[18px] leading-none"><Glyph e="🖨️" /></span>
              <span>
                {requiredCashAmount > 0 && cashReceived === 0
                  ? `Masukkan Uang Fisik (Min ${formatRp(requiredCashAmount)})`
                  : requiredCashAmount > 0 && !isCashValid
                    ? `Uang Kurang ${formatRp(Math.abs(change))}`
                    : 'Proses & Cetak Struk'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
