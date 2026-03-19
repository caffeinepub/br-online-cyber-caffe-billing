import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Receipt } from "lucide-react";
import { useState } from "react";
import type { Bill } from "../backend.d";
import { useGetAllBills } from "../hooks/useQueries";

function formatDate(nanoseconds: bigint) {
  const ms = Number(nanoseconds / BigInt(1_000_000));
  return new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function BillHistory() {
  const { data: bills, isLoading } = useGetAllBills();
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const sorted = [...(bills ?? [])].sort((a, b) =>
    Number(b.createdAt - a.createdAt),
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" data-ocid="history.page">
      {/* Hero */}
      <div
        className="rounded-xl p-6 mb-8 text-white"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.42 0.09 215) 0%, oklch(0.57 0.13 185) 100%)",
        }}
      >
        <h1 className="text-2xl font-bold">Bill History</h1>
        <p className="text-white/70 text-sm mt-1">
          {sorted.length} total bills recorded
        </p>
      </div>

      <div className="bg-card rounded-lg shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3" data-ocid="history.loading_state">
            {["s1", "s2", "s3", "s4", "s5"].map((k) => (
              <Skeleton key={k} className="h-12 w-full" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div
            className="p-10 text-center text-sm"
            style={{ color: "oklch(0.55 0.03 220)" }}
            data-ocid="history.empty_state"
          >
            <Receipt size={32} className="mx-auto mb-3 opacity-30" />
            No bills created yet. Head to Billing Counter to create your first
            bill.
          </div>
        ) : (
          <table className="w-full text-sm" data-ocid="history.table">
            <thead>
              <tr style={{ background: "oklch(0.94 0.02 215)" }}>
                <th
                  className="text-left px-4 py-3 font-semibold"
                  style={{ color: "oklch(0.22 0.04 220)" }}
                >
                  Bill #
                </th>
                <th
                  className="text-left px-4 py-3 font-semibold"
                  style={{ color: "oklch(0.22 0.04 220)" }}
                >
                  Date &amp; Time
                </th>
                <th
                  className="text-left px-4 py-3 font-semibold"
                  style={{ color: "oklch(0.22 0.04 220)" }}
                >
                  Items
                </th>
                <th
                  className="text-right px-4 py-3 font-semibold"
                  style={{ color: "oklch(0.22 0.04 220)" }}
                >
                  Total
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((bill, idx) => (
                <tr
                  key={String(bill.id)}
                  data-ocid={`history.item.${sorted.indexOf(bill) + 1}`}
                  className="border-t border-border hover:bg-muted/40 transition-colors"
                >
                  <td
                    className="px-4 py-3 font-semibold"
                    style={{ color: "oklch(0.47 0.09 210)" }}
                  >
                    #{String(bill.id)}
                  </td>
                  <td
                    className="px-4 py-3"
                    style={{ color: "oklch(0.55 0.03 220)" }}
                  >
                    {formatDate(bill.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">
                      {bill.items.length} item
                      {bill.items.length !== 1 ? "s" : ""}
                    </Badge>
                  </td>
                  <td
                    className="px-4 py-3 text-right font-bold"
                    style={{ color: "oklch(0.22 0.04 220)" }}
                  >
                    Rs. {Number(bill.total)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      data-ocid={`history.edit_button.${idx + 1}`}
                      onClick={() => setSelectedBill(bill)}
                      className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors hover:bg-primary/10"
                      style={{ color: "oklch(0.47 0.09 210)" }}
                    >
                      <Eye size={13} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Bill detail dialog */}
      <Dialog
        open={!!selectedBill}
        onOpenChange={(open) => !open && setSelectedBill(null)}
      >
        <DialogContent className="max-w-md" data-ocid="history.dialog">
          <DialogHeader>
            <DialogTitle>
              Bill #{selectedBill ? String(selectedBill.id) : ""}
            </DialogTitle>
          </DialogHeader>
          {selectedBill && (
            <div className="space-y-4">
              <p className="text-sm" style={{ color: "oklch(0.55 0.03 220)" }}>
                {formatDate(selectedBill.createdAt)}
              </p>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 font-semibold">Item</th>
                    <th className="text-center py-2 font-semibold">Qty</th>
                    <th className="text-right py-2 font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedBill.items.map((item) => (
                    <tr
                      key={String(item.itemId)}
                      className="border-b border-border/50"
                    >
                      <td className="py-2">{item.name}</td>
                      <td className="py-2 text-center">
                        {Number(item.quantity)}
                      </td>
                      <td className="py-2 text-right">
                        Rs. {Number(item.price) * Number(item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2} className="pt-3 font-bold">
                      Total
                    </td>
                    <td
                      className="pt-3 text-right font-bold text-base"
                      style={{ color: "oklch(0.47 0.09 210)" }}
                    >
                      Rs. {Number(selectedBill.total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              <button
                type="button"
                data-ocid="history.close_button"
                onClick={() => setSelectedBill(null)}
                className="w-full py-2 rounded font-medium text-sm transition-colors"
                style={{ background: "oklch(0.47 0.09 210)", color: "white" }}
              >
                Close
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
