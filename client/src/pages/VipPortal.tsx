import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import CartDrawer from "../components/CartDrawer";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useDebouncedValue } from "../hooks/useDebouncedSearch";
import type { Product, Order } from "../types";

const VipPortal = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAddMore = searchParams.get("addMore") === "1";

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [category, setCategory] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [activeIngredient, setActiveIngredient] = useState("");
  const [history, setHistory] = useState<Order[]>([]);
  const [message, setMessage] = useState("");
  const { addItem, items, clearCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, [debouncedSearch, category, manufacturer, activeIngredient]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchProducts = async () => {
    const response = await api.get("/products", {
      params: {
        search: debouncedSearch,
        category,
        manufacturer,
        activeIngredient,
      },
    });
    setProducts(response.data.data);
  };

  const fetchHistory = async () => {
    const response = await api.get("/orders/history");
    setHistory(response.data.data);
  };

  const handleAdd = (product: Product) => {
    addItem(product, 1);
    setMessage(`${product.name} added to cart.`);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleCheckout = () => {
    if (!items.length) return;
    navigate("/checkout");
  };

  const handleReorder = async (orderId: string) => {
    try {
      await api.post(`/orders/${orderId}/reorder`);
      setMessage("Reorder placed successfully.");
      fetchHistory();
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Unable to reorder");
    }
  };

  const bestSeller = useMemo(() => products.slice(0, 3), [products]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">
              VIP Client Portal
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-100">
              {isAddMore ? "Add More Items" : "Browse exclusive products"}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchProducts()}
              placeholder="Search products"
              className="rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none placeholder-slate-500 focus:border-primary"
            />
            {isAddMore && (
              <button
                onClick={() => navigate("/checkout")}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </section>

      {message && (
        <div className="rounded-3xl bg-emerald-900/50 px-4 py-3 text-sm text-emerald-400">
          {message}
        </div>
      )}

      <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-100">
            Product Catalog
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={() => handleAdd(product)}
              />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-100">
              Best Sellers
            </h3>
            <div className="mt-4 space-y-3">
              {bestSeller.map((product) => (
                <div
                  key={product.id}
                  className="rounded-3xl border border-slate-700 p-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={(product as any).imageUrl || "/placeholder.png"}
                      alt={product.name}
                      className="h-12 w-12 rounded-2xl border border-slate-700 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.png";
                      }}
                    />
                    <div>
                      <p className="font-semibold text-slate-100">
                        {product.name}
                      </p>
                      <p className="text-sm text-slate-400">
                        EGP {product.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-100">
              Order History
            </h3>
            <div className="mt-4 space-y-4">
              {history.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No orders yet.
                </p>
              ) : (
                history.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-3xl border border-slate-700 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-100">
                          Order {order.id.slice(0, 6)}
                        </p>
                        <p className="text-sm text-slate-400">
                          Total EGP {order.totalPrice.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                          {order.status}
                        </span>
                        <button
                          onClick={() => handleReorder(order.id)}
                          className="rounded-full bg-primary px-3 py-2 text-xs text-white hover:bg-blue-700"
                        >
                          Reorder
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
      <CartDrawer onCheckout={handleCheckout} />
    </div>
  );
};

export default VipPortal;
