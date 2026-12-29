CREATE TABLE public.authorized_adults (email text PRIMARY KEY);
GRANT ALL ON public.authorized_adults TO service_role;
ALTER TABLE public.authorized_adults ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.guard_authorized_signup() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.authorized_adults WHERE email = lower(NEW.email)) THEN
    RAISE EXCEPTION 'Sign-up is by invitation only';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_authorized_signup() FROM public, anon, authenticated;
CREATE TRIGGER authorized_signup BEFORE INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.guard_authorized_signup();

CREATE OR REPLACE FUNCTION public.pay_bill(p_id uuid, p_paid_on date) RETURNS public.bills
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE b public.bills%ROWTYPE; tid uuid;
BEGIN
 SELECT * INTO b FROM public.bills WHERE id = p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Bill not found'; END IF;
 IF p_paid_on IS NOT NULL AND b.paid_on IS NULL THEN
   INSERT INTO public.transactions(type,amount_minor,occurred_on,title,category_id,account_id)
   VALUES ('expense', b.amount_minor,p_paid_on,b.name,b.category_id,b.account_id) RETURNING id INTO tid;
   UPDATE public.bills SET paid_on=p_paid_on,transaction_id=tid WHERE id=p_id RETURNING * INTO b;
 ELSIF p_paid_on IS NULL AND b.paid_on IS NOT NULL THEN
   IF b.transaction_id IS NOT NULL THEN DELETE FROM public.transactions WHERE id=b.transaction_id; END IF;
   UPDATE public.bills SET paid_on=NULL,transaction_id=NULL WHERE id=p_id RETURNING * INTO b;
 END IF;
 RETURN b;
END $$;
REVOKE EXECUTE ON FUNCTION public.pay_bill(uuid,date) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.pay_bill(uuid,date) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.complete_task(p_id uuid,p_done boolean,p_today date) RETURNS public.tasks
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE k public.tasks%ROWTYPE; next_date date;
BEGIN
 SELECT * INTO k FROM public.tasks WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Task not found'; END IF;
 IF p_done AND k.done_at IS NULL AND k.recurrence <> 'none' THEN
   next_date := COALESCE(k.due_on,p_today);
   LOOP
     next_date := CASE k.recurrence WHEN 'daily' THEN next_date+1 WHEN 'weekly' THEN next_date+7 WHEN 'yearly' THEN (next_date+interval '1 year')::date ELSE (next_date+interval '1 month')::date END;
     EXIT WHEN next_date >= p_today;
   END LOOP;
   INSERT INTO public.tasks(title,notes,kind,assignee_user_id,priority,recurrence,due_on)
   VALUES (k.title,k.notes,k.kind,k.assignee_user_id,k.priority,k.recurrence,next_date);
 END IF;
 UPDATE public.tasks SET done_at=CASE WHEN p_done THEN now() ELSE NULL END WHERE id=p_id RETURNING * INTO k;
 RETURN k;
END $$;
REVOKE EXECUTE ON FUNCTION public.complete_task(uuid,boolean,date) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.complete_task(uuid,boolean,date) TO authenticated,service_role;

-- Money and reference integrity, including callers outside the app.
CREATE OR REPLACE FUNCTION public.validate_household_record() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE row_json jsonb := to_jsonb(NEW); ref record; val text; other_hid uuid;
BEGIN
 IF row_json ? 'amount_minor' AND (row_json->>'amount_minor')::bigint <= 0 THEN RAISE EXCEPTION 'Amount must be positive'; END IF;
 IF TG_TABLE_NAME='transactions' THEN
   IF NEW.type NOT IN ('income','expense','transfer') THEN RAISE EXCEPTION 'Invalid transaction type'; END IF;
   IF NEW.type='transfer' AND (NEW.account_id IS NULL OR NEW.to_account_id IS NULL OR NEW.account_id=NEW.to_account_id) THEN RAISE EXCEPTION 'Choose two different accounts'; END IF;
 END IF;
 FOR ref IN SELECT * FROM (VALUES
   ('category_id','categories'),('account_id','accounts'),('to_account_id','accounts'),('list_id','shopping_lists'),
   ('recurring_id','recurring_rules'),('transaction_id','transactions'),('member_id','family_members')) AS refs(col,tbl)
 LOOP
   val := row_json->>ref.col;
   IF val IS NOT NULL THEN
     EXECUTE format('SELECT household_id FROM public.%I WHERE id=$1',ref.tbl) INTO other_hid USING val::uuid;
     IF other_hid IS NULL OR other_hid <> NEW.household_id THEN RAISE EXCEPTION 'Invalid household reference'; END IF;
   END IF;
 END LOOP;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.validate_household_record() FROM public,anon,authenticated;
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['transactions','bills','recurring_rules','shopping_items','family_dates'] LOOP
 EXECUTE format('CREATE TRIGGER validate_household BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.validate_household_record()',t);
 END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.validate_invite() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer;
BEGIN
 PERFORM pg_advisory_xact_lock(7340211);
 NEW.email := lower(trim(NEW.email));
 IF NOT EXISTS(SELECT 1 FROM public.authorized_adults WHERE email=NEW.email) THEN RAISE EXCEPTION 'That email is not authorized'; END IF;
 SELECT count(*) INTO n FROM public.household_members WHERE household_id=NEW.household_id;
 IF n>=2 THEN RAISE EXCEPTION 'Household is full'; END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.validate_invite() FROM public,anon,authenticated;
CREATE TRIGGER validate_invite BEFORE INSERT OR UPDATE ON public.household_invites FOR EACH ROW EXECUTE FUNCTION public.validate_invite();