
CREATE TABLE public.households (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'OurHome',
  pregnancy_due_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.household_members (
  household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (household_id, user_id)
);
CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  language text NOT NULL DEFAULT 'en',
  theme text NOT NULL DEFAULT 'system',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.my_household_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT household_id FROM public.household_members WHERE user_id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.my_household_ids() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_household_ids() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.current_household_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT household_id FROM public.household_members WHERE user_id = auth.uid() LIMIT 1
$$;
REVOKE EXECUTE ON FUNCTION public.current_household_id() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.current_household_id() TO authenticated, service_role;

CREATE TABLE public.household_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL,
  opening_balance_minor bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'expense',
  name text NOT NULL DEFAULT '',
  system_key text,
  color text NOT NULL DEFAULT '#5f7a61',
  monthly_budget_minor bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.recurring_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  kind text NOT NULL,
  name text NOT NULL,
  amount_minor bigint NOT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  account_id uuid REFERENCES public.accounts(id) ON DELETE SET NULL,
  frequency text NOT NULL DEFAULT 'monthly',
  next_on date NOT NULL,
  scope text NOT NULL DEFAULT 'shared',
  owner_user_id uuid,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  type text NOT NULL,
  amount_minor bigint NOT NULL,
  occurred_on date NOT NULL,
  title text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  account_id uuid REFERENCES public.accounts(id) ON DELETE SET NULL,
  to_account_id uuid REFERENCES public.accounts(id) ON DELETE SET NULL,
  scope text NOT NULL DEFAULT 'shared',
  owner_user_id uuid,
  recurring_id uuid REFERENCES public.recurring_rules(id) ON DELETE SET NULL,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.bills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL,
  amount_minor bigint NOT NULL,
  due_on date NOT NULL,
  paid_on date,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  account_id uuid REFERENCES public.accounts(id) ON DELETE SET NULL,
  recurring_id uuid REFERENCES public.recurring_rules(id) ON DELETE SET NULL,
  transaction_id uuid REFERENCES public.transactions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.savings_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL,
  target_minor bigint NOT NULL,
  saved_minor bigint NOT NULL DEFAULT 0,
  target_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.shopping_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  system_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.shopping_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  list_id uuid NOT NULL REFERENCES public.shopping_lists(id) ON DELETE CASCADE,
  name text NOT NULL,
  quantity numeric(10,2) NOT NULL DEFAULT 1,
  category text NOT NULL DEFAULT 'other',
  price_minor bigint,
  checked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.shopping_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_key text NOT NULL,
  category text NOT NULL DEFAULT 'other',
  price_minor bigint,
  times_added integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (household_id, name_key)
);
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'other',
  on_date date NOT NULL,
  start_time time,
  end_time time,
  recurrence text NOT NULL DEFAULT 'none',
  recur_until date,
  scope text NOT NULL DEFAULT 'shared',
  owner_user_id uuid,
  location text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  title text NOT NULL,
  notes text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'chore',
  assignee_user_id uuid,
  due_on date,
  priority text NOT NULL DEFAULT 'normal',
  recurrence text NOT NULL DEFAULT 'none',
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'shared',
  title text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.family_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL,
  relation text NOT NULL DEFAULT 'child',
  birth_on date,
  user_id uuid,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.family_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  member_id uuid REFERENCES public.family_members(id) ON DELETE CASCADE,
  title text NOT NULL,
  on_date date NOT NULL,
  kind text NOT NULL DEFAULT 'date',
  yearly boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL DEFAULT public.current_household_id() REFERENCES public.households(id) ON DELETE CASCADE,
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'other',
  storage_path text NOT NULL,
  mime_type text NOT NULL DEFAULT 'application/octet-stream',
  size_bytes bigint NOT NULL DEFAULT 0,
  expires_on date,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON public.household_invites (household_id);
CREATE INDEX ON public.accounts (household_id);
CREATE INDEX ON public.categories (household_id);
CREATE INDEX ON public.recurring_rules (household_id, next_on);
CREATE INDEX ON public.recurring_rules (category_id);
CREATE INDEX ON public.recurring_rules (account_id);
CREATE INDEX ON public.transactions (household_id, occurred_on DESC, id);
CREATE INDEX ON public.transactions (category_id);
CREATE INDEX ON public.transactions (account_id);
CREATE INDEX ON public.transactions (to_account_id);
CREATE INDEX ON public.transactions (recurring_id);
CREATE INDEX ON public.bills (household_id, due_on);
CREATE INDEX ON public.bills (category_id);
CREATE INDEX ON public.bills (account_id);
CREATE INDEX ON public.bills (recurring_id);
CREATE INDEX ON public.bills (transaction_id);
CREATE INDEX ON public.savings_goals (household_id);
CREATE INDEX ON public.shopping_lists (household_id);
CREATE INDEX ON public.shopping_items (household_id);
CREATE INDEX ON public.shopping_items (list_id);
CREATE INDEX ON public.events (household_id, on_date);
CREATE INDEX ON public.tasks (household_id);
CREATE INDEX ON public.notes (household_id);
CREATE INDEX ON public.family_members (household_id);
CREATE INDEX ON public.family_dates (household_id);
CREATE INDEX ON public.family_dates (member_id);
CREATE INDEX ON public.documents (household_id);

GRANT SELECT, UPDATE ON public.households TO authenticated;
GRANT SELECT ON public.household_members TO authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.household_invites, public.accounts, public.categories, public.recurring_rules,
  public.transactions, public.bills, public.savings_goals, public.shopping_lists, public.shopping_items, public.shopping_products,
  public.events, public.tasks, public.notes, public.family_members, public.family_dates, public.documents TO authenticated;
GRANT ALL ON public.households, public.household_members, public.profiles, public.household_invites, public.accounts, public.categories,
  public.recurring_rules, public.transactions, public.bills, public.savings_goals, public.shopping_lists, public.shopping_items,
  public.shopping_products, public.events, public.tasks, public.notes, public.family_members, public.family_dates, public.documents TO service_role;

ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members read household" ON public.households FOR SELECT TO authenticated
  USING (id IN (SELECT public.my_household_ids()));
CREATE POLICY "members update household" ON public.households FOR UPDATE TO authenticated
  USING (id IN (SELECT public.my_household_ids())) WITH CHECK (id IN (SELECT public.my_household_ids()));
CREATE POLICY "members read members" ON public.household_members FOR SELECT TO authenticated
  USING (household_id IN (SELECT public.my_household_ids()));
CREATE POLICY "read household profiles" ON public.profiles FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR user_id IN (
    SELECT m.user_id FROM public.household_members m WHERE m.household_id IN (SELECT public.my_household_ids())));
CREATE POLICY "update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['household_invites','accounts','categories','recurring_rules','transactions','bills','savings_goals',
    'shopping_lists','shopping_items','shopping_products','events','tasks','notes','family_members','family_dates','documents']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "household members only" ON public.%I FOR ALL TO authenticated USING (household_id IN (SELECT public.my_household_ids())) WITH CHECK (household_id IN (SELECT public.my_household_ids()))', t);
  END LOOP;
END $$;

-- Invite-only sign-up: the first account founds the household, later ones need an invite, two adults at most.
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  hid uuid;
  member_count integer;
  display text := COALESCE(NULLIF(NEW.raw_user_meta_data->>'display_name', ''), split_part(NEW.email, '@', 1));
BEGIN
  PERFORM pg_advisory_xact_lock(7340211);
  SELECT id INTO hid FROM public.households ORDER BY created_at LIMIT 1;
  IF hid IS NULL THEN
    INSERT INTO public.households DEFAULT VALUES RETURNING id INTO hid;
    INSERT INTO public.household_members (household_id, user_id, role) VALUES (hid, NEW.id, 'owner');
    INSERT INTO public.categories (household_id, kind, system_key, color, name) VALUES
      (hid, 'expense', 'housing', '#3f5f4a', ''), (hid, 'expense', 'groceries', '#7d9a78', ''),
      (hid, 'expense', 'transport', '#5d7f8c', ''), (hid, 'expense', 'utilities', '#a78b5b', ''),
      (hid, 'expense', 'children', '#b97f6a', ''), (hid, 'expense', 'health', '#8a6f93', ''),
      (hid, 'expense', 'leisure', '#c2a14e', ''), (hid, 'expense', 'insurance', '#6b7f99', ''),
      (hid, 'expense', 'other', '#8a8f86', ''),
      (hid, 'income', 'salary', '#2f5d43', ''), (hid, 'income', 'benefits', '#6f9a80', ''),
      (hid, 'income', 'other_income', '#8a8f86', '');
    INSERT INTO public.shopping_lists (household_id, system_key) VALUES (hid, 'groceries'), (hid, 'household'), (hid, 'children');
  ELSE
    SELECT count(*) INTO member_count FROM public.household_members WHERE household_id = hid;
    IF member_count >= 2 OR NOT EXISTS (
      SELECT 1 FROM public.household_invites WHERE household_id = hid AND lower(email) = lower(NEW.email)
    ) THEN
      RAISE EXCEPTION 'Sign-up is by invitation only';
    END IF;
    INSERT INTO public.household_members (household_id, user_id, role) VALUES (hid, NEW.id, 'member');
    DELETE FROM public.household_invites WHERE household_id = hid AND lower(email) = lower(NEW.email);
  END IF;
  INSERT INTO public.profiles (user_id, display_name, language)
    VALUES (NEW.id, display, COALESCE(NULLIF(NEW.raw_user_meta_data->>'language', ''), 'en'));
  INSERT INTO public.family_members (household_id, name, relation, user_id) VALUES (hid, display, 'adult', NEW.id);
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Creates what repeating rules are due: income/expenses up to today, bills up to 35 days ahead.
CREATE OR REPLACE FUNCTION public.materialize_recurring(p_today date) RETURNS integer
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  r public.recurring_rules%ROWTYPE;
  made integer := 0;
  horizon date;
  guard integer;
BEGIN
  FOR r IN SELECT * FROM public.recurring_rules WHERE active AND household_id = public.current_household_id() FOR UPDATE LOOP
    horizon := CASE WHEN r.kind = 'bill' THEN p_today + 35 ELSE p_today END;
    guard := 0;
    WHILE r.next_on <= horizon AND guard < 120 LOOP
      IF r.kind = 'bill' THEN
        INSERT INTO public.bills (household_id, name, amount_minor, due_on, category_id, account_id, recurring_id)
          VALUES (r.household_id, r.name, r.amount_minor, r.next_on, r.category_id, r.account_id, r.id);
      ELSE
        INSERT INTO public.transactions (household_id, type, amount_minor, occurred_on, title, category_id, account_id, scope, owner_user_id, recurring_id)
          VALUES (r.household_id, r.kind, r.amount_minor, r.next_on, r.name, r.category_id, r.account_id, r.scope, r.owner_user_id, r.id);
      END IF;
      r.next_on := CASE r.frequency
        WHEN 'weekly' THEN r.next_on + 7
        WHEN 'yearly' THEN (r.next_on + interval '1 year')::date
        ELSE (r.next_on + interval '1 month')::date END;
      made := made + 1;
      guard := guard + 1;
    END LOOP;
    UPDATE public.recurring_rules SET next_on = r.next_on WHERE id = r.id;
  END LOOP;
  RETURN made;
END $$;
REVOKE EXECUTE ON FUNCTION public.materialize_recurring(date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.materialize_recurring(date) TO authenticated, service_role;

-- Doorbell: tell both members' phones that household data changed. Carries no data.
CREATE OR REPLACE FUNCTION public.ring_household() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  hid uuid;
  member record;
BEGIN
  SELECT m.household_id INTO hid FROM public.household_members m WHERE m.user_id = auth.uid() LIMIT 1;
  IF hid IS NOT NULL THEN
    FOR member IN SELECT m.user_id FROM public.household_members m WHERE m.household_id = hid LOOP
      PERFORM realtime.send('{}'::jsonb, 'household_changed', 'user:' || member.user_id::text, true);
    END LOOP;
  END IF;
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.ring_household() FROM public, anon, authenticated;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['households','profiles','household_invites','accounts','categories','recurring_rules','transactions','bills','savings_goals',
    'shopping_lists','shopping_items','events','tasks','notes','family_members','family_dates','documents']
  LOOP
    EXECUTE format('CREATE TRIGGER ring_household AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH STATEMENT EXECUTE FUNCTION public.ring_household()', t);
  END LOOP;
END $$;

CREATE POLICY "users read own doorbell" ON realtime.messages FOR SELECT TO authenticated
  USING (realtime.topic() = 'user:' || (SELECT auth.uid())::text);
