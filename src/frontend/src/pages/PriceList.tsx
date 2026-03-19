import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag } from "lucide-react";
import { useGetServiceItems } from "../hooks/useQueries";

export default function PriceList() {
  const { data: items, isLoading } = useGetServiceItems();

  const preloaded = items?.filter((i) => !i.isCustom) ?? [];
  const custom = items?.filter((i) => i.isCustom) ?? [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" data-ocid="pricelist.page">
      {/* Hero banner */}
      <div
        className="rounded-xl p-6 mb-8 text-white"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.42 0.09 215) 0%, oklch(0.57 0.13 185) 100%)",
        }}
      >
        <h1 className="text-2xl font-bold">Price List</h1>
        <p className="text-white/70 text-sm mt-1">
          All services offered at Br. Online Cyber Caffe
        </p>
      </div>

      <div className="grid gap-6">
        {/* Standard Services */}
        <section>
          <h2
            className="text-base font-semibold mb-3 flex items-center gap-2"
            style={{ color: "oklch(0.22 0.04 220)" }}
          >
            <Tag size={16} style={{ color: "oklch(0.47 0.09 210)" }} />
            Standard Services
          </h2>
          <div className="bg-card rounded-lg shadow-card overflow-hidden">
            <table className="w-full text-sm" data-ocid="pricelist.table">
              <thead>
                <tr style={{ background: "oklch(0.94 0.02 215)" }}>
                  <th
                    className="text-left px-4 py-3 font-semibold"
                    style={{ color: "oklch(0.22 0.04 220)" }}
                  >
                    Service
                  </th>
                  <th
                    className="text-right px-4 py-3 font-semibold"
                    style={{ color: "oklch(0.22 0.04 220)" }}
                  >
                    Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? ["s1", "s2", "s3", "s4", "s5", "s6", "s7"].map((k) => (
                      <tr key={k} className="border-t border-border">
                        <td className="px-4 py-3">
                          <Skeleton className="h-4 w-40" />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Skeleton className="h-4 w-16 ml-auto" />
                        </td>
                      </tr>
                    ))
                  : preloaded.map((item, idx) => (
                      <tr
                        key={String(item.id)}
                        data-ocid={`pricelist.item.${idx + 1}`}
                        className="border-t border-border hover:bg-muted/40 transition-colors"
                      >
                        <td
                          className="px-4 py-3 font-medium"
                          style={{ color: "oklch(0.22 0.04 220)" }}
                        >
                          {item.name}
                        </td>
                        <td
                          className="px-4 py-3 text-right font-semibold"
                          style={{ color: "oklch(0.47 0.09 210)" }}
                        >
                          Rs. {Number(item.price)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Custom Services */}
        {(custom.length > 0 || isLoading) && (
          <section>
            <h2
              className="text-base font-semibold mb-3 flex items-center gap-2"
              style={{ color: "oklch(0.22 0.04 220)" }}
            >
              <Tag size={16} style={{ color: "oklch(0.65 0.115 185)" }} />
              Custom Services
              <Badge variant="secondary" className="text-xs">
                {custom.length}
              </Badge>
            </h2>
            <div className="bg-card rounded-lg shadow-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: "oklch(0.94 0.02 215)" }}>
                    <th
                      className="text-left px-4 py-3 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Service
                    </th>
                    <th
                      className="text-right px-4 py-3 font-semibold"
                      style={{ color: "oklch(0.22 0.04 220)" }}
                    >
                      Rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {custom.map((item, idx) => (
                    <tr
                      key={String(item.id)}
                      data-ocid={`pricelist.custom.item.${idx + 1}`}
                      className="border-t border-border hover:bg-muted/40 transition-colors"
                    >
                      <td
                        className="px-4 py-3 font-medium"
                        style={{ color: "oklch(0.22 0.04 220)" }}
                      >
                        {item.name}
                      </td>
                      <td
                        className="px-4 py-3 text-right font-semibold"
                        style={{ color: "oklch(0.65 0.115 185)" }}
                      >
                        Rs. {Number(item.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
