import { useState } from "react";
import { useCart } from "../context/CartContext";

const CartDrawer = ({ onCheckout }: { onCheckout: () => void }) => {
  const { items, removeItem, updateQuantity, total } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 left-5 z-40">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-full bg-slate-900 px-5 py-3 text-white shadow-xl hover:bg-slate-800"
      >
        Cart ({items.length})
      </button>
      {open && (
        <div className="mt-3 w-[320px] rounded-3xl border border-slate-700 bg-[#0f172a] p-4 shadow-2xl">
          <h3 className="text-lg font-semibold text-slate-100">
            Shopping Cart
          </h3>
          <div className="mt-4 space-y-4">
            {items.length === 0 ? (
              <p className="text-sm text-slate-400">
                Your cart is empty.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.product.id}
                  className="rounded-3xl border border-slate-700 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-100">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-slate-400">
                        EGP {item.product.price.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-sm text-rose-400 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) =>
                        updateQuantity(
                          item.product.id,
                          Number(event.target.value),
                        )
                      }
                      className="w-20 rounded-full border border-slate-700 bg-[#0f172a] px-3 py-2 text-sm text-slate-100"
                    />
                    <span className="text-sm font-medium text-slate-300">
                      Total: EGP{" "}
                      {(item.quantity * item.product.price).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 border-t border-slate-700 pt-4 text-right">
            <p className="font-semibold text-slate-100">Subtotal: EGP {total.toFixed(2)}</p>
            <button
              onClick={onCheckout}
              disabled={!items.length}
              className="mt-3 w-full rounded-full bg-primary px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartDrawer;
