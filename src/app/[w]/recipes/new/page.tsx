import RecipeForm from "./recipe-form";

const NewRecipePage = async ({}: { params: Promise<{ w: string }> }) => {
  return (
    <div className="container-page">
      <RecipeForm />
    </div>
  );
};

export default NewRecipePage;
