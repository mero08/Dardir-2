import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const DELIVERY_PRICE = 15;
const TIME_SLOTS = [
  "9:00 - 12:00 AM",
  "12:00 - 3:00 PM",
  "3:00 - 6:00 PM",
  "6:00 - 9:00 PM",
  "9:00 - 12:00 PM",
  "12:00 - 3:00 AM",
  "3:00 - 6:00 AM",
  "6:00 - 9:00 AM",
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();

  const [deliveryType, setDeliveryType] = useState<"SCHEDULED" | "NOW">("SCHEDULED");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState("");

  const itemsTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.product.price, 0),
    [items],
  );
  const deliveryFee = deliveryType === "NOW" ? DELIVERY_PRICE : 0;
  const totalPrice = itemsTotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!items.length) return;
    setPlacing(true);
    setMessage("");
    try {
      await api.post("/orders", {
        address: user?.address || "",
        deliveryType,
        deliveryTimeSlot: deliveryType === "SCHEDULED" ? deliveryTimeSlot : undefined,
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });
      setMessage("Order placed successfully.");
      clearCart();
      setTimeout(() => navigate("/vip"), 1500);
    } catch (err: any) {
      setMessage(err?.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  if (!items.length) {
    return (
      <div className="rounded-3xl bg-[#1e293b] p-8 text-center shadow-sm">
        <p className="text-slate-400">Your cart is empty.</p>
        <button
          onClick={() => navigate("/vip")}
          className="mt-4 rounded-full bg-primary px-6 py-2 text-white hover:bg-blue-700"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-100">Checkout</h1>
        <p className="mt-1 text-sm text-slate-400">Review and confirm your order</p>
      </div>

      {message && (
        <div
          className={`rounded-3xl px-4 py-3 text-sm ${
            message === "Order placed successfully."
              ? "bg-emerald-900/50 text-emerald-400"
              : "bg-rose-900/50 text-rose-400"
          }`}
        >
          {message}
        </div>
      )}

      <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-100">Selected Items</h2>
        <div className="mt-4 space-y-4">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex items-center justify-between rounded-2xl border border-slate-700 bg-[#0f172a] p-4"
            >
              <div className="flex-1">
                <p className="font-semibold text-slate-100">{item.product.name}</p>
                <p className="text-sm text-slate-400">
                  EGP {item.product.price.toFixed(2)} each
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, Math.max(1, item.quantity - 1))
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-sm text-slate-200 hover:bg-slate-600"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-slate-100">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-sm text-slate-200 hover:bg-slate-600"
                  >
                    +
                  </button>
                </div>
                <span className="w-24 text-right text-sm font-medium text-slate-200">
                  EGP {(item.quantity * item.product.price).toFixed(2)}
                </span>
                <button
                  onClick={() => removeItem(item.product.id)}
                  className="text-sm text-rose-400 hover:text-rose-300"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => navigate("/vip?addMore=1")}
          className="mt-4 rounded-full bg-slate-700 px-5 py-2 text-sm text-slate-200 hover:bg-slate-600"
        >
          + Add More
        </button>
      </div>

      <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-100">Notes</h2>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any additional instructions..."
          rows={3}
          className="mt-3 w-full resize-none rounded-2xl border border-slate-700 bg-[#0f172a] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-primary"
        />
      </div>

      <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-100">Delivery Options</h2>
        <div className="mt-4 space-y-4">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${
              deliveryType === "SCHEDULED"
                ? "border-primary bg-primary/10"
                : "border-slate-700 bg-[#0f172a]"
            }`}
          >
            <input
              type="radio"
              name="deliveryType"
              value="SCHEDULED"
              checked={deliveryType === "SCHEDULED"}
              onChange={() => setDeliveryType("SCHEDULED")}
              className="mt-1 accent-primary"
            />
            <div className="flex-1">
              <p className="font-medium text-slate-100">Scheduled Delivery Time</p>
              <p className="text-sm text-slate-400">Choose a time slot for delivery</p>
              {deliveryType === "SCHEDULED" && (
                <select
                  value={deliveryTimeSlot}
                  onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                  className="mt-3 w-full rounded-2xl border border-slate-700 bg-[#0f172a] px-4 py-2 text-sm text-slate-100 outline-none focus:border-primary"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </label>
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${
              deliveryType === "NOW"
                ? "border-primary bg-primary/10"
                : "border-slate-700 bg-[#0f172a]"
            }`}
          >
            <input
              type="radio"
              name="deliveryType"
              value="NOW"
              checked={deliveryType === "NOW"}
              onChange={() => setDeliveryType("NOW")}
              className="mt-1 accent-primary"
            />
            <div className="flex-1">
              <p className="font-medium text-slate-100">Deliver Now</p>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate-400">
                <li>Delivery within an hour</li>
                <li>+ EGP delivery price will be applied</li>
              </ul>
            </div>
          </label>
        </div>
      </div>

      <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">
              Items Total: <span className="text-slate-200">EGP {itemsTotal.toFixed(2)}</span>
            </p>
            {deliveryFee > 0 && (
              <p className="text-sm text-slate-400">
                Delivery Fee: <span className="text-slate-200">EGP {deliveryFee.toFixed(2)}</span>
              </p>
            )}
          </div>
          <p className="text-xl font-semibold text-slate-100">
            Total: EGP {totalPrice.toFixed(2)}
          </p>
        </div>
        <button
          onClick={handlePlaceOrder}
          disabled={placing || !items.length}
          className="mt-4 w-full rounded-full bg-primary py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {placing ? "Placing Order..." : "Place Order"}
        </button>
      </div>
    </div>
  );
};

export default CheckoutPage;
