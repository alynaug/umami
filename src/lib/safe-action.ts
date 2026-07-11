import { createSafeActionClient } from 'next-safe-action';

import { createClient } from './supabase/server';

export const actionClient = createSafeActionClient({
  handleServerError: e => {
    console.error('Action error: ', e.message);
    return e.message;
  },
});

export const authClient = actionClient.use(async ({ next }) => {
  const supabase = await createClient();

  const user = await supabase.auth.getUser();
  if (!user || user.error) throw new Error('Unauthorized');

  return next({ ctx: { userId: user.data.user.id } });
});
