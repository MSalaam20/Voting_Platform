import React from "react";

export default function Layout({ sidebar, header, children }) {
  return (
    <div className="min-h-screen flex bg-[#f6f8fb]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-65 bg-[#16213e] text-white h-screen fixed left-0 top-0 z-40 border-r border-blue-950 shadow-lg">
        {sidebar}
      </aside>
      {/* Main Area */}
      <div className="flex-1 flex flex-col min-h-screen md:ml-65">
        {/* Header */}
        <header className="sticky top-0 left-0 right-0 h-16 bg-white border-b border-blue-100 flex items-center z-30 shadow-sm px-8">
          {header}
        </header>
        {/* Main Content Grid */}
        <main className="flex-1 py-8 px-4 md:px-8 w-full max-w-400 mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
