'use server';

import { revalidatePath } from 'next/cache';

import { Prisma, WorkspaceRole } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/permissions';
import { workspaceClient } from '@/lib/safe-action';
import {
  createConsumableSchema,
  deleteConsumableSchema,
  updateConsumableSchema,
} from '@/schemas/consumables';

export const createConsumable = workspaceClient
  .inputSchema(createConsumableSchema)
  .action(
    async ({
      parsedInput: { workspaceSlug: _slug, ...data },
      ctx: { workspace, role },
    }) => {
      requireRole(role, [WorkspaceRole.OWNER]);

      try {
        const consumable = await db.consumable.create({
          data: { ...data, workspaceId: workspace.id },
        });

        revalidatePath(`/${workspace.slug}/consumables`);
        return {
          ...consumable,
          purchasePrice: consumable.purchasePrice.toString(),
        };
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === 'P2002'
        ) {
          throw new Error(
            'A consumable with this name or code already exists.',
          );
        }
        throw err;
      }
    },
  );

export const updateConsumable = workspaceClient
  .inputSchema(updateConsumableSchema)
  .action(
    async ({
      parsedInput: { workspaceSlug: _slug, id, ...data },
      ctx: { workspace, role },
    }) => {
      requireRole(role, [WorkspaceRole.OWNER]);

      try {
        const consumable = await db.consumable.update({
          where: { id, workspaceId: workspace.id },
          data,
        });

        revalidatePath(`/${workspace.slug}/consumables`);
        return {
          ...consumable,
          purchasePrice: consumable.purchasePrice.toString(),
        };
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
          if (err.code === 'P2025') {
            throw new Error('Consumable not found.');
          }
          if (err.code === 'P2002') {
            throw new Error(
              'A consumable with this name or code already exists.',
            );
          }
        }
        throw err;
      }
    },
  );

export const deleteConsumable = workspaceClient
  .inputSchema(deleteConsumableSchema)
  .action(async ({ parsedInput: { id }, ctx: { workspace, role } }) => {
    requireRole(role, [WorkspaceRole.OWNER]);

    const usage = await db.recipeConsumable.count({
      where: { consumableId: id, recipe: { workspaceId: workspace.id } },
    });

    if (usage > 0) {
      throw new Error(
        `This consumable is used in ${usage} recipe item${
          usage === 1 ? '' : 's'
        }. Remove it from those recipes first.`,
      );
    }

    try {
      await db.consumable.delete({
        where: { id, workspaceId: workspace.id },
      });

      revalidatePath(`/${workspace.slug}/consumables`);
      return { id };
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2025') {
          throw new Error('Consumable not found.');
        }
        if (err.code === 'P2003') {
          throw new Error(
            'This consumable is used in one or more recipes. Remove it from those recipes first.',
          );
        }
      }
      throw err;
    }
  });
