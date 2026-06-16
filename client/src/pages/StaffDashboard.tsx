import { useEffect, useState } from "react";
import api from "../api/axios";
import socket from "../api/socket";
import Modal from "../components/Modal";
import type { Order } from "../types";

const allowedTransitions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELED"],
  CONFIRMED: ["PREPARING", "CANCELED"],
  PREPARING: ["OUT_FOR_DELIVERY", "CANCELED"],
  OUT_FOR_DELIVERY: ["COMPLETED", "CANCELED"],
  COMPLETED: ["CANCELED"],
  CANCELED: ["COMPLETED"],
};

const statusColors: Record<string, string> = {
  PENDING: "bg-amber-950/50 text-amber-400",
  CONFIRMED: "bg-blue-950/50 text-blue-400",
  PREPARING: "bg-purple-950/50 text-purple-400",
  OUT_FOR_DELIVERY: "bg-cyan-950/50 text-cyan-400",
  COMPLETED: "bg-emerald-950/50 text-emerald-400",
  CANCELED: "bg-rose-950/50 text-rose-400",
};

const StaffDashboard = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState<{
    orderId: string;
    status: string;
  } | null>(null);

  useEffect(() => {
    fetchOrders();
    socket.on("orderCreated", fetchOrders);
    socket.on("orderUpdated", fetchOrders);
    return () => {
      socket.off("orderCreated", fetchOrders);
      socket.off("orderUpdated", fetchOrders);
    };
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get("/orders");
      setOrders(response.data.data);
    } catch (err) {
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    try {
      setError("");
      setSuccess("");
      await api.patch(`/orders/${orderId}/status`, { status });
      setSuccess(`Order status updated to ${status}`);
      fetchOrders();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update order status");
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-100">
          Order view
        </h1>
        <p className="mt-2 text-slate-400">
          Staff can review and update order progress in real time.
        </p>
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

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-100">
            Live queue
          </h2>
          <div className="mt-4 space-y-4">
            {loading ? (
              <p className="text-sm text-slate-400">Loading orders...</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-slate-400">No orders yet.</p>
            ) : (
              orders.map((order) => (
              <button
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className="w-full rounded-3xl border border-slate-700 p-4 text-left hover:border-primary"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold text-slate-100">
                    Order {order.id.slice(0, 8)}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs ${statusColors[order.status] || "bg-slate-800 text-slate-300"}`}>
                    {order.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  Client: {order.user?.fullName}
                </p>
              </button>
            )))}
      </div>

      {confirmTarget && (
        <Modal
          title="Confirm status change"
          onClose={() => setConfirmTarget(null)}
        >
          <p className="text-sm text-slate-300">
            Change order status to{" "}
            <span className="font-semibold text-slate-100">
              {confirmTarget.status}
            </span>
            ?
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setConfirmTarget(null)}
              className="rounded-full bg-slate-700 px-4 py-3 text-sm text-slate-100 transition hover:bg-slate-600"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                updateStatus(confirmTarget.orderId, confirmTarget.status);
                setConfirmTarget(null);
              }}
              className="rounded-full bg-primary px-4 py-3 text-sm text-white transition hover:bg-blue-700"
            >
              Confirm
            </button>
          </div>
        </Modal>
      )}
    </div>
        <div className="rounded-3xl bg-[#1e293b] p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-100">
            Order details
          </h2>
          {selectedOrder ? (
            <div className="mt-4 space-y-4">
    <div>
      <p className="text-sm text-slate-400">
        Customer
      </p>
      <p className="font-semibold text-slate-100">
        {selectedOrder.user?.fullName}
      </p>
      <p className="text-sm text-slate-400">
        {selectedOrder.user?.phone}
      </p>
      <p className="text-sm text-slate-400">
        {selectedOrder.user?.address}
      </p>
    </div>
    {selectedOrder.deliveryType && (
      <div className="rounded-3xl border border-slate-700 p-4">
        <h3 className="font-semibold text-slate-100">
          Delivery Information
        </h3>
        <p className="mt-2 text-sm text-slate-300">
          {selectedOrder.deliveryType === "SCHEDULED" && selectedOrder.deliveryTimeSlot ? (
            <>
              Scheduled Delivery: <span className="font-medium">{selectedOrder.deliveryTimeSlot}</span>
            </>
          ) : (
            <>
              Delivery: <span className="font-medium">ASAP (within an hour)</span>
            </>
          )}
        </p>
      </div>
    )}
    <div className="rounded-3xl border border-slate-700 p-4">
      <h3 className="font-semibold text-slate-100">
        Items
      </h3>
      <div className="mt-3 space-y-3">
        {selectedOrder.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 text-sm text-slate-300"
          >
            <div className="flex items-center gap-3">
              <img
                src={(item.product as any).imageUrl || "/placeholder.png"}
                alt={item.product.name}
                className="h-10 w-10 shrink-0 rounded-xl border border-slate-700 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.png";
                }}
              />
              <div>
                <p>{item.product.name}</p>
                <p className="text-xs text-slate-400">
                  Qty: {item.quantity}
                </p>
              </div>
            </div>
            <p>EGP {(item.price * item.quantity).toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
               {selectedOrder.notes && (
                 <div className="rounded-3xl border border-slate-700 p-4">
                   <h3 className="font-semibold text-slate-100">
                     Notes
                   </h3>
                   <p className="mt-2 text-sm text-slate-300">
                     {selectedOrder.notes}
                   </p>
                 </div>
               )}
              <div className="grid gap-3">
                <p className="text-sm text-slate-400">
                  Update order status
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {allowedTransitions[selectedOrder.status]?.map((status) => (
                    <button
                      key={status}
                      onClick={() =>
                        setConfirmTarget({
                          orderId: selectedOrder.id,
                          status,
                        })
                      }
                      className={`rounded-full px-4 py-2 text-sm transition hover:opacity-80 ${
                        status === selectedOrder.status
                          ? statusColors[status]
                          : "bg-slate-800 text-slate-100 hover:bg-slate-700"
                      }`}
                    >
                      {status}
                    </button>
            ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              Select an order from the queue to see details.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
