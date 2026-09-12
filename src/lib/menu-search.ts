import type { MenuCategory } from "@/types";

/** Filtra il menu senza modificare i dati originali. */
export function filterMenuCategories(
  categories: MenuCategory[],
  rawQuery: string,
): MenuCategory[] {
  const query = rawQuery.trim().toLocaleLowerCase("it-IT");
  if (!query) return categories;

  return categories
    .map((category) => {
      const categoryMatches = `${category.name} ${category.description}`
        .toLocaleLowerCase("it-IT")
        .includes(query);
      const products = categoryMatches
        ? category.products
        : category.products.filter((product) =>
            `${product.name} ${product.description} ${product.categoryName}`
              .toLocaleLowerCase("it-IT")
              .includes(query),
          );
      return { ...category, products };
    })
    .filter((category) => category.products.length > 0);
}
