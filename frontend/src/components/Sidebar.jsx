const navItems = ["Dashboard", "Documents", "Upload", "Search", "Settings"];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">SV</span>
        <span>SmartVault AI</span>
      </div>

      <nav>
        {navItems.map((item) => (
          <a key={item} href="#" className={item === "Dashboard" ? "nav-link active" : "nav-link"}>
            {item}
          </a>
        ))}
      </nav>

      <p className="sidebar-note">Other pages coming soon</p>
    </aside>
  );
}