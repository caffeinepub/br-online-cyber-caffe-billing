import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddCustomItem,
  useDeleteCustomItem,
  useGetServiceItems,
} from "../hooks/useQueries";

type Row = { id: number; name: string; price: string };

let rowIdCounter = 0;
const newRow = (): Row => ({ id: ++rowIdCounter, name: "", price: "" });
const blankRows = (): Row[] => [newRow(), newRow(), newRow()];

export default function AddItem() {
  const { data: items, isLoading } = useGetServiceItems();
  const addMutation = useAddCustomItem();
  const deleteMutation = useDeleteCustomItem();

  const [rows, setRows] = useState<Row[]>(blankRows);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const customItems = items?.filter((i) => i.isCustom) ?? [];

  const updateRow = (
    id: number,
    field: keyof Omit<Row, "id">,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  };

  const removeRow = (id: number) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const addRow = () => {
    setRows((prev) => [...prev, newRow()]);
  };

  const handleAddAll = async () => {
    const valid = rows.filter((r) => {
      const n = r.name.trim();
      const p = Number.parseFloat(r.price);
      return n && !Number.isNaN(p) && p > 0;
    });

    if (valid.length === 0) {
      toast.error("Fill in at least one row with a name and price");
      return;
    }

    setIsSubmitting(true);
    try {
      await Promise.all(
        valid.map((r) =>
          addMutation.mutateAsync({
            name: r.name.trim(),
            price: BigInt(Math.round(Number.parseFloat(r.price))),
          }),
        ),
      );
      toast.success(
        `${valid.length} service${valid.length > 1 ? "s" : ""} added to price list`,
      );
      setRows(blankRows());
    } catch {
      toast.error("Failed to add some items");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: bigint, itemName: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(`"${itemName}" removed`);
    } catch {
      toast.error("Failed to delete item");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" data-ocid="additem.page">
      {/* Hero */}
      <div
        className="rounded-xl p-6 mb-8 text-white"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.42 0.09 215) 0%, oklch(0.57 0.13 185) 100%)",
        }}
      >
        <h1 className="text-2xl font-bold">Add Custom Services</h1>
        <p className="text-white/70 text-sm mt-1">
          Add multiple services to your price list at once
        </p>
      </div>

      {/* Batch add card */}
      <div className="bg-card rounded-lg shadow-card p-6 mb-6">
        <h2
          className="text-base font-semibold mb-4"
          style={{ color: "oklch(0.22 0.04 220)" }}
        >
          New Service Items
        </h2>

        {/* Header row */}
        <div className="hidden sm:grid grid-cols-[1fr_120px_36px] gap-2 mb-1 px-1">
          <span
            className="text-xs font-medium"
            style={{ color: "oklch(0.55 0.03 220)" }}
          >
            Service Name
          </span>
          <span
            className="text-xs font-medium"
            style={{ color: "oklch(0.55 0.03 220)" }}
          >
            Price (Rs.)
          </span>
          <span />
        </div>

        {/* Rows */}
        <div className="space-y-2">
          {rows.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-[1fr_120px_36px] gap-2 items-center"
              data-ocid={`additem.item.${idx + 1}`}
            >
              <Input
                data-ocid="additem.name.input"
                placeholder="e.g. Lamination"
                value={row.name}
                onChange={(e) => updateRow(row.id, "name", e.target.value)}
              />
              <Input
                data-ocid="additem.price.input"
                type="number"
                min="1"
                placeholder="e.g. 25"
                value={row.price}
                onChange={(e) => updateRow(row.id, "price", e.target.value)}
              />
              <button
                type="button"
                data-ocid={`additem.delete_button.${idx + 1}`}
                onClick={() => removeRow(row.id)}
                className="flex items-center justify-center h-9 w-9 rounded hover:bg-destructive/10 text-destructive transition-colors"
                title="Remove row"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        {/* Add row + submit */}
        <div className="flex gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            data-ocid="additem.secondary_button"
            onClick={addRow}
            className="flex-1"
          >
            <PlusCircle size={15} className="mr-2" />
            Add Row
          </Button>
          <Button
            type="button"
            data-ocid="additem.submit_button"
            onClick={handleAddAll}
            disabled={isSubmitting}
            className="flex-1 font-semibold"
            style={{ background: "oklch(0.47 0.09 210)", color: "white" }}
          >
            <PlusCircle size={15} className="mr-2" />
            {isSubmitting ? "Adding..." : "Add All to Price List"}
          </Button>
        </div>
      </div>

      {/* Custom items list */}
      <div className="bg-card rounded-lg shadow-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h2
            className="text-base font-semibold"
            style={{ color: "oklch(0.22 0.04 220)" }}
          >
            Custom Services ({customItems.length})
          </h2>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-2" data-ocid="additem.loading_state">
            {["s1", "s2", "s3"].map((k) => (
              <Skeleton key={k} className="h-10 w-full" />
            ))}
          </div>
        ) : customItems.length === 0 ? (
          <div
            className="p-8 text-center text-sm"
            style={{ color: "oklch(0.55 0.03 220)" }}
            data-ocid="additem.empty_state"
          >
            No custom services added yet.
          </div>
        ) : (
          <ul>
            {customItems.map((item, idx) => (
              <li
                key={String(item.id)}
                data-ocid={`additem.item.${idx + 1}`}
                className="flex items-center justify-between px-4 py-3 border-b border-border last:border-b-0"
              >
                <div>
                  <span
                    className="font-medium text-sm"
                    style={{ color: "oklch(0.22 0.04 220)" }}
                  >
                    {item.name}
                  </span>
                  <span
                    className="ml-3 text-sm font-semibold"
                    style={{ color: "oklch(0.65 0.115 185)" }}
                  >
                    Rs. {Number(item.price)}
                  </span>
                </div>
                <button
                  type="button"
                  data-ocid={`additem.delete_button.${idx + 1}`}
                  onClick={() => handleDelete(item.id, item.name)}
                  disabled={deleteMutation.isPending}
                  className="p-1.5 rounded hover:bg-destructive/10 text-destructive transition-colors"
                  title="Delete service"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
