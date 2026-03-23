import { useState } from "react";
import { useCart } from "../hooks/useCart";
import { placeOrder } from "../services/api";

export default function Cart({ onOrderSuccess }) {
    const { items, isOpen, setIsOpen, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState("");

    const handlePlaceOrder = async () => {
        if (items.length === 0) return;
        setPlacing(true);
        setError("");
        try {
            const payload = {
                items: items.map((i) => ({
                    menuItem: i.menuItem._id,
                    quantity: i.quantity,
                })),
            };
            const { data } = await placeOrder(payload);
            clearCart();
            setIsOpen(false);
            onOrderSuccess(data);
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to place order";
            // Provide user-friendly error messages
            if (msg.toLowerCase().includes("not available") || msg.toLowerCase().includes("out of stock")) {
                setError("⚠️ One or more items are no longer available. Please remove them and try again.");
            } else if (err.response?.status === 401) {
                setError("🔒 Your session has expired. Please log in again.");
            } else if (err.response?.status === 500) {
                setError("⚠️ Server error. Please try again in a moment.");
            } else {
                setError(msg);
            }
        } finally {
            setPlacing(false);
        }
    };

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Drawer */}
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-[rgba(20,20,35,0.97)] backdrop-blur-xl border-l border-gray-700/50 z-50 flex flex-col transform transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                        </svg>
                        Your Cart
                    </h2>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {items.length === 0 ? (
                        <div className="text-center py-16">
                            <span className="text-5xl mb-4 block">🛒</span>
                            <p className="text-gray-400">Your cart is empty</p>
                            <p className="text-gray-500 text-sm mt-1">Add some delicious items from the menu!</p>
                        </div>
                    ) : (
                        items.map((i) => (
                            <div
                                key={i.menuItem._id}
                                className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-gray-700/30 animate-fade-in-up"
                            >
                                {/* Item Info */}
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-medium truncate">{i.menuItem.name}</h4>
                                    <p className="text-violet-300 text-sm font-semibold">₹{i.menuItem.price}</p>
                                </div>

                                {/* Quantity Controls */}
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => updateQuantity(i.menuItem._id, i.quantity - 1)}
                                        className="w-8 h-8 rounded-lg bg-white/5 border border-gray-700/50 text-gray-300 hover:bg-white/10 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                                    >
                                        −
                                    </button>
                                    <span className="w-8 text-center text-white font-semibold">{i.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(i.menuItem._id, i.quantity + 1)}
                                        className="w-8 h-8 rounded-lg bg-white/5 border border-gray-700/50 text-gray-300 hover:bg-white/10 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                                    >
                                        +
                                    </button>
                                </div>

                                {/* Subtotal */}
                                <span className="text-white font-semibold text-sm w-16 text-right">
                                    ₹{i.menuItem.price * i.quantity}
                                </span>

                                {/* Remove */}
                                <button
                                    onClick={() => removeFromCart(i.menuItem._id)}
                                    className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all cursor-pointer"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="p-6 border-t border-gray-700/50 space-y-4">
                        {error && (
                            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm animate-scale-in">
                                {error}
                            </div>
                        )}

                        {/* Total */}
                        <div className="flex items-center justify-between text-lg">
                            <span className="text-gray-300 font-medium">Total</span>
                            <span className="text-white font-bold text-2xl">₹{cartTotal}</span>
                        </div>

                        {/* Place Order */}
                        <button
                            onClick={handlePlaceOrder}
                            disabled={placing}
                            className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 transition-all duration-200 cursor-pointer"
                        >
                            {placing ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Placing Order...
                                </span>
                            ) : (
                                `Place Order  •  ₹${cartTotal}`
                            )}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
