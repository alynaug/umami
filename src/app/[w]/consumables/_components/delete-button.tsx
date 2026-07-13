'use client';

import { AlertCircleIcon, Loader2, Trash } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useState } from 'react';

import { deleteConsumable } from '@/actions/consumables';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/providers/workspace-provider';

export const DeleteButton = ({
  id,
  name,
  recipeCount = 0,
  trigger,
}: {
  id: string;
  name: string;
  recipeCount?: number;
  trigger?: React.ReactElement;
}) => {
  const inUse = recipeCount > 0;

  const { workspace } = useWorkspace();
  const [open, setOpen] = useState(false);

  const { execute, result, isExecuting } = useAction(deleteConsumable, {
    onSuccess: () => setOpen(false),
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        disabled={inUse}
        render={
          trigger ? (
            trigger
          ) : (
            <Button
              size='icon-xs'
              variant='destructive'
              aria-label={
                inUse ? `Cannot delete ${name} — in use` : `Delete ${name}`
              }
              title={
                inUse
                  ? `Used in ${recipeCount} recipe item${
                      recipeCount === 1 ? '' : 's'
                    } — remove from those recipes first.`
                  : undefined
              }
              disabled={inUse}
              className='cursor-pointer disabled:cursor-not-allowed'
            >
              <Trash />
            </Button>
          )
        }
      />

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete consumable</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{' '}
            <span className='font-medium text-foreground'>{name}</span>? This
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {result?.serverError && (
          <Alert variant='destructive'>
            <AlertCircleIcon />
            <AlertDescription>{result.serverError}</AlertDescription>
          </Alert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isExecuting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            disabled={isExecuting}
            onClick={e => {
              e.preventDefault();
              execute({ workspaceSlug: workspace.slug, id });
            }}
          >
            {isExecuting ? (
              <>
                <Loader2 className='animate-spin' />
                Deleting…
              </>
            ) : (
              'Delete'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
