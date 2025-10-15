
import React from "react";
import AdminNav from "../pages/AdminNav";
import AdminSideBare from "../pages/AdminSideBare";

const AdminLayout = ({ children }) => {
  return (
      <div style={{ display: "flex" }}>
      <AdminSideBare />
      <div style={{ marginLeft: "16rem", flex: 1 }}> 
        <AdminNav />
        <div style={{ padding: "1rem" }}>{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
