import Image from "next/image";
import {
  LayoutDashboard,
  Sparkles,
  BarChart3,
  Heart,
  Wallet,
  BriefcaseBusiness,
  ClipboardList,
  Braces,
  LineChart,
  Bell,
  Newspaper,
  Settings,
  Rocket,
  ChevronDown,
} from "lucide-react";

const sidebarItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "ai-signals", label: "AI Signals", icon: Sparkles },
  { id: "markets", label: "Markets", icon: BarChart3 },
  { id: "watchlist", label: "Watchlist", icon: Heart },
  { id: "portfolio", label: "Portfolio", icon: Wallet },
  { id: "positions", label: "Positions", icon: BriefcaseBusiness },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "backtest", label: "Backtesting", icon: Braces },
  { id: "analytics", label: "Analytics", icon: LineChart },
  { id: "alerts", label: "Alerts", icon: Bell },
  { id: "news", label: "News", icon: Newspaper },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ activeTab, setActiveTab, logout }) {
  return (
    <aside className="tc-dashboard-sidebar">
      <div className="tc-sidebar-logo">
        <Image
          src="/dashboard-logo.png"
          alt="TradeCatchr"
          width={185}
          height={58}
          priority
        />
      </div>

      <nav className="tc-sidebar-nav">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`tc-sidebar-link ${active ? "active" : ""}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="tc-sidebar-upgrade">
        <Rocket size={21} />
        <strong>Upgrade to Pro</strong>
        <p>Unlock advanced AI models, backtesting & more.</p>
        <button type="button">Upgrade Now</button>
      </div>

      <div className="tc-sidebar-user">
        <div className="tc-sidebar-avatar">AS</div>
        <div>
          <strong>Alex Smith</strong>
          <span>Pro Plan</span>
        </div>
        <ChevronDown size={17} />
      </div>

      <button type="button" onClick={logout} className="tc-sidebar-logout">
        Logout
      </button>
    </aside>
  );
}