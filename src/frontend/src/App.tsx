import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Clock, List, LogOut, Monitor, PlusCircle, User } from "lucide-react";
import { useState } from "react";
import AddItem from "./pages/AddItem";
import BillHistory from "./pages/BillHistory";
import BillingCounter from "./pages/BillingCounter";
import PriceList from "./pages/PriceList";

const queryClient = new QueryClient();

type Tab = "billing" | "pricelist" | "additem" | "history";

const navItems: { id: Tab; label: string; icon: typeof Monitor }[] = [
  { id: "pricelist", label: "Price List", icon: List },
  { id: "billing", label: "Billing Counter", icon: Monitor },
  { id: "history", label: "History", icon: Clock },
  { id: "additem", label: "Add Item", icon: PlusCircle },
];

function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>("billing");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
      <header
        className="fixed top-0 left-0 right-0 z-50 no-print"
        style={{ background: "oklch(0.22 0.055 213)" }}
      >
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
          {/* Brand */}
          <div className="flex flex-col leading-tight mr-4 shrink-0">
            <span className="text-white font-bold text-base tracking-wide">
              Br. Online
            </span>
            <span
              className="text-xs font-medium tracking-wider"
              style={{ color: "oklch(0.65 0.115 185)" }}
            >
              Cyber Caffe
            </span>
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-1 flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  data-ocid={`nav.${item.id}.link`}
                  onClick={() => setActiveTab(item.id)}
                  className="relative flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors"
                  style={{
                    color: isActive
                      ? "oklch(0.65 0.115 185)"
                      : "rgba(255,255,255,0.75)",
                  }}
                >
                  <Icon size={14} />
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ background: "oklch(0.65 0.115 185)" }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* User info */}
          <div className="flex items-center gap-2 ml-auto shrink-0">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "oklch(0.47 0.09 210)", color: "white" }}
            >
              <User size={14} />
            </div>
            <span className="text-white text-sm hidden sm:block">Owner</span>
            <button
              type="button"
              data-ocid="nav.logout.button"
              className="text-white/50 hover:text-white ml-2 transition-colors"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 pt-14">
        {activeTab === "billing" && <BillingCounter />}
        {activeTab === "pricelist" && <PriceList />}
        {activeTab === "additem" && <AddItem />}
        {activeTab === "history" && <BillHistory />}
      </main>

      {/* Footer */}
      <footer
        className="py-3 text-center text-xs no-print"
        style={{ color: "oklch(0.55 0.03 220)" }}
      >
        &copy; {new Date().getFullYear()} Br. Online Cyber Caffe &nbsp;·&nbsp;
        Built with ♥ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
          style={{ color: "oklch(0.65 0.115 185)" }}
        >
          caffeine.ai
        </a>
      </footer>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}
