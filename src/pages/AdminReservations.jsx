import React, { useEffect, useState } from "react";
import api from "../Services/api";

const STATUS_PENDING = 'pending';
const STATUS_CONFIRMED = 'confirmed';
const STATUS_CANCELLED = 'cancelled';
const STATUS_COMPLETED = 'completed';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await api.get('/admin/reservations');
        setReservations(response.data.data || response.data); // support pagination
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch reservations:', error);
        setLoading(false);
      }
    };

    fetchReservations();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/admin/reservations/${id}/status`, { status: newStatus });
      setReservations(prev =>
        prev.map(res =>
          res.id === id ? { ...res, status: newStatus } : res
        )
      );
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Error updating status');
    }
  };

  if (loading) return <p>Loading reservations...</p>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">All Reservations</h2>
      {reservations.length === 0 ? (
        <p>No reservations found.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Guest</th>
              <th className="p-2 border">Room</th>
              <th className="p-2 border">Check-In</th>
              <th className="p-2 border">Check-Out</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Price</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((res) => (
              <tr key={res.id}>
                <td className="p-2 border">{res.guest_name}</td>
                <td className="p-2 border">{res.room?.title || "N/A"}</td>
                <td className="p-2 border">{new Date(res.check_in).toLocaleDateString()}</td>
                <td className="p-2 border">{new Date(res.check_out).toLocaleDateString()}</td>
                <td className="p-2 border capitalize">{res.status}</td>
                <td className="p-2 border">${res.total_price?.toFixed(2) || "0.00"}</td>
                <td className="p-2 border space-x-1">
                  <button
                    style={{
                      padding: '6px 10px',
                      backgroundColor: '#facc15',
                      borderRadius: '4px',
                      border: 'none',
                      cursor: 'pointer',
                      marginRight: '4px',
                    }}
                    onClick={() => updateStatus(res.id, STATUS_PENDING)}
                  >
                    Pending
                  </button>
                  <button
                    style={{
                      padding: '6px 10px',
                      backgroundColor: '#22c55e',
                      color: 'white',
                      borderRadius: '4px',
                      border: 'none',
                      cursor: 'pointer',
                      marginRight: '4px',
                    }}
                    onClick={() => updateStatus(res.id, STATUS_CONFIRMED)}
                  >
                    Confirm
                  </button>
                  <button
                    style={{
                      padding: '6px 10px',
                      backgroundColor: '#ef4444',
                      color: 'white',
                      borderRadius: '4px',
                      border: 'none',
                      cursor: 'pointer',
                      marginRight: '4px',
                    }}
                    onClick={() => updateStatus(res.id, STATUS_CANCELLED)}
                  >
                    Cancel
                  </button>
                  <button
                    style={{
                      padding: '6px 10px',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      borderRadius: '4px',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                    onClick={() => updateStatus(res.id, STATUS_COMPLETED)}
                  >
                    Complete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminReservations;
