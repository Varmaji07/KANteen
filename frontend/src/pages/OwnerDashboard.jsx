import { useState, useEffect, useCallback } from "react";
import {
    getAllOrders,
    updateOrderStatus,
    getAllMenuItems,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleAvailability,
} from "../services/api";

const STATUS_FLOW = ["pending", "preparing", "ready", "picked_up"];
const STATUS_CONFIG = {
    pending: { label: "Pending", color: "text-yellow-300", bg: "bg-yellow-400/10", border: "border-yellow-400/30", icon: "⏳" },
    preparing: { label: "Preparing", color: "text-blue-300", bg: "bg-blue-400/10", border: "border-blue-400/30", icon: "👨‍🍳" },
    ready: { label: "Ready", color: "text-green-300", bg: "bg-green-400/10", border: "border-green-400/30", icon: "✅" },
    picked_up: { label: "Picked Up", color: "text-gray-400", bg: "bg-gray-400/10", border: "border-gray-400/30", icon: "📦" },
};
const NEXT_ACTION = {
    pending: { label: "Start Preparing", bg: "bg-blue-600 hover:bg-blue-500", icon: "👨‍🍳" },
    preparing: { label: "Mark Ready", bg: "bg-green-600 hover:bg-green-500", icon: "✅" },
    ready: { label: "Mark Picked Up", bg: "bg-gray-600 hover:bg-gray-500", icon: "📦" },
};

export default function OwnerDashboard() {
    const [tab, setTab] = useState("orders");

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-900/30 via-transparent to-indigo-900/30" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 animate-fade-in-up">
                        Owner{" "}
                        <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                            Dashboard
                        </span>
                    </h1>
                    <p className="text-gray-400 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
                        Manage orders and menu items
                    </p>

                    {/* Tabs */}
                    <div className="flex gap-2 mt-6 animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
                        <button
                            onClick={() => setTab("orders")}
                            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer ${tab === "orders"
                                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25"
                                    : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-gray-700/50"
                                }`}
                        >
                            🗂️ Live Orders
                        </button>
                        <button
                            onClick={() => setTab("menu")}
                            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer ${tab === "menu"
                                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25"
                                    : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-gray-700/50"
                                }`}
                        >
                            📋 Menu Management
                        </button>
                    </div>
                </div>
            </div>

            {/* Tab Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                {tab === "orders" ? <OrdersTab /> : <MenuTab />}
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════
   ORDERS TAB
   ═══════════════════════════════════════════════════════ */
function OrdersTab() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const fetchOrders = useCallback(async () => {
        try {
            const { data } = await getAllOrders();
            // Sort oldest first
            data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            setOrders(data);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, [fetchOrders]);

    const advanceStatus = async (order) => {
        const currentIdx = STATUS_FLOW.indexOf(order.orderStatus);
        if (currentIdx >= STATUS_FLOW.length - 1) return;
        const nextStatus = STATUS_FLOW[currentIdx + 1];
        setUpdatingId(order._id);
        try {
            await updateOrderStatus(order._id, nextStatus);
            await fetchOrders();
        } catch (err) {
            console.error("Failed to update status:", err);
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-32">
                <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="text-center py-32 animate-fade-in-up">
                <span className="text-6xl mb-4 block">📭</span>
                <h2 className="text-2xl font-bold text-gray-300 mb-2">No active orders</h2>
                <p className="text-gray-500">Orders will appear here when students place them</p>
                <p className="text-gray-600 text-sm mt-2">Auto-refreshes every 10 seconds</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 stagger">
            <p className="text-sm text-gray-500 mb-2">
                {orders.length} active order{orders.length !== 1 ? "s" : ""} • Auto-refreshes every 10s
            </p>

            {orders.map((order) => {
                const status = STATUS_CONFIG[order.orderStatus];
                const nextAction = NEXT_ACTION[order.orderStatus];
                const time = new Date(order.createdAt).toLocaleString("en-IN", {
                    hour: "2-digit", minute: "2-digit", day: "numeric", month: "short",
                });

                return (
                    <div
                        key={order._id}
                        className="backdrop-blur-xl bg-[rgba(30,30,50,0.6)] border border-gray-700/50 rounded-2xl p-6 hover:border-violet-500/20 transition-all duration-300"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            {/* Left: Order info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                    <span className="font-mono text-xl font-black text-white tracking-wider">
                                        #{order.orderId}
                                    </span>
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.border} border ${status.color}`}>
                                        {status.icon} {status.label}
                                    </span>
                                    <span className="text-gray-500 text-sm">{time}</span>
                                </div>

                                {/* Student info */}
                                <p className="text-gray-400 text-sm mb-3">
                                    <span className="text-gray-500">Student:</span>{" "}
                                    <span className="text-violet-300 font-medium">
                                        {order.userId?.username || "Unknown"}
                                    </span>
                                    {order.userId?.email && (
                                        <span className="text-gray-600 ml-2">({order.userId.email})</span>
                                    )}
                                </p>

                                {/* Items */}
                                <div className="flex flex-wrap gap-2">
                                    {order.items?.map((i, idx) => (
                                        <span
                                            key={idx}
                                            className="px-3 py-1.5 rounded-lg bg-white/5 border border-gray-700/30 text-sm text-gray-300"
                                        >
                                            {i.menuItem?.name || "Item"}{" "}
                                            <span className="text-violet-300 font-semibold">× {i.quantity}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Right: Price + Action */}
                            <div className="flex items-center gap-4 lg:flex-col lg:items-end">
                                <span className="text-2xl font-bold text-white">₹{order.totalPrice}</span>

                                {nextAction && (
                                    <button
                                        onClick={() => advanceStatus(order)}
                                        disabled={updatingId === order._id}
                                        className={`px-5 py-2.5 rounded-xl font-semibold text-white text-sm whitespace-nowrap ${nextAction.bg} active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all duration-200 cursor-pointer`}
                                    >
                                        {updatingId === order._id ? (
                                            <span className="flex items-center gap-2">
                                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                                Updating...
                                            </span>
                                        ) : (
                                            `${nextAction.icon} ${nextAction.label}`
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════
   MENU TAB
   ═══════════════════════════════════════════════════════ */
function MenuTab() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [togglingId, setTogglingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchItems = async () => {
        try {
            const { data } = await getAllMenuItems();
            setItems(data);
        } catch (err) {
            console.error("Failed to fetch items:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchItems(); }, []);

    const handleToggle = async (id) => {
        setTogglingId(id);
        try {
            await toggleAvailability(id);
            await fetchItems();
        } catch (err) {
            console.error("Failed to toggle:", err);
        } finally {
            setTogglingId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this menu item?")) return;
        setDeletingId(id);
        try {
            await deleteMenuItem(id);
            await fetchItems();
        } catch (err) {
            console.error("Failed to delete:", err);
        } finally {
            setDeletingId(null);
        }
    };

    const handleFormSubmit = async (formData) => {
        if (editingItem) {
            await updateMenuItem(editingItem._id, formData);
        } else {
            await createMenuItem(formData);
        }
        setShowForm(false);
        setEditingItem(null);
        await fetchItems();
    };

    const openEdit = (item) => {
        setEditingItem(item);
        setShowForm(true);
    };

    if (loading) {
        return (
            <div className="flex justify-center py-32">
                <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div>
            {/* Add button */}
            <div className="flex justify-end mb-6">
                <button
                    onClick={() => { setEditingItem(null); setShowForm(true); }}
                    className="px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.97] shadow-lg shadow-violet-500/25 transition-all duration-200 cursor-pointer"
                >
                    + Add Menu Item
                </button>
            </div>

            {/* Table */}
            <div className="backdrop-blur-xl bg-[rgba(30,30,50,0.6)] border border-gray-700/50 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-700/50">
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-400 uppercase tracking-wider">Item</th>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-400 uppercase tracking-wider">Price</th>
                                <th className="text-center py-4 px-6 text-sm font-semibold text-gray-400 uppercase tracking-wider">Available</th>
                                <th className="text-right py-4 px-6 text-sm font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item._id} className="border-b border-gray-800/40 hover:bg-white/[0.02] transition-colors">
                                    {/* Item Info */}
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                                                {item.imageURL ? (
                                                    <img src={item.imageURL} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xl">🍽️</div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{item.name}</p>
                                                {item.description && (
                                                    <p className="text-gray-500 text-sm truncate max-w-xs">{item.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Price */}
                                    <td className="py-4 px-6">
                                        <span className="text-violet-300 font-semibold text-lg">₹{item.price}</span>
                                    </td>

                                    {/* Toggle Switch */}
                                    <td className="py-4 px-6">
                                        <div className="flex justify-center">
                                            <button
                                                onClick={() => handleToggle(item._id)}
                                                disabled={togglingId === item._id}
                                                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-all duration-300 cursor-pointer focus:outline-none disabled:opacity-50 ${item.isAvailable
                                                        ? "bg-green-500 shadow-lg shadow-green-500/30"
                                                        : "bg-gray-600"
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${item.isAvailable ? "translate-x-8" : "translate-x-1"
                                                        }`}
                                                />
                                            </button>
                                            <span className={`ml-3 text-sm font-medium self-center ${item.isAvailable ? "text-green-300" : "text-red-400"}`}>
                                                {item.isAvailable ? "In Stock" : "Out of Stock"}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Actions */}
                                    <td className="py-4 px-6">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => openEdit(item)}
                                                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white/5 text-gray-300 border border-gray-700/50 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item._id)}
                                                disabled={deletingId === item._id}
                                                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 hover:text-red-300 disabled:opacity-50 transition-all cursor-pointer"
                                            >
                                                {deletingId === item._id ? "..." : "Delete"}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {items.length === 0 && (
                    <div className="text-center py-16">
                        <span className="text-5xl mb-4 block">📋</span>
                        <p className="text-gray-400">No menu items yet. Add your first item!</p>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showForm && (
                <MenuItemForm
                    item={editingItem}
                    onSubmit={handleFormSubmit}
                    onClose={() => { setShowForm(false); setEditingItem(null); }}
                />
            )}
        </div>
    );
}

/* ─────── Add / Edit Item Form Modal ─────── */
function MenuItemForm({ item, onSubmit, onClose }) {
    const [form, setForm] = useState({
        name: item?.name || "",
        description: item?.description || "",
        price: item?.price || "",
        imageURL: item?.imageURL || "",
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.price) {
            setError("Name and price are required");
            return;
        }
        setSaving(true);
        try {
            await onSubmit({ ...form, price: Number(form.price) });
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save");
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-md backdrop-blur-xl bg-[rgba(25,25,45,0.95)] border border-gray-700/50 rounded-2xl p-8 shadow-2xl animate-scale-in">
                <h3 className="text-xl font-bold text-white mb-6">
                    {item ? "Edit Menu Item" : "Add New Menu Item"}
                </h3>

                {error && (
                    <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Name *</label>
                        <input
                            name="name" value={form.name} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700/50 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
                            placeholder="Samosa"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
                        <input
                            name="description" value={form.description} onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700/50 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
                            placeholder="Crispy fried pastry..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Price (₹) *</label>
                        <input
                            name="price" type="number" min="0" step="1" value={form.price} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700/50 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
                            placeholder="20"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Image URL</label>
                        <input
                            name="imageURL" value={form.imageURL} onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700/50 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
                            placeholder="https://..."
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit" disabled={saving}
                            className="flex-1 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-violet-500/25 transition-all cursor-pointer"
                        >
                            {saving ? "Saving..." : item ? "Update Item" : "Add Item"}
                        </button>
                        <button
                            type="button" onClick={onClose}
                            className="px-6 py-3 rounded-xl font-semibold text-gray-300 bg-white/5 border border-gray-700/50 hover:bg-white/10 transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
