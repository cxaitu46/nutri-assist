import { 
  LogOut 
} from "lucide-react";
import { User } from "../types";

interface LNavbarProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function LNavbar({ user, activeTab, setActiveTab, onLogout }: LNavbarProps) {
  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "track", label: "Food Log" },
    { id: "diet-advice", label: "Diet Advice" },
    { id: "plans", label: "Diet Plans" },
    { id: "profile", label: "Profile" },
  ];

  return (
    <header id="app-header" className="sticky top-0 z-50 w-full border-b border-[#CBD5E1] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
          <div className="w-8 h-8 bg-[#0F172A] flex items-center justify-center rounded-none">
            <div className="w-4 h-4 bg-[#22C55E] rounded-none"></div>
          </div>
          <span className="font-bold text-lg tracking-tight text-[#0F172A] font-sans">NUTRITION.OS</span>
        </div>

        {/* Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex gap-8 text-xs font-bold uppercase tracking-wider text-[#64748B]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`h-16 flex items-center cursor-pointer border-b-2 transition-all rounded-none outline-none ${
                  isActive
                    ? "text-[#0F172A] border-[#0F172A]"
                    : "border-transparent hover:text-[#0F172A]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* User Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs font-bold text-[#0F172A]">{user.username}</span>
            <span className="text-[10px] text-[#64748B] font-semibold uppercase tracking-wider">
              {user.goal.replace("_", " ")}
            </span>
          </div>

          <div className="w-10 h-10 bg-[#E2E8F0] border border-[#CBD5E1] flex items-center justify-center font-sans text-xs font-bold text-[#0F172A] rounded-none">
            {user.username.substring(0, 2).toUpperCase()}
          </div>

          <button
            id="logout-btn"
            onClick={onLogout}
            title="Log Out"
            className="flex h-10 w-10 items-center justify-center border border-[#CBD5E1] text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 transition-all rounded-none cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile navigation rail */}
      <div className="md:hidden flex items-center justify-around border-t border-[#CBD5E1] bg-white py-2 px-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 transition-all rounded-none ${
                isActive ? "text-[#0F172A] border-b-2 border-[#0F172A]" : "text-[#64748B]"
              }`}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
