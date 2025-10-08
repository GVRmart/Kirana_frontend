import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const AdminOrdersPage = () => {
  const [type, setType] = useState("regular"); // "regular" or "guest"
  const [regularOrders, setRegularOrders] = useState([]);
  const [guestOrders, setGuestOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch Regular Orders
  const fetchRegularOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/orders/admin/allorders`, {
        params: { status: statusFilter, page, limit },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setRegularOrders(res.data.orders || []);
    } catch (err) {
      console.error("Error fetching regular orders:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch Guest Orders
  const fetchGuestOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/guest-orders/all`, {
        params: { status: statusFilter, page, limit },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setGuestOrders(res.data.orders || []);
    } catch (err) {
      console.error("Error fetching guest orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (type === "regular") {
      fetchRegularOrders();
    } else {
      fetchGuestOrders();
    }
  }, [type, statusFilter, page]);

  // ✅ Update Status for Regular Orders
  const updateRegularOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await axios.put(
        `${API_URL}/api/orders/admin/${orderId}/status`,
        null,
        {
          params: { status: newStatus },
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      alert(`Updated to: ${res.data.status}`);
      fetchRegularOrders();
    } catch (err) {
        console.log(err)
      alert("Error updating regular order status");
    }
  };

  // ✅ Update Status for Guest Orders
  const updateGuestOrderStatus = async (orderId, newStatus) => {
    try {
      if (newStatus === "COD_DELIVERED") {
        await axios.put(
          `${API_URL}/api/guest-orders/admin/guest-order/${orderId}/mark-delivered`,
          {},
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );
        alert("Guest order marked as COD_DELIVERED");
        fetchGuestOrders();
      } else {
        alert("Only COD_DELIVERED allowed for guest orders");
      }
    } catch (err) {
      alert("Error updating guest order status");
    }
  };

  const orderList = type === "regular" ? regularOrders : guestOrders;

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Admin Orders</h2>

      <div className="flex gap-4 mb-4">
        <select onChange={(e) => setType(e.target.value)} value={type}>
          <option value="regular">Regular Orders</option>
          <option value="guest">Guest Orders</option>
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {type === "regular" ? (
            <>
              <option value="PENDING">PENDING</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="COD_DELIVERED">COD_DELIVERED</option>
            </>
          ) : (
            <option value="COD_DELIVERED">COD_DELIVERED</option>
          )}
        </select>

        <button
          className="bg-blue-600 text-white px-4 py-1 rounded"
          onClick={type === "regular" ? fetchRegularOrders : fetchGuestOrders}
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <table className="w-full table-auto border text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2 border">Order ID</th>
              <th className="p-2 border">User</th>
              <th className="p-2 border">Products</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Change Status</th>
            </tr>
          </thead>
          <tbody>
            {orderList.length > 0 ? (
              orderList.map((order) => {
                const isGuest = type === "guest";
                const userName = isGuest
                  ? `${order.address?.firstName || ""} ${order.address?.lastName || ""}`.trim()
                  : order.address?.fullName || order.user?.username || order.address?.email || "Guest";

                const productNames = (order.products || [])
                  .map(p => p.productName || p.productId)
                  .join(", ");

                return (
                  <tr key={order.orderId}>
                    <td className="p-2 border">{order.orderId}</td>
                    <td className="p-2 border">{userName}</td>
                    <td className="p-2 border">{productNames}</td>
                    <td className="p-2 border">{order.status}</td>
                    <td className="p-2 border">
                      <select
                        onChange={(e) =>
                          isGuest
                            ? updateGuestOrderStatus(order.orderId, e.target.value)
                            : updateRegularOrderStatus(order.orderId, e.target.value)
                        }
                        defaultValue=""
                      >
                        <option disabled value="">Change</option>
                        {isGuest ? (
                          <option value="COD_DELIVERED">COD_DELIVERED</option>
                        ) : (
                          <>
                            <option value="PENDING">PENDING</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="SHIPPED">SHIPPED</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="CANCELLED">CANCELLED</option>
                            <option value="COD_DELIVERED">COD_DELIVERED</option>
                          </>
                        )}
                      </select>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="p-2 border text-center" colSpan="5">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      <div className="flex justify-between mt-4">
        <button
          className="bg-gray-300 px-4 py-1 rounded"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Prev
        </button>
        <span>Page {page}</span>
        <button
          className="bg-gray-300 px-4 py-1 rounded"
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
