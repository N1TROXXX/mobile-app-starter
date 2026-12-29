CREATE POLICY "household reads documents" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] IN (SELECT public.my_household_ids()::text));
CREATE POLICY "household uploads documents" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] IN (SELECT public.my_household_ids()::text));
CREATE POLICY "household updates documents" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] IN (SELECT public.my_household_ids()::text))
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] IN (SELECT public.my_household_ids()::text));
CREATE POLICY "household deletes documents" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] IN (SELECT public.my_household_ids()::text));