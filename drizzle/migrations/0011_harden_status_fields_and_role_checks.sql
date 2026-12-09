-- 1. Provider verifications: non-admin writes are always pending
CREATE OR REPLACE FUNCTION public.enforce_verification_status_integrity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  NEW.status := 'pending'::verification_status;
  NEW.reviewed_at := NULL;
  NEW.reviewed_by := NULL;
  NEW.rejection_reason := NULL;
  IF TG_OP = 'UPDATE' THEN
    NEW.provider_id := OLD.provider_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_verification_status_integrity_trg ON public.provider_verifications;
CREATE TRIGGER enforce_verification_status_integrity_trg
BEFORE INSERT OR UPDATE ON public.provider_verifications
FOR EACH ROW EXECUTE FUNCTION public.enforce_verification_status_integrity();

-- 2. Refund requests: customer inserts are always pending
CREATE OR REPLACE FUNCTION public.enforce_refund_request_integrity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  NEW.status := 'pending';
  NEW.admin_notes := NULL;
  NEW.reviewed_by := NULL;
  NEW.reviewed_at := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_refund_request_integrity_trg ON public.refund_requests;
CREATE TRIGGER enforce_refund_request_integrity_trg
BEFORE INSERT ON public.refund_requests
FOR EACH ROW EXECUTE FUNCTION public.enforce_refund_request_integrity();

-- 3. Disputes: providers cannot edit dispute rows; resolution follows re-submitted completion
DROP POLICY IF EXISTS "Providers can update disputes" ON public.job_disputes;

CREATE OR REPLACE FUNCTION public.resolve_dispute_on_recompletion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.status = 'pending_completion'
     AND OLD.status = 'disputed'
     AND NEW.provider_completed_at IS NOT NULL THEN
    UPDATE public.job_disputes
    SET status = 'resolved', resolved_at = now()
    WHERE job_id = NEW.id AND status = 'open';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS resolve_dispute_on_recompletion_trg ON public.job_requests;
CREATE TRIGGER resolve_dispute_on_recompletion_trg
AFTER UPDATE ON public.job_requests
FOR EACH ROW EXECUTE FUNCTION public.resolve_dispute_on_recompletion();

-- 4. Jobs: restrict customer-driven status changes
CREATE OR REPLACE FUNCTION public.prevent_customer_payment_field_changes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_server_adjustment BOOLEAN := COALESCE(current_setting('app.server_price_adjustment', true), 'off') = 'on';
BEGIN
  IF OLD.customer_id = auth.uid()
     AND OLD.accepted_provider_id IS DISTINCT FROM auth.uid()
     AND NOT has_role(auth.uid(), 'admin') THEN

    IF OLD.status IS DISTINCT FROM NEW.status THEN
      IF NEW.status = 'completed'
         AND OLD.status = 'pending_completion'
         AND OLD.provider_completed_at IS NOT NULL THEN
        NULL;
      ELSIF NEW.status = 'disputed' AND OLD.status IN ('pending_completion', 'completed') THEN
        NULL;
      ELSIF NEW.status = 'cancelled' AND OLD.status = 'open' AND OLD.accepted_provider_id IS NULL THEN
        NULL;
      ELSE
        RAISE EXCEPTION 'Customers cannot change the job status this way';
      END IF;
    END IF;

    IF OLD.payment_status IS DISTINCT FROM NEW.payment_status THEN
      RAISE EXCEPTION 'Customers cannot modify payment_status';
    END IF;

    IF OLD.payment_reference IS DISTINCT FROM NEW.payment_reference THEN
      RAISE EXCEPTION 'Customers cannot modify payment_reference';
    END IF;

    IF OLD.payment_confirmed_at IS DISTINCT FROM NEW.payment_confirmed_at THEN
      RAISE EXCEPTION 'Customers cannot modify payment_confirmed_at';
    END IF;

    IF OLD.payment_confirmed_by IS DISTINCT FROM NEW.payment_confirmed_by THEN
      RAISE EXCEPTION 'Customers cannot modify payment_confirmed_by';
    END IF;

    IF OLD.final_price IS DISTINCT FROM NEW.final_price AND NOT v_server_adjustment THEN
      RAISE EXCEPTION 'Customers cannot modify final_price';
    END IF;

    IF OLD.platform_fee IS DISTINCT FROM NEW.platform_fee THEN
      RAISE EXCEPTION 'Customers cannot modify platform_fee';
    END IF;

    IF OLD.provider_payout IS DISTINCT FROM NEW.provider_payout THEN
      RAISE EXCEPTION 'Customers cannot modify provider_payout';
    END IF;

    IF OLD.accepted_provider_id IS DISTINCT FROM NEW.accepted_provider_id THEN
      RAISE EXCEPTION 'Customers cannot modify accepted_provider_id';
    END IF;

    IF OLD.provider_completed_at IS DISTINCT FROM NEW.provider_completed_at THEN
      RAISE EXCEPTION 'Customers cannot modify provider_completed_at';
    END IF;

    IF OLD.completed_at IS DISTINCT FROM NEW.completed_at THEN
      RAISE EXCEPTION 'Customers cannot modify completed_at';
    END IF;

    IF OLD.is_late_completion IS DISTINCT FROM NEW.is_late_completion THEN
      RAISE EXCEPTION 'Customers cannot modify is_late_completion';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- Referral rewards only for paid jobs
CREATE OR REPLACE FUNCTION public.award_referral_on_job_completion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_referral RECORD;
  v_first_completed_count INT;
BEGIN
  IF NEW.status <> 'completed' OR OLD.status = 'completed' THEN
    RETURN NEW;
  END IF;

  IF COALESCE(NEW.payment_status, 'pending') NOT IN ('paid', 'released') THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_referral
  FROM public.referrals
  WHERE referred_id = NEW.customer_id
    AND status IN ('pending','qualified');

  IF NOT FOUND THEN RETURN NEW; END IF;

  SELECT COUNT(*) INTO v_first_completed_count
  FROM public.job_requests
  WHERE customer_id = NEW.customer_id
    AND status = 'completed';

  IF v_first_completed_count > 1 THEN RETURN NEW; END IF;

  INSERT INTO public.referral_credits (user_id, source, referral_id, amount)
  VALUES (v_referral.referrer_id, 'referrer_reward', v_referral.id, 1000);

  INSERT INTO public.referral_credits (user_id, source, referral_id, amount)
  VALUES (v_referral.referred_id, 'welcome_bonus', v_referral.id, 1000);

  UPDATE public.referrals
  SET status = 'rewarded',
      qualified_at = now(),
      qualifying_job_id = NEW.id
  WHERE id = v_referral.id;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'award_referral_on_job_completion failed for job %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$function$;

-- 5. has_role: signed-in users may only check their own roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE((
    _user_id = auth.uid()
    OR COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', 'service_role') = 'service_role'
  ), false)
  AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$function$;