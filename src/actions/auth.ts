'use server';

import slugify from '@sindresorhus/slugify';
import { randomBytes } from 'crypto';
import { redirect } from 'next/navigation';

import { Prisma, Workspace, WorkspaceRole } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { actionClient } from '@/lib/safe-action';
import { createClient } from '@/lib/supabase/server';
import { signupSchema } from '@/schemas/auth';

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

    try {
      await db.$transaction(async tx => {
        const user = await tx.user.upsert({
          where: { id: authUser.id },
          create: { id: authUser.id, email: authUser.email ?? email },
          update: {},
          select: { id: true },
        });

        await createUniqueWorkspace(workspaceName, user.id, tx);
      });
    } catch (err) {
      console.error('workspace create failed:', err);
      throw new Error('Could not create your workspace. Please try again.');
    }

    redirect(signUpData.session ? '/dashboard' : '/signup/verify');
  });
