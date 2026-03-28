import React from "react";
import Layout from "./Layout";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MonitoringDashboard from "./MonitoringDashboard";

export default function AdminPanel() {
  return (
    <Layout
      sidebar={<Sidebar />}
      header={<Header />}
    >
      {/* Main dashboard grid content */}
      <div className="col-span-12">
        <MonitoringDashboard />
      </div>
    </Layout>
  );
}
