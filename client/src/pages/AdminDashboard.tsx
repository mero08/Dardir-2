import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import socket from "../api/socket";
import Modal from "../components/Modal";
import type { Product, Order, User } from "../types";

const AdminDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: "",
    activeIngredient: "",
    category: "",
    manufacturer: "",
    price: 0,
    stock: 0,
    imageUrl: "",
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const [newUser, setNewUser] = useState({
    fullName: "",
    username: "",
    phone: "",
    password: "",
    role: "VIP_CLIENT",
    address: "",
  });
  const [productEdits, setProductEdits] = useState<
    Record<string, { price: number; stock: number }>
  >({});
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchData();
    socket.on("orderCreated", fetchData);
    socket.on("orderUpdated", fetchData);
    return () => {
      socket.off("orderCreated", fetchData);
      socket.off("orderUpdated", fetchData);
    };
  }, []);

  const fetchData = async () => {
    const [productRes, orderRes, userRes] = await Promise.all([
      api.get("/products"),
      api.get("/orders"),
      api.get("/users"),
    ]);
    setProducts(productRes.data.data);
    setProductEdits(
      Object.fromEntries(
        productRes.data.data.map((product: Product) => [
          product.id,
          { price: product.price, stock: product.stock },
        ]),
      ),
    );
    setOrders(orderRes.data.data);
    setUsers(userRes.data.data);
  };

  const stats = useMemo(() => {
    const revenue = orders
      .filter((order) => order.status === "COMPLETED")
      .reduce((sum, order) => sum + order.totalPrice, 0);
    const bestSelling = products
      .slice()
      .sort(
        (a, b) =>
          ((b as any).salesCount || 0) - ((a as any).salesCount || 0),
      )
      .slice(0, 3);
    const completedOrders = orders.filter(
      (order) => order.status === "COMPLETED",
    ).length;
    const lowStock = products.filter((product) => product.stock <= 10);
    return { revenue, bestSelling, lowStock, completedOrders };
  }, [orders, products]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError(false);
    const val = e.target.value;
    setNewProduct((prev) => ({ ...prev, imageUrl: val }));
    if (val.trim()) {
      setImagePreview(val.trim());
    } else {
      setImagePreview(null);
    }
  };

  const handleImageError = () => {
    setImageError(true);
    setImagePreview(null);
  };

  const handleProductSubmit = async () => {
    try {
      setError("");
      const payload = {
        name: newProduct.name,
        activeIngredient: newProduct.activeIngredient,
        category: newProduct.category,
        manufacturer: newProduct.manufacturer,
        price: newProduct.price,
        stock: newProduct.stock,
        imageUrl: newProduct.imageUrl.trim() || undefined,
      };
      await api.post("/products", payload);
      setSuccess("Product created");
      setNewProduct({
        name: "",
        activeIngredient: "",
        category: "",
        manufacturer: "",
        price: 0,
        stock: 0,
        imageUrl: "",
      });
      setImagePreview(null);
      setImageError(false);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create product");
    }
  };

  const handleUserCreate = async () => {
    try {
      setError("");
      await api.post("/users", newUser);
      setSuccess("VIP user created");
      setNewUser({
        fullName: "",
        username: "",
        phone: "",
        password: "",
        role: "VIP_CLIENT",
        address: "",
      });
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create user");
    }
  };

  const handleUpdateProduct = async (productId: string) => {
    try {
      setError("");
      const edit = productEdits[productId];
      const existing = products.find((p) => p.id === productId);
      await api.put(`/products/${productId}`, {
        name: existing?.name || "",
        activeIngredient: existing?.activeIngredient || "",
        category: existing?.category || "",
        manufacturer: existing?.manufacturer || "",
        price: edit?.price ?? existing?.price ?? 0,
        stock: edit?.stock ?? existing?.stock ?? 0,
        imageUrl: (existing as any)?.imageUrl || undefined,
      });
      setSuccess("Product updated");
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update product");
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      setError("");
      await api.delete(`/products/${deleteTarget}`);
      setSuccess("Product deleted");
      setDeleteTarget(null);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to delete product");
      setDeleteTarget(null);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      setError("");
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setSuccess("Order status updated");
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update order status");
    }
  };

  const allowedTransitions: Record<string, string[]> = {
    PENDING: ["CONFIRMED", "CANCELED"],
    CONFIRMED: ["PREPARING", "CANCELED"],
    PREPARING: ["OUT_FOR_DELIVERY", "CANCELED"],
    OUT_FOR_DELIVERY: ["COMPLETED", "CANCELED"],
    COMPLETED: ["CANCELED"],
    CANCELED: ["COMPLETED"],
  };

  const getNextStatuses = (currentStatus: string) =>
    allowedTransitions[currentStatus] || [];

  const getProductImage = (product: Product) => {
    return (product as any).imageUrl || "/placeholder.png";
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">
              Owner dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-100">
              Business analytics
            </h1>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-[#0f172a] p-4">
              <p className="text-sm text-slate-400">
                Revenue
              </p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">
                EGP {stats.revenue.toFixed(2)}
              </p>
            </div>
            <div className="rounded-3xl bg-[#0f172a] p-4">
              <p className="text-sm text-slate-400">
                Total orders
              </p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">
                {stats.completedOrders}
              </p>
            </div>
            <div className="rounded-3xl bg-[#0f172a] p-4">
              <p className="text-sm text-slate-400">
                VIP users
              </p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">
                {users.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-3xl bg-rose-950/50 px-4 py-3 text-sm text-rose-400">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-3xl bg-emerald-900/50 px-4 py-3 text-sm text-emerald-400">
          {success}
        </div>
      )}

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-100">
            Inventory management
          </h2>
          <div className="mt-4 space-y-4">
            {stats.lowStock.length === 0 ? (
              <p className="text-sm text-slate-400">
                All products have sufficient stock.
              </p>
            ) : (
              stats.lowStock.map((product) => (
                <div
                  key={product.id}
                  className="rounded-3xl border border-slate-700 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={getProductImage(product)}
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
                          Stock: {product.stock}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-950/50 px-3 py-1 text-xs text-amber-400">
                      Low stock
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-100">
            Best-selling products
          </h2>
          <div className="mt-4 space-y-3">
            {stats.bestSelling.map((product) => (
              <div
                key={product.id}
                className="rounded-3xl border border-slate-700 p-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={getProductImage(product)}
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
                      Category: {product.category}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-100">
            Add product
          </h2>
          <div className="mt-4 grid gap-4">
            {[
              "name",
              "activeIngredient",
              "category",
              "manufacturer",
            ].map((field) => (
              <input
                key={field}
                type="text"
                placeholder={field.replace(/([A-Z])/g, " $1")}
                value={
                  newProduct[field as keyof typeof newProduct] as string
                }
                onChange={(e) =>
                  setNewProduct((prev) => ({
                    ...prev,
                    [field]: e.target.value,
                  }))
                }
                className="rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none transition focus:border-primary"
              />
            ))}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Product Image URL
              </label>
              <input
                type="text"
                placeholder="https://example.com/product-image.jpg"
                value={newProduct.imageUrl}
                onChange={handleImageChange}
                className="w-full rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none transition focus:border-primary"
              />
              {imagePreview && !imageError && (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-16 w-16 rounded-2xl border-2 border-slate-700 object-cover"
                    onError={handleImageError}
                  />
                  <p className="text-xs text-emerald-400">
                    Image preview loaded
                  </p>
                </div>
              )}
              {imageError && newProduct.imageUrl && (
                <p className="mt-2 text-xs text-rose-400">
                  Invalid image URL. Please enter a valid image link.
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Price
                </label>
                <input
                  type="number"
                  placeholder="Price"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct((prev) => ({
                      ...prev,
                      price: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Stock
                </label>
                <input
                  type="number"
                  placeholder="Stock"
                  value={newProduct.stock}
                  onChange={(e) =>
                    setNewProduct((prev) => ({
                      ...prev,
                      stock: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none transition focus:border-primary"
                />
              </div>
            </div>
            <button
              onClick={handleProductSubmit}
              className="rounded-full bg-primary px-4 py-3 text-white transition hover:bg-blue-700"
            >
              Create Product
            </button>
          </div>
        </div>
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-100">
            Create VIP user
          </h2>
          <div className="mt-4 grid gap-4">
            {["fullName", "username", "phone", "password", "address"].map(
              (field) => (
                <input
                  key={field}
                  type={field === "password" ? "password" : "text"}
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={newUser[field as keyof typeof newUser] as string}
                  onChange={(e) =>
                    setNewUser((prev) => ({ ...prev, [field]: e.target.value }))
                  }
                  className="rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none transition focus:border-primary"
                />
              ),
            )}
            <select
              value={newUser.role}
              onChange={(e) =>
                setNewUser((prev) => ({ ...prev, role: e.target.value }))
              }
              className="rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none transition focus:border-primary"
            >
              <option value="VIP_CLIENT">VIP Client</option>
              <option value="STAFF">Staff</option>
            </select>
            <button
              onClick={handleUserCreate}
              className="rounded-full bg-primary px-4 py-3 text-white transition hover:bg-blue-700"
            >
              Create User
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-100">
          Product management
        </h2>
        <div className="mt-6 space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-3xl border border-slate-700 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    className="h-12 w-12 shrink-0 rounded-2xl border border-slate-700 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.png";
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-100">
                      {product.name}
                    </p>
                    <p className="truncate text-sm text-slate-400">
                      {product.activeIngredient} • {product.category} •{" "}
                      {product.manufacturer}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={productEdits[product.id]?.price ?? product.price}
                    onChange={(e) =>
                      setProductEdits((prev) => ({
                        ...prev,
                        [product.id]: {
                          price: Number(e.target.value),
                          stock: prev[product.id]?.stock ?? product.stock,
                        },
                      }))
                    }
                    className="w-24 rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none"
                    placeholder="Price"
                  />
                  <input
                    type="number"
                    min={0}
                    value={productEdits[product.id]?.stock ?? product.stock}
                    onChange={(e) =>
                      setProductEdits((prev) => ({
                        ...prev,
                        [product.id]: {
                          stock: Number(e.target.value),
                          price: prev[product.id]?.price ?? product.price,
                        },
                      }))
                    }
                    className="w-24 rounded-3xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-slate-100 outline-none"
                    placeholder="Stock"
                  />
                  <button
                    onClick={() => handleUpdateProduct(product.id)}
                    className="rounded-full bg-primary px-4 py-3 text-white transition hover:bg-blue-700"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => setDeleteTarget(product.id)}
                    className="rounded-full bg-rose-500 px-4 py-3 text-white transition hover:bg-rose-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {deleteTarget && (
        <Modal
          title="Delete product"
          onClose={() => setDeleteTarget(null)}
        >
          <p className="text-sm text-slate-300">
            Are you sure you want to delete this product? This action cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setDeleteTarget(null)}
              className="rounded-full bg-slate-700 px-4 py-3 text-sm text-slate-100 transition hover:bg-slate-600"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteProduct}
              className="rounded-full bg-rose-500 px-4 py-3 text-sm text-white transition hover:bg-rose-600"
            >
              Confirm Delete
            </button>
          </div>
        </Modal>
      )}

      <section className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-100">
          Orders queue
        </h2>
        <div className="mt-4 space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-slate-700 p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-100">
                    Order {order.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-slate-400">
                    Client: {order.user?.fullName} • {order.user?.phone}
                  </p>
                </div>
                <select
                  value={order.status}
                  onChange={(e) =>
                    handleUpdateOrderStatus(order.id, e.target.value)
                  }
                  className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300 outline-none transition focus:border-primary"
                >
                  <option value={order.status} disabled>
                    {order.status}
                  </option>
                  {getNextStatuses(order.status).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-slate-400">
                <p>Total: EGP {order.totalPrice.toFixed(2)}</p>
                <p>Items: {order.items.length}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
