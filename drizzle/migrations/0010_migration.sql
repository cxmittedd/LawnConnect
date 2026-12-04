ALTER TABLE public.profiles DROP CONSTRAINT profiles_user_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_user_role_check CHECK (user_role = ANY (ARRAY['customer','provider','both','admin']));

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_first_name text; v_last_name text; v_full_name text; v_phone_number text; v_role text;
BEGIN
  v_first_name := NEW.raw_user_meta_data->>'first_name';
  v_last_name := NEW.raw_user_meta_data->>'last_name';
  v_full_name := NEW.raw_user_meta_data->>'full_name';
  v_phone_number := NEW.raw_user_meta_data->>'phone_number';
  v_role := NEW.raw_user_meta_data->>'user_role';
  IF v_role IS NULL OR v_role NOT IN ('customer','provider','both') THEN v_role := 'customer'; END IF;
  IF v_first_name IS NULL AND v_full_name IS NOT NULL THEN
    v_first_name := SPLIT_PART(v_full_name, ' ', 1);
    v_last_name := CASE WHEN POSITION(' ' IN v_full_name) > 0
      THEN SUBSTRING(v_full_name FROM POSITION(' ' IN v_full_name) + 1) ELSE NULL END;
  END IF;
  INSERT INTO public.profiles (id, full_name, first_name, last_name, phone_number, user_role)
  VALUES (NEW.id, TRIM(COALESCE(v_first_name, '') || ' ' || COALESCE(v_last_name, '')),
    v_first_name, v_last_name, v_phone_number, v_role);
  RETURN NEW;
END;
$function$;

ALTER TABLE public.profiles DISABLE TRIGGER prevent_role_change_trigger;
UPDATE public.profiles SET user_role = 'admin'
WHERE id = 'a892e7ff-c112-49a5-b38a-45e766152411'
  AND public.has_role(id, 'admin');
ALTER TABLE public.profiles ENABLE TRIGGER prevent_role_change_trigger;

DELETE FROM public.provider_community_assignments WHERE provider_id = 'a892e7ff-c112-49a5-b38a-45e766152411';