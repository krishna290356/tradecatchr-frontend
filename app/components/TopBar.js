import {
  Bell,
  LogOut,
  Menu,
  Search,
  Settings,
} from "lucide-react";

export default function TopBar({ fetchScan, loading, logout }) {
  return (
    <header className="tc-topbar">
      <div className="tc-topbar-left">
        <button className="tc-topbar-menu">
          <Menu size={20} />
        </button>

        <div className="tc-topbar-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search markets, assets, signals..."
          />
        </div>
      </div>

      <div className="tc-topbar-right">
        <button className="tc-topbar-icon">
          <Bell size={18} />
        </button>

        <button
          className="tc-topbar-scan-btn"
          onClick={fetchScan}
        >
          {loading ? "Scanning..." : "+ Add Widget"}
        </button>

        <button className="tc-topbar-icon">
          <Settings size={18} />
        </button>

        <button className="tc-topbar-icon" onClick={logout} title="Logout">
          <LogOut size={18} />
        </button>

        <div className="tc-topbar-profile">
          <div className="tc-profile-avatar">
            AS
          </div>

          <div className="tc-profile-meta">
            <strong>Alex Smith</strong>
            <span>Pro Plan</span>
          </div>
        </div>
      </div>
    </header>
  );
}
