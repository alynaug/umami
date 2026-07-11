'use server';

import slugify from '@sindresorhus/slugify';
import { randomBytes } from 'crypto';
import { redirect } from 'next/navigation';

import { Prisma, Workspace, WorkspaceRole } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { actionClient } from '@/lib/safe-action';
import { createClient } from '@/lib/supabase/server';
import { signinSchema, signupSchema } from '@/schemas/auth';

async function createUniqueWorkspace(
  name: string,
  userId: string,
  tx: Prisma.TransactionClient,
): Promise<Workspace> {
  const MAX_ATTEMPTS = 5;
  const base = slugify(name);

  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const candidate =
      i === 0 ? base : `${base}-${randomBytes(2).toString('hex')}`;

    try {
      return await tx.workspace.create({
        data: {
          name,
          slug: candidate,
          members: {
            create: { userId, role: WorkspaceRole.OWNER },
          },
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      )
        continue;

      throw err;
    }
  }

  throw new Error(
    `Could not generate a unique slug for "${base}" after ${MAX_ATTEMPTS} attempts`,
  );
}

export const signup = actionClient
  .inputSchema(signupSchema)
  .action(async ({ parsedInput: { workspaceName, email, password } }) => {
    const supabase = await createClient();

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp(
      {
        email,
        password,
        options: {
          emailRedirectTo: `${
            process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
          }/api/auth/callback`,
        },
      },
    );

    if (signUpError) {
      throw new Error(
        signUpError.status === 500
          ? 'Server error. Please try again in a moment.'
          : "We couldn't send your verification email. Please try again.",
      );
    }

    const authUser = signUpData.user;
    if (!authUser)
      throw new Error('Sign up failed to create a user. Please try again.');

    let workspaceSlug: string;
    try {
      workspaceSlug = await db.$transaction(async tx => {
        const user = await tx.user.upsert({
          where: { id: authUser.id },
          create: { id: authUser.id, email: authUser.email ?? email },
          update: {},
          select: { id: true },
        });

        const workspace = await createUniqueWorkspace(
          workspaceName,
          user.id,
          tx,
        );
        return workspace.slug;
      });
    } catch (err) {
      console.error('workspace create failed:', err);
      throw new Error('Could not create your workspace. Please try again.');
    }

    if (signUpData.session) {
      await supabase.auth.updateUser({
        data: { workspace_slug: workspaceSlug },
      });
      redirect(`/${workspaceSlug}`);
    }

    redirect('/signup/verify');
  });

export const signin = actionClient
  .inputSchema(signinSchema)
  .action(async ({ parsedInput: { email, password } }) => {
    const supabase = await createClient();

    const { data: signInData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.code === 'invalid_credentials')
        throw new Error('Invalid email or password.');

      if (error.code === 'email_not_confirmed')
        throw new Error(
          'Please verify your email before signing in. Check your inbox for the verification link.',
        );

      console.error('signIn error:', error);
      throw new Error(
        error.status === 500
          ? 'Server error. Please try again in a moment.'
          : "We couldn't sign you in. Please try again.",
      );
    }

    const membership = await db.workspaceMember.findFirst({
      where: { userId: signInData.user.id },
      orderBy: { joinedAt: 'asc' },
      select: { workspace: { select: { slug: true } } },
    });

    if (!membership)
      throw new Error(
        'No workspace found for this account. Please contact support.',
      );

    const slug = membership.workspace.slug;

    await supabase.auth.updateUser({
      data: { workspace_slug: slug },
    });

    redirect(`/${slug}`);
  });

export const signout = actionClient.action(async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
});
