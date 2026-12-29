ALTER TABLE public.tasks ADD COLUMN next_task_id uuid REFERENCES public.tasks(id) ON DELETE SET NULL;
CREATE INDEX tasks_next_task_id_idx ON public.tasks(next_task_id);
CREATE OR REPLACE FUNCTION public.complete_task(p_id uuid,p_done boolean,p_today date) RETURNS public.tasks
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE k public.tasks%ROWTYPE; next_date date; next_id uuid;
BEGIN
 SELECT * INTO k FROM public.tasks WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Task not found'; END IF;
 IF p_done AND k.done_at IS NULL AND k.recurrence <> 'none' AND k.next_task_id IS NULL THEN
   next_date := COALESCE(k.due_on,p_today);
   LOOP
     next_date := CASE k.recurrence WHEN 'daily' THEN next_date+1 WHEN 'weekly' THEN next_date+7 WHEN 'yearly' THEN (next_date+interval '1 year')::date ELSE (next_date+interval '1 month')::date END;
     EXIT WHEN next_date >= p_today;
   END LOOP;
   INSERT INTO public.tasks(title,notes,kind,assignee_user_id,priority,recurrence,due_on)
   VALUES (k.title,k.notes,k.kind,k.assignee_user_id,k.priority,k.recurrence,next_date) RETURNING id INTO next_id;
   UPDATE public.tasks SET next_task_id=next_id WHERE id=p_id;
 END IF;
 UPDATE public.tasks SET done_at=CASE WHEN p_done THEN now() ELSE NULL END WHERE id=p_id RETURNING * INTO k;
 RETURN k;
END $$;

CREATE OR REPLACE FUNCTION public.keep_bill_expense() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
BEGIN
 IF TG_OP='DELETE' THEN
   IF OLD.transaction_id IS NOT NULL THEN DELETE FROM public.transactions WHERE id=OLD.transaction_id; END IF;
   RETURN OLD;
 END IF;
 IF NEW.transaction_id IS NOT NULL AND NEW.paid_on IS NOT NULL AND
   (OLD.amount_minor,OLD.name,OLD.category_id,OLD.account_id,OLD.paid_on) IS DISTINCT FROM
   (NEW.amount_minor,NEW.name,NEW.category_id,NEW.account_id,NEW.paid_on) THEN
   UPDATE public.transactions SET amount_minor=NEW.amount_minor,title=NEW.name,category_id=NEW.category_id,account_id=NEW.account_id,occurred_on=NEW.paid_on WHERE id=NEW.transaction_id;
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.keep_bill_expense() FROM public,anon,authenticated;
CREATE TRIGGER keep_bill_expense AFTER UPDATE ON public.bills FOR EACH ROW EXECUTE FUNCTION public.keep_bill_expense();
CREATE TRIGGER remove_bill_expense BEFORE DELETE ON public.bills FOR EACH ROW EXECUTE FUNCTION public.keep_bill_expense();