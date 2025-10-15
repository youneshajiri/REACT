
import React, { useEffect, useState } from "react";
import SummaryCard from "./SummaryCard";
import { FiHome, FiCheckCircle, FiXSquare } from "react-icons/fi";
import { getAdminSummary } from "../Services/api";

const Summary = () => {
  const [summary, setSummary] = useState({
    totalRooms: 0,
    availableRooms: 0,
    reservedRooms: 0
  });
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await getAdminSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch admin summary:", error);
      }
    };

    fetchSummary();
  }, []);
  return (
    <div style={{ padding: "2rem" }}>
      
      <h4 >Dashboard Overview</h4>

      
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "revert-layer",
          gap: "2rem",           // space between cards
          minHeight: "calc(100vh - 100px)" // keeps cards centered vertically without affecting header
        }}
      >
        <SummaryCard icon={<FiHome />} text="Total Rooms" number={summary.totalRooms} />
        <SummaryCard icon={<FiCheckCircle />} text="Rooms Available" number={summary.availableRooms} />
        <SummaryCard icon={<FiXSquare />} text="Rooms Reserved" number={summary.reservedRooms} />
      </div>
    </div>
  );
};

export default Summary;
