import { asset, type Item } from "./data";

export function ItemPhoto({
  item,
  alt = "",
  loading,
}: {
  item: Item;
  alt?: string;
  loading?: "lazy";
}) {
  return (
    <img
      className={item.group === "Комбо" ? "pair-photo" : undefined}
      src={asset(item.image)}
      alt={alt}
      loading={loading}
    />
  );
}
