import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";

export default function Navbar() {
    const { user, logout } = useAuth();
    const { cartCount, setIsOpen } = useCart();
    const navigate = useNavigate();
    const location = useLocation();

    const isOwner = user?.role === "canteen_owner";

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const linkClass = (path) =>
        `px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${location.pathname === path
            ? "text-white bg-white/10"
            : "text-gray-300 hover:text-white hover:bg-white/5"
        }`;

    return (
        <nav className="sticky top-0 z-50 backdrop-blur-xl bg-[rgba(15,15,26,0.85)] border-b border-gray-800/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Brand */}
                    <Link to={isOwner ? "/owner" : "/menu"} className="flex items-center gap-2 group">
                        <span className="text-2xl">🍽️</span>
                        <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent group-hover:from-violet-300 group-hover:to-indigo-300 transition-all duration-300">
                            KANteen
                        </span>
                    </Link>

                    {/* Nav Links */}
                    {user && (
                        <div className="flex items-center gap-2 sm:gap-4">
                            {isOwner ? (
                                /* Owner nav */
                                <Link to="/owner" className={linkClass("/owner")}>
                                    Dashboard
                                </Link>
                            ) : (
                                /* Student nav */
                                <>
                                    <Link to="/menu" className={linkClass("/menu")}>
                                        Menu
                                    </Link>
                                    <Link to="/my-orders" className={linkClass("/my-orders")}>
                                        My Orders
                                    </Link>

                                    {/* Cart Button */}
                                    <button
                                        onClick={() => setIsOpen(true)}
                                        className="relative px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                                        </svg>
                                        {cartCount > 0 && (
                                            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-violet-500 to-indigo-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-scale-in">
                                                {cartCount}
                                            </span>
                                        )}
                                    </button>
                                </>
                            )}

                            {/* User + Logout */}
                            <div className="flex items-center gap-3 ml-2 pl-4 border-l border-gray-700/50">
                                <span className="text-sm text-gray-400 hidden sm:block">
                                    {isOwner && (
                                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mr-2">
                                            OWNER
                                        </span>
                                    )}
                                    <span className="text-violet-300 font-medium">{user.username}</span>
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="px-3 py-1.5 text-sm rounded-lg bg-white/5 text-gray-300 hover:bg-red-500/20 hover:text-red-300 border border-gray-700/50 hover:border-red-500/30 transition-all duration-200 cursor-pointer"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
