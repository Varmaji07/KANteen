import { useState, useEffect } from "react";
import { getMenu } from "../services/api";
import { useCart } from "../hooks/useCart";
import Cart from "../components/Cart";
import OrderModal from "../components/OrderModal";

export default function MenuPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmedOrder, setConfirmedOrder] = useState(null);
    const { addToCart } = useCart();

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        try {
            const { data } = await getMenu();
            setItems(data);
        } catch (err) {
            console.error("Failed to load menu:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-900/30 via-transparent to-indigo-900/30" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3 animate-fade-in-up">
                        Today's{" "}
                        <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                            Menu
                        </span>
                    </h1>
                    <p className="text-gray-400 text-lg animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
                        Browse our delicious offerings and add items to your cart
                    </p>
                </div>
            </div>

            {/* Menu Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
                {loading ? (
                    <div className="flex justify-center items-center py-32">
                        <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center py-32 animate-fade-in-up">
                        <span className="text-6xl mb-4 block">🍳</span>
                        <h2 className="text-2xl font-bold text-gray-300 mb-2">No items available</h2>
                        <p className="text-gray-500">The canteen hasn't added any items yet. Check back later!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 stagger">
                        {items.map((item) => (
                            <MenuCard key={item._id} item={item} onAdd={() => addToCart(item)} />
                        ))}
                    </div>
                )}
            </div>

            {/* Cart Drawer */}
            <Cart onOrderSuccess={(order) => setConfirmedOrder(order)} />

            {/* Order Confirmation Modal */}
            {confirmedOrder && (
                <OrderModal
                    order={confirmedOrder}
                    onClose={() => setConfirmedOrder(null)}
                />
            )}
        </div>
    );
}

/* ─────── Menu Item Card ─────── */
function MenuCard({ item, onAdd }) {
    const [added, setAdded] = useState(false);

    const handleAdd = () => {
        onAdd();
        setAdded(true);
        setTimeout(() => setAdded(false), 800);
    };

    return (
        <div className="group backdrop-blur-xl bg-[rgba(30,30,50,0.6)] border border-gray-700/50 rounded-2xl overflow-hidden hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300 flex flex-col">
            {/* Image */}
            <div className="relative h-48 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
                {item.imageURL ? (
                    <img
                        src={item.imageURL}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <span className="text-6xl opacity-50 group-hover:scale-110 transition-transform duration-500">
                            🍽️
                        </span>
                    </div>
                )}
                {/* Price Badge */}
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-gray-600/40 text-white font-bold text-sm">
                    ₹{item.price}
                </div>
            </div>

            {/* Info */}
            <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-violet-300 transition-colors duration-200">
                    {item.name}
                </h3>
                {item.description && (
                    <p className="text-gray-400 text-sm mb-4 flex-1 line-clamp-2">
                        {item.description}
                    </p>
                )}
                <button
                    onClick={handleAdd}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer ${added
                            ? "bg-green-500/20 text-green-300 border border-green-500/30"
                            : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 active:scale-[0.97] shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30"
                        }`}
                >
                    {added ? "✓ Added!" : "Add to Cart"}
                </button>
            </div>
        </div>
    );
}
