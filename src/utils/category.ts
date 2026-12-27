/** A category's name with its weight limit, as shown in registration tables. */
export function categoryLabel(
  category: Readonly<{
    name: string;
    min_weight: string | number | null;
    max_weight: string | number | null;
  }>,
) {
  const { name, min_weight, max_weight } = category;
  if (max_weight !== null) return `${name} -${max_weight}Kg`;
  if (min_weight !== null) return `${name} +${min_weight}Kg`;
  return name;
}
