import { useState, useMemo } from "react";
import { CartContext } from "./CartContext";

export function CartProvider({ children }) {
    const [items, setItems] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    const addToCart = (menuItem) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.menuItem._id === menuItem._id);
            if (existing) {
                return prev.map((i) =>
                    i.menuItem._id === menuItem._id
                        ? { ...i, quantity: i.quantity + 1 }
                        : i
                );
            }
            return [...prev, { menuItem, quantity: 1 }];
        });
        setIsOpen(true);
    };

    const removeFromCart = (id) => {
        setItems((prev) => prev.filter((i) => i.menuItem._id !== id));
    };

    const updateQuantity = (id, qty) => {
        if (qty < 1) return removeFromCart(id);
        setItems((prev) =>
            prev.map((i) =>
                i.menuItem._id === id ? { ...i, quantity: qty } : i
            )
        );
    };

    const clearCart = () => setItems([]);

    const cartCount = useMemo(
        () => items.reduce((sum, i) => sum + i.quantity, 0),
        [items]
    );

    const cartTotal = useMemo(
        () => items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0),
        [items]
    );

    return (
        <CartContext.Provider
            value={{
                items,
                isOpen,
                setIsOpen,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                cartCount,
                cartTotal,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}
