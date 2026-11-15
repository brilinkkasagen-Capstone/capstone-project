-- ====================================================================
-- BRILink POS Digital — Patch RPC process_pos_transaction
-- Migration: 20261004000000_patch_pos_rpc_mock_auth.sql
-- Deskripsi: Menambahkan dual-auth guard pada process_pos_transaction
--            agar mendukung:
--            1. Real Users via Supabase Auth (JWT: auth.role() = 'authenticated')
--            2. Mock Sessions via Next.js Server Action (Service Role Key: auth.role() = 'service_role')
-- ====================================================================

CREATE OR REPLACE FUNCTION public.process_pos_transaction(
  p_shift_id UUID,
  p_account_id UUID,
  p_type transaction_type,
  p_amount NUMERIC(15,2),
  p_admin_fee NUMERIC(15,2),
  p_idempotency_key TEXT,
  p_user_id UUID,
  p_outlet_id UUID,
  p_bank_fee NUMERIC(15,2) DEFAULT 0.00,
  p_payment_method TEXT DEFAULT 'CASH'
)
RETURNS JSONB AS $$
DECLARE
  v_auth_uid UUID;
  v_effective_user_id UUID;
  v_transaction_id UUID;
  v_total_cash_change NUMERIC(15,2);
  v_digital_change NUMERIC(15,2);
  v_balance_before NUMERIC(15,2);
  v_balance_after NUMERIC(15,2);
  v_mutation_type mutation_type;
  v_shift_status shift_status;
BEGIN
  -- ============================================================
  -- 0. DUAL-AUTH GUARD: Verifikasi Identitas Penelpon
  -- ============================================================
  IF auth.role() = 'authenticated' THEN
    -- Jalur User Real (JWT Supabase Auth): Wajib valid & cocok
    v_auth_uid := auth.uid();
    IF v_auth_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED: Token sesi tidak valid.';
    END IF;
    IF v_auth_uid <> p_user_id THEN
      RAISE EXCEPTION 'UNAUTHORIZED_IDENTITY: Identitas penelpon tidak cocok dengan parameter kasir.';
    END IF;
    v_effective_user_id := v_auth_uid;
  ELSIF auth.role() = 'service_role' THEN
    -- Jalur Service Role (Mock Session Server Action Next.js)
    -- Service role key adalah master secret di server, aman dipercaya
    IF p_user_id IS NULL THEN
      RAISE EXCEPTION 'BAD_REQUEST: Parameter p_user_id wajib disertakan.';
    END IF;
    v_effective_user_id := p_user_id;
  ELSE
    -- Akses Anon / Publik ditolak
    RAISE EXCEPTION 'UNAUTHORIZED: Autentikasi diperlukan untuk melakukan transaksi POS.';
  END IF;

  -- ============================================================
  -- 1. IDEMPOTENCY CHECK
  -- ============================================================
  IF p_idempotency_key IS NOT NULL AND p_idempotency_key <> '' THEN
    SELECT id INTO v_transaction_id FROM public.transactions WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN jsonb_build_object(
        'success', true,
        'status', 'IDEMPOTENT_SKIPPED',
        'transaction_id', v_transaction_id
      );
    END IF;
  END IF;

  -- ============================================================
  -- 2. VALIDASI SHIFT KASIR (Wajib OPEN & Sesuai Outlet & User)
  -- ============================================================
  SELECT status INTO v_shift_status FROM public.shifts
    WHERE id = p_shift_id 
      AND outlet_id = p_outlet_id 
      AND user_id = v_effective_user_id;

  IF v_shift_status IS NULL OR v_shift_status != 'OPEN' THEN
    RAISE EXCEPTION 'SHIFT_INVALID_OR_CLOSED: Shift tidak aktif atau telah ditutup.';
  END IF;

  -- ============================================================
  -- 3. LOCK REKENING & CEK SALDO (Pessimistic Concurrency Lock)
  -- ============================================================
  SELECT balance INTO v_balance_before FROM public.accounts
    WHERE id = p_account_id 
      AND outlet_id = p_outlet_id 
      AND is_deleted = FALSE
    FOR UPDATE;

  IF v_balance_before IS NULL THEN
    RAISE EXCEPTION 'ACCOUNT_NOT_FOUND: Rekening/EDC tidak ditemukan atau telah dinonaktifkan.';
  END IF;

  -- ============================================================
  -- 4. KALKULASI DUAL-BALANCE
  -- ============================================================
  IF p_type IN ('SETOR_TUNAI', 'PPOB') THEN
    -- Kasir terima kas dari nasabah, saldo digital rekening berkurang
    IF v_balance_before < p_amount THEN
      RAISE EXCEPTION 'SALDO_TIDAK_MENCUKUPI: Saldo digital rekening (%) kurang dari nominal transaksi (%).',
        v_balance_before, p_amount;
    END IF;
    v_digital_change := -p_amount;
    v_total_cash_change := p_amount + p_admin_fee;
    v_mutation_type := 'DEBIT';
  ELSIF p_type = 'TARIK_TUNAI' THEN
    -- Saldo digital bertambah (nasabah transfer ke agen), kas fisik diserahkan ke nasabah
    v_digital_change := p_amount;
    v_total_cash_change := -(p_amount - p_admin_fee);
    v_mutation_type := 'KREDIT';
  ELSE
    RAISE EXCEPTION 'INVALID_TRANSACTION_TYPE: Jenis transaksi tidak valid.';
  END IF;

  v_balance_after := v_balance_before + v_digital_change;

  -- ============================================================
  -- 5. UPDATE SALDO REKENING DIGITAL
  -- ============================================================
  UPDATE public.accounts
    SET balance = v_balance_after, updated_at = NOW()
    WHERE id = p_account_id;

  -- ============================================================
  -- 6. UPDATE ESTIMASI KAS FISIK SHIFT
  -- ============================================================
  UPDATE public.shifts
    SET expected_cash = expected_cash + v_total_cash_change
    WHERE id = p_shift_id;

  -- ============================================================
  -- 7. REKAM TRANSAKSI POS
  -- ============================================================
  INSERT INTO public.transactions (
    shift_id, account_id, outlet_id, user_id,
    type, amount, admin_fee, bank_fee,
    total_cash_change, digital_change, idempotency_key
  ) VALUES (
    p_shift_id, p_account_id, p_outlet_id, v_effective_user_id,
    p_type, p_amount, p_admin_fee, p_bank_fee,
    v_total_cash_change, v_digital_change, p_idempotency_key
  ) RETURNING id INTO v_transaction_id;

  -- ============================================================
  -- 8. REKAM MUTASI REKENING (ACCOUNT MUTATION)
  -- ============================================================
  INSERT INTO public.account_mutations (
    account_id, transaction_id, type, amount, balance_before, balance_after
  ) VALUES (
    p_account_id, v_transaction_id, v_mutation_type,
    ABS(v_digital_change), v_balance_before, v_balance_after
  );

  -- ============================================================
  -- 9. RETURN PAYLOAD SUKSES
  -- ============================================================
  RETURN jsonb_build_object(
    'success', true,
    'transaction_id', v_transaction_id,
    'digital_change', v_digital_change,
    'cash_change', v_total_cash_change,
    'new_account_balance', v_balance_after,
    'net_profit', p_admin_fee - p_bank_fee
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execution permissions
GRANT EXECUTE ON FUNCTION public.process_pos_transaction TO authenticated, service_role, anon;
