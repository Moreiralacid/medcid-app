-- Restrict privileged auth trigger function from direct API calls.
-- The trigger continues to invoke the function as its owner.
revoke all on function public.handle_new_user() from public, anon, authenticated;
