DROP TRIGGER remove_bill_expense ON public.bills;
CREATE TRIGGER remove_bill_expense AFTER DELETE ON public.bills FOR EACH ROW EXECUTE FUNCTION public.keep_bill_expense();