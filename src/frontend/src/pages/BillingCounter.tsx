import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Bill } from "../backend.d";
import ReceiptModal from "../components/ReceiptModal";
import { useCreateBill, useGetServiceItems } from "../hooks/useQueries";

type CartEntry = { id: bigint; name: string; price: number; qty: number };

export default function BillingCounter() {
  const { data: items, isLoading } = useGetServiceItems();
  const createBill = useCreateBill();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Map<string, CartEntry>>(new Map());
  const [receiptBill, setReceiptBill] = useState<Bill | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // qty state per item in the item list
  const [qtys, setQtys] = useState<Map<string, number>>(new Map());

  const getQty = (id: bigint) => qtys.get(String(id)) ?? 1;

  const setQty = (id: bigint, val: number) => {
    setQtys((prev) => {
      const next = new Map(prev);
      next.set(String(id), Math.max(1, val));
      return next;
    });
  };

  const addToCart = (id: bigint, name: string, price: number) => {
    const qty = getQty(id);
    const key = String(id);
    setCart((prev) => {
      const next = new Map(prev);
      const existing = next.get(key);
      if (existing) {
        next.set(key, { ...existing, qty: existing.qty + qty });
      } else {
        next.set(key, { id, name, price, qty });
      }
      return next;
    });
    toast.success(`Added ${qty}× ${name}`);
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => {
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) => {
      const next = new Map(prev);
      const entry = next.get(key);
      if (!entry) return prev;
      const newQty = entry.qty + delta;
      if (newQty <= 0) {
        next.delete(key);
      } else {
        next.set(key, { ...entry, qty: newQty });
      }
      return next;
    });
  };

  const clearCart = () => {
    setCart(new Map());
    setQtys(new Map());
  };

  const cartEntries = Array.from(cart.values());
  const grandTotal = cartEntries.reduce((sum, e) => sum + e.price * e.qty, 0);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, search]);

  const handleGenerateReceipt = async () => {
    if (cartEntries.length === 0) {
      toast.error("Bill is empty");
      return;
    }
    try {
      const lineItems: Array<[bigint, bigint]> = cartEntries.map((e) => [
        e.id,
        BigInt(e.qty),
      ]);
      const bill = await createBill.mutateAsync(lineItems);
      setReceiptBill(bill);
      setShowReceipt(true);
    } catch {
      toast.error("Failed to create bill");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Hero banner */}
      <div
        className="rounded-xl p-5 mb-6 text-white"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.42 0.09 215) 0%, oklch(0.57 0.13 185) 100%)",
        }}
      >
        <h1 className="text-2xl font-bold">Billing Counter</h1>
        <p className="text-white/70 text-sm mt-1">
          Select items and quantities to generate a bill
        </p>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Bill Entries */}
        <div
          className="bg-card rounded-lg shadow-card flex flex-col"
          data-ocid="billing.entries.card"
        >
          <div className="px-4 pt-4 pb-3 border-b border-border">
            <h2
              className="text-base font-semibold mb-3"
              style={{ color: "oklch(0.22 0.04 220)" }}
            >
              Bill Entries
            </h2>
            {/* Search */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "oklch(0.55 0.03 220)" }}
              />
              <input
                data-ocid="billing.search_input"
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring/50 transition"
              />
            </div>
          </div>

          <div className="overflow-auto flex-1" style={{ maxHeight: "480px" }}>
            {isLoading ? (
              <div
                className="p-4 space-y-2"
                data-ocid="billing.entries.loading_state"
              >
                {["s1", "s2", "s3", "s4", "s5", "s6", "s7"].map((k) => (
                  <Skeleton key={k} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead
                  className="sticky top-0 z-10"
                  style={{ background: "oklch(0.94 0.02 215)" }}
                >
                  <tr>
                    <th
                      className="text-left px-4 py-2.5 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Service
                    </th>
                    <th
                      className="text-right px-3 py-2.5 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Rate
                    </th>
                    <th
                      className="text-center px-3 py-2.5 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Qty
                    </th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, idx) => {
                    const q = getQty(item.id);
                    return (
                      <tr
                        key={String(item.id)}
                        data-ocid={`billing.entry.item.${idx + 1}`}
                        className="border-t border-border hover:bg-muted/30 transition-colors"
                      >
                        <td
                          className="px-4 py-2.5 font-medium"
                          style={{ color: "oklch(0.22 0.04 220)" }}
                        >
                          {item.name}
                        </td>
                        <td
                          className="px-3 py-2.5 text-right font-semibold text-xs"
                          style={{ color: "oklch(0.47 0.09 210)" }}
                        >
                          Rs. {Number(item.price)}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              data-ocid={`billing.qty_minus.${idx + 1}`}
                              onClick={() => setQty(item.id, q - 1)}
                              className="w-7 h-7 rounded flex items-center justify-center font-bold transition-colors hover:bg-primary/10"
                              style={{
                                color: "oklch(0.47 0.09 210)",
                                border: "1px solid oklch(0.885 0.015 215)",
                              }}
                            >
                              <Minus size={12} />
                            </button>
                            <span
                              className="w-7 text-center text-sm font-semibold"
                              style={{ color: "oklch(0.22 0.04 220)" }}
                            >
                              {q}
                            </span>
                            <button
                              type="button"
                              data-ocid={`billing.qty_plus.${idx + 1}`}
                              onClick={() => setQty(item.id, q + 1)}
                              className="w-7 h-7 rounded flex items-center justify-center font-bold transition-colors hover:bg-primary/10"
                              style={{
                                color: "oklch(0.47 0.09 210)",
                                border: "1px solid oklch(0.885 0.015 215)",
                              }}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            data-ocid={`billing.add_button.${idx + 1}`}
                            onClick={() =>
                              addToCart(item.id, item.name, Number(item.price))
                            }
                            className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-colors"
                            style={{ background: "oklch(0.47 0.09 210)" }}
                          >
                            Add
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && !isLoading && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm"
                        style={{ color: "oklch(0.55 0.03 220)" }}
                      >
                        No services found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right: Current Bill */}
        <div
          className="bg-card rounded-lg shadow-card flex flex-col"
          data-ocid="billing.bill.card"
        >
          <div className="px-4 pt-4 pb-3 border-b border-border">
            <h2
              className="text-base font-semibold flex items-center gap-2"
              style={{ color: "oklch(0.22 0.04 220)" }}
            >
              <ShoppingCart
                size={16}
                style={{ color: "oklch(0.47 0.09 210)" }}
              />
              Current Bill
              {cartEntries.length > 0 && (
                <span
                  className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{
                    background: "oklch(0.47 0.09 210 / 0.12)",
                    color: "oklch(0.47 0.09 210)",
                  }}
                >
                  {cartEntries.length} item{cartEntries.length !== 1 ? "s" : ""}
                </span>
              )}
            </h2>
          </div>

          <div className="flex-1 overflow-auto" style={{ maxHeight: "360px" }}>
            {cartEntries.length === 0 ? (
              <div
                className="p-10 text-center text-sm"
                style={{ color: "oklch(0.55 0.03 220)" }}
                data-ocid="billing.bill.empty_state"
              >
                <ShoppingCart size={28} className="mx-auto mb-3 opacity-30" />
                No items added yet.
                <br />
                Select items from the left panel.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead
                  className="sticky top-0"
                  style={{ background: "oklch(0.94 0.02 215)" }}
                >
                  <tr>
                    <th
                      className="text-left px-4 py-2.5 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Item
                    </th>
                    <th
                      className="text-center px-3 py-2.5 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Qty
                    </th>
                    <th
                      className="text-right px-3 py-2.5 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Amount
                    </th>
                    <th className="px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {cartEntries.map((entry, idx) => {
                    const key = String(entry.id);
                    return (
                      <tr
                        key={key}
                        data-ocid={`billing.bill.item.${idx + 1}`}
                        className="border-t border-border"
                      >
                        <td
                          className="px-4 py-2.5"
                          style={{ color: "oklch(0.22 0.04 220)" }}
                        >
                          {entry.name}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              data-ocid={`billing.bill.minus.${idx + 1}`}
                              onClick={() => updateCartQty(key, -1)}
                              className="w-6 h-6 rounded flex items-center justify-center text-xs transition-colors hover:bg-muted"
                              style={{
                                border: "1px solid oklch(0.885 0.015 215)",
                                color: "oklch(0.47 0.09 210)",
                              }}
                            >
                              <Minus size={10} />
                            </button>
                            <span
                              className="w-6 text-center text-sm font-semibold"
                              style={{ color: "oklch(0.22 0.04 220)" }}
                            >
                              {entry.qty}
                            </span>
                            <button
                              type="button"
                              data-ocid={`billing.bill.plus.${idx + 1}`}
                              onClick={() => updateCartQty(key, 1)}
                              className="w-6 h-6 rounded flex items-center justify-center text-xs transition-colors hover:bg-muted"
                              style={{
                                border: "1px solid oklch(0.885 0.015 215)",
                                color: "oklch(0.47 0.09 210)",
                              }}
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        </td>
                        <td
                          className="px-3 py-2.5 text-right font-semibold"
                          style={{ color: "oklch(0.22 0.04 220)" }}
                        >
                          Rs. {entry.price * entry.qty}
                        </td>
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            data-ocid={`billing.bill.delete_button.${idx + 1}`}
                            onClick={() => removeFromCart(key)}
                            className="p-1 rounded hover:bg-destructive/10 text-destructive transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Totals + actions */}
          <div className="px-4 py-4 border-t border-border mt-auto">
            <div
              className="flex justify-between items-center mb-1 text-sm"
              style={{ color: "oklch(0.55 0.03 220)" }}
            >
              <span>Subtotal</span>
              <span>Rs. {grandTotal}</span>
            </div>
            <div
              className="flex justify-between items-center mb-4 text-lg font-bold"
              style={{ color: "oklch(0.22 0.04 220)" }}
            >
              <span>Total Amount</span>
              <span style={{ color: "oklch(0.47 0.09 210)" }}>
                Rs. {grandTotal}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                data-ocid="billing.generate_receipt.button"
                onClick={handleGenerateReceipt}
                disabled={createBill.isPending || cartEntries.length === 0}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm text-white transition-all disabled:opacity-50"
                style={{ background: "oklch(0.47 0.09 210)" }}
              >
                <FileText size={15} />
                {createBill.isPending ? "Generating..." : "Generate Receipt"}
              </button>
              <button
                type="button"
                data-ocid="billing.clear_bill.button"
                onClick={clearCart}
                disabled={cartEntries.length === 0}
                className="px-4 py-2.5 rounded-lg font-semibold text-sm border transition-colors hover:bg-muted/40 disabled:opacity-40"
                style={{
                  borderColor: "oklch(0.885 0.015 215)",
                  color: "oklch(0.55 0.03 220)",
                }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      <ReceiptModal
        open={showReceipt}
        onClose={() => {
          setShowReceipt(false);
          clearCart();
        }}
        bill={receiptBill}
      />
    </div>
  );
}
