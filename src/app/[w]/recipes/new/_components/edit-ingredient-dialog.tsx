import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Pencil } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { IngredientUnit } from "@/generated/prisma/enums";
import { INGREDIENT_UNIT_LABEL } from "@/lib/labels/ingredients";
import { ingredientItemSchema } from "@/schemas/recipes";

import { IngredientField } from "../recipe-form/recipe-items";

const editSchema = ingredientItemSchema.pick({
  quantity: true,
  unit: true,
  note: true,
});

type EditValues = z.infer<typeof editSchema>;

const EditIngredientDialog = ({
  ingredient,
  open,
  setOpen,
  onSubmit,
}: {
  ingredient: IngredientField;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSubmit: (values: IngredientField) => void;
}) => {
  const form = useForm<EditValues>({
    resolver: standardSchemaResolver(editSchema),
    defaultValues: {
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      note: ingredient.note ?? "",
    },
  });

  const availableUnits: IngredientUnit[] = [
    ingredient.baseUnit,
    ...ingredient.measurements.map(m => m.unit),
  ];

  const handleSubmit = form.handleSubmit(values => {
    onSubmit({ ...ingredient, ...values });
    setOpen(false);
  });

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!next) form.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Edit ingredient"
            className="cursor-pointer"
          >
            <Pencil />
          </Button>
        }
      />
      <DialogContent showCloseButton={false} className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit ingredient</DialogTitle>
          <DialogDescription>
            Update the details for{" "}
            <span className="font-medium text-foreground">
              {ingredient.name}
            </span>
          </DialogDescription>
        </DialogHeader>

        <form
          id="edit-ingredient-form"
          onSubmit={e => {
            e.stopPropagation();
            handleSubmit(e);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="quantity">Quantity</FieldLabel>
              <Input
                id="quantity"
                type="number"
                step="any"
                className="no-arrows"
                {...form.register("quantity", { valueAsNumber: true })}
              />
              {form.formState.errors.quantity && (
                <FieldError>
                  {form.formState.errors.quantity.message}
                </FieldError>
              )}
            </Field>

            <Controller
              control={form.control}
              name="unit"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Unit</FieldLabel>
                  <Select
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      ref={field.ref}
                      className="w-full"
                    >
                      <SelectValue placeholder="Pick a unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableUnits.map(u => (
                        <SelectItem key={u} value={u}>
                          {INGREDIENT_UNIT_LABEL[u]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />
          </div>

          <Field>
            <FieldLabel htmlFor="note">
              Note
              <span className="text-xs text-muted-foreground -translate-x-1 translate-y-px">
                (optional)
              </span>
            </FieldLabel>
            <Textarea
              id="note"
              placeholder="e.g. finely chopped"
              {...form.register("note")}
            />
            {form.formState.errors.note && (
              <FieldError>{form.formState.errors.note.message}</FieldError>
            )}
          </Field>
        </form>

        <DialogFooter>
          <DialogClose
            render={
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            }
          />
          <Button type="submit" form="edit-ingredient-form">
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditIngredientDialog;
