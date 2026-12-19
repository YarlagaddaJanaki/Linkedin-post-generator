function Sidebar({ activePage, setActivePage }) {

  const menuItems = [
    { id: "generate", label: "Generate Posts", icon: "✍️" },
    { id: "pdf-generator", label: "PDF Generator", icon: "📄" },
    { id: "improve", label: "Improve Content", icon: "✨" },
    { id: "analyzer", label: "Post Analyzer", icon: "📊" },
    { id: "saved", label: "Saved Posts", icon: "🔖" }
  ]

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 min-h-screen bg-slate-950 text-white flex-col shrink-0">

        <div className="px-6 py-7 border-b border-slate-800">
          <h1 className="text-xl font-bold">
            LinkedIn <span className="text-blue-400">AI</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Content Studio
          </p>
        </div>

        <nav className="flex-1 px-4 py-7">
          <p className="text-xs font-semibold text-slate-500 uppercase mb-4 px-3">
            Workspace
          </p>

          <div className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  activePage === item.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="px-6 py-5 border-t border-slate-800">
          <p className="text-sm text-slate-300">AI LinkedIn Studio</p>
          <p className="text-xs text-slate-500 mt-1">
            Create. Improve. Grow.
          </p>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <div className="md:hidden w-full bg-slate-950 text-white">

        <div className="px-5 py-4">
          <h1 className="text-xl font-bold">
            LinkedIn <span className="text-blue-400">AI</span>
          </h1>
          <p className="text-xs text-slate-400">
            Content Studio
          </p>
        </div>

        <nav className="flex overflow-x-auto gap-2 px-3 pb-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`shrink-0 px-3 py-2 rounded-lg text-xs font-medium ${
                activePage === item.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

      </div>
    </>
  )
}

export default Sidebar