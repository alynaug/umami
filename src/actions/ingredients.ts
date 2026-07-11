'use server';

import { revalidatePath } from 'next/cache';

import { Prisma, WorkspaceRole } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/permissions';
import { workspaceClient } from '@/lib/safe-action';
import {
  createIngredientSchema,
  deleteIngredientSchema,
  updateIngredientSchema,
} from '@/schemas/ingredients';

export const createIngredient = workspaceClient
  .inputSchema(createIngredientSchema)
  .action(
    async ({
      parsedInput: { workspaceSlug: _slug, ...data },
      ctx: { workspace, role },
    }) => {
      requireRole(role, [WorkspaceRole.OWNER]);

      try {
        const ingredient = await db.ingredient.create({
          data: { ...data, workspaceId: workspace.id },
        });

        revalidatePath(`/${workspace.slug}/ingredients`);
        return {
          ...ingredient,
          purchasePrice: ingredient.purchasePrice.toString(),
        };
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === 'P2002'
        ) {
          throw new Error(
            'An ingredient with this name or code already exists.',
          );
        }
        throw err;
      }
    },
  );

export const updateIngredient = workspaceClient
  .inputSchema(updateIngredientSchema)
  .action(
    async ({
      parsedInput: { workspaceSlug: _slug, id, ...data },
      ctx: { workspace, role },
    }) => {
      requireRole(role, [WorkspaceRole.OWNER]);

      try {
        const ingredient = await db.ingredient.update({
          where: { id, workspaceId: workspace.id },
          data,
        });

        revalidatePath(`/${workspace.slug}/ingredients`);
        return {
          ...ingredient,
          purchasePrice: ingredient.purchasePrice.toString(),
        };
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
          if (err.code === 'P2025') {
            throw new Error('Ingredient not found.');
          }
          if (err.code === 'P2002') {
            throw new Error(
              'An ingredient with this name or code already exists.',
            );
          }
        }
        throw err;
      }
    },
  );

export const deleteIngredient = workspaceClient
  .inputSchema(deleteIngredientSchema)
  .action(async ({ parsedInput: { id }, ctx: { workspace, role } }) => {
    requireRole(role, [WorkspaceRole.OWNER]);

    const usage = await db.recipeItem.count({
      where: { childIngredientId: id, recipe: { workspaceId: workspace.id } },
    });

    if (usage > 0) {
      throw new Error(
        `This ingredient is used in ${usage} recipe item${
          usage === 1 ? '' : 's'
        }. Remove it from those recipes first.`,
      );
    }

    try {
      await db.ingredient.delete({
        where: { id, workspaceId: workspace.id },
      });

      revalidatePath(`/${workspace.slug}/ingredients`);
      return { id };
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2025') {
          throw new Error('Ingredient not found.');
        }
        if (err.code === 'P2003') {
          throw new Error(
            'This ingredient is used in one or more recipes. Remove it from those recipes first.',
          );
        }
      }
      throw err;
    }
  });
