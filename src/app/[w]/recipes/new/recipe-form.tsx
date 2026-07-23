"use client";

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useHookFormAction } from "@next-safe-action/adapter-react-hook-form/hooks";
import { Controller, FormProvider } from "react-hook-form";

import { createRecipe } from "@/actions/recipes";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  RecipeKind,
  RecipeType,
  RecipeYieldUnit,
} from "@/generated/prisma/enums";
import { RECIPE_TYPE_LABEL, RECIPE_YIELD_UNIT } from "@/lib/labels/recipes";
import { useWorkspace } from "@/providers/workspace-provider";
import { createRecipeSchema } from "@/schemas/recipes";

import RecipeItems from "./_components/recipe-items";

const RecipeForm = () => {
  const { workspace } = useWorkspace();

  const { form, handleSubmitWithAction } = useHookFormAction(
    createRecipe,
    standardSchemaResolver(createRecipeSchema),
    {
      formProps: {
        defaultValues: {
          workspaceSlug: workspace.slug,
          name: "",
          description: "",
          kind: RecipeKind.DISH,
          type: RecipeType.APPETIZERS,
          yieldQty: 1,
          yieldUnit: RecipeYieldUnit.SERVING,
        },
      },
    },
  );

  return (
    <FormProvider {...form}>
      <form
        id="create-recipe-form"
        onSubmit={handleSubmitWithAction}
        className="space-y-4"
      >
        <div className="space-y-4 lg:grid lg:grid-cols-[2fr_1fr] lg:gap-x-4">
          <div className="space-y-4">
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                type="text"
                placeholder="Margherita pizza"
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <FieldError>{form.formState.errors.name.message}</FieldError>
              )}
            </Field>

            <Controller
              control={form.control}
              name="type"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Type</FieldLabel>
                  <Select
                    id={field.name}
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger id="type" ref={field.ref} className="w-full">
                      <SelectValue placeholder="Pick a category">
                        {(value: string) =>
                          value
                            ? RECIPE_TYPE_LABEL[value as RecipeType]
                            : "Pick a category"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(RECIPE_TYPE_LABEL).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.type && (
                    <FieldError>
                      {form.formState.errors.type.message}
                    </FieldError>
                  )}
                </Field>
              )}
            />

            <Field>
              <FieldLabel htmlFor="description">
                Description
                <span className="text-xs text-muted-foreground -translate-x-1 translate-y-px">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                id="description"
                placeholder="Classic Neapolitan-style pizza"
                {...form.register("description")}
              />

              {form.formState.errors.description && (
                <FieldError>
                  {form.formState.errors.description.message}
                </FieldError>
              )}
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-x-3 lg:block lg:space-y-4">
            <Controller
              control={form.control}
              name="yieldUnit"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Unit</FieldLabel>
                  <Select
                    id={field.name}
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id="yieldUnit"
                      ref={field.ref}
                      className="w-full"
                    >
                      <SelectValue placeholder="Pick a unit">
                        {(value: string) =>
                          value
                            ? RECIPE_YIELD_UNIT[value as RecipeYieldUnit]
                            : "Pick a unit"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(RECIPE_YIELD_UNIT).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.yieldUnit && (
                    <FieldError>
                      {form.formState.errors.yieldUnit.message}
                    </FieldError>
                  )}
                </Field>
              )}
            />
            <Field>
              <FieldLabel htmlFor="yieldQty">Quantity</FieldLabel>
              <Input
                id="yieldQty"
                type="number"
                className="no-arrows"
                {...form.register("yieldQty")}
                onChange={e => {
                  const value = Number.parseFloat(e.target.value);
                  const number = Number.isNaN(value) ? 0 : value;
                  form.setValue("yieldQty", Math.round(number), {
                    shouldValidate: true,
                  });
                }}
              />
            </Field>
          </div>
        </div>
        <RecipeItems />
        {/* <Tabs defaultValue="ingredients">
        <TabsList>
          <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
          <TabsTrigger value="consumables">Consumables</TabsTrigger>
        </TabsList>
        <TabsContent value="ingredients">
          <IngredientList ingredientsPromise={ingredientsPromise} />
        </TabsContent>
        <TabsContent value="consumables">
          <ConsumableList consumablesPromise={consumablesPromise} />
        </TabsContent>
      </Tabs> */}
      </form>
    </FormProvider>
  );
};

export default RecipeForm;
