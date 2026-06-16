import { Product } from "../types";

const ProductCard = ({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: () => void;
}) => {
  const imageUrl = (product as any).imageUrl || "/placeholder.png";

  return (
    <div className="rounded-3xl border border-slate-700 bg-[#1e293b] shadow-sm transition hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden rounded-t-3xl bg-slate-800">
        <img
          src={imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder.png";
          }}
        />
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-100">
              {product.name}
            </h3>
            <p className="text-sm text-slate-400">
              {product.activeIngredient}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs ${product.stock > 0 ? "bg-emerald-950/50 text-emerald-400" : "bg-rose-950/50 text-rose-400"}`}
          >
            {product.stock > 0 ? "Available" : "Out of Stock"}
          </span>
        </div>
        <p className="text-sm text-slate-400">
          {product.category} • {product.manufacturer}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xl font-semibold text-primary">
            EGP {product.price.toFixed(2)}
          </span>
          <button
            onClick={onAdd}
            disabled={product.stock === 0}
            className="rounded-full bg-primary px-4 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
