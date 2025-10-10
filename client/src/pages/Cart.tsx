import React from "react";
import { Plus, Minus, ShoppingCart, Loader2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { cartService } from "../services/cartService";
import EmptyState from "../components/EmptyState";

interface CartItemType {
  _id: string;
  product: {
    _id: string;
    name: string;
    price: number;
    imageUrl?: string;
  };
  quantity: number;
}

const Cart = () => {
  const [cartItems, setCartItems] = React.useState<CartItemType[]>([]);
  const [isInitialLoading, setIsInitialLoading] = React.useState(true);
  const [isSyncing, setIsSyncing] = React.useState(false);

  // Load cart from backend
  const loadCart = React.useCallback(async () => {
    try {
      const response = await cartService.getCart();
      if (response.data) {
        const cart = response.data as any;
        const items = cart.items || [];

        // Map items to frontend format - use product._id as the identifier
        const mappedCart = items.map((item: any) => ({
          _id: item.product?._id || "", // Product ID for backend operations
          product: {
            _id: item.product?._id || "",
            name: item.product?.name || "Unknown Product",
            price: item.product?.price || item.price || 0,
            imageUrl: item.product?.imageUrl || "",
          },
          quantity: item.quantity || 0,
        }));

        console.log("Loaded cart items:", mappedCart);
        setCartItems(mappedCart);
      }
    } catch (error) {
      console.error("Error loading cart:", error);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  // Initial load
  React.useEffect(() => {
    loadCart();
  }, [loadCart]);

  const updateQuantity = async (productId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemove(productId);
      return;
    }

    setIsSyncing(true);
    try {
      console.log(
        "Updating cart item:",
        productId,
        "to quantity:",
        newQuantity
      );

      // Update local state immediately (optimistic update)
      setCartItems(
        cartItems.map((item) =>
          item._id === productId ? { ...item, quantity: newQuantity } : item
        )
      );

      // Sync with backend
      await cartService.updateCartItem(productId, newQuantity);
      toast.success("Cart updated!");

      // Reload cart silently (without showing loading)
      await loadCart();
    } catch (error) {
      console.error("Error updating cart:", error);
      toast.error("Failed to update cart");
      // Reload from backend on error
      await loadCart();
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRemove = async (productId: string) => {
    if (!confirm("Remove this item from cart?")) return;

    setIsSyncing(true);
    try {
      console.log("Removing cart item:", productId);

      // Update local state immediately (optimistic update)
      setCartItems(cartItems.filter((item) => item._id !== productId));

      // Sync with backend
      await cartService.removeFromCart(productId);
      toast.success("Item removed from cart");

      // Reload cart silently (without showing loading)
      await loadCart();
    } catch (error) {
      console.error("Error removing item:", error);
      toast.error("Failed to remove item");
      // Reload from backend on error
      await loadCart();
    } finally {
      setIsSyncing(false);
    }
  };

  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shipping = cartItems.length > 0 ? 10 : 0;
  const grandTotal = total + shipping;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-600 mt-2">
            Review your cart items ({cartItems.length} items)
          </p>
        </div>
        {isSyncing && (
          <div className="flex items-center gap-2 text-primary-600">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Syncing...</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {isInitialLoading ? (
            <div className="card text-center py-12">
              <Loader2
                size={48}
                className="animate-spin text-primary-600 mx-auto mb-4"
              />
              <p className="text-gray-500">Loading cart...</p>
            </div>
          ) : cartItems.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Your cart is empty"
              description="Add some products to get started!"
            />
          ) : (
            cartItems.map((item) => (
              <div key={item._id} className="card flex items-center gap-4">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden relative">
                  {item.product.imageUrl ? (
                    <img
                      src={
                        item.product.imageUrl.startsWith("http")
                          ? item.product.imageUrl
                          : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${item.product.imageUrl}`
                      }
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback to icon if image fails to load
                        const target = e.currentTarget;
                        target.style.display = "none";
                        const fallback = target.nextElementSibling;
                        if (fallback) {
                          (fallback as HTMLElement).classList.remove("hidden");
                        }
                      }}
                    />
                  ) : null}
                  <div
                    className={`absolute inset-0 flex items-center justify-center ${item.product.imageUrl ? "hidden" : ""}`}
                  >
                    <ShoppingCart size={32} className="text-gray-400" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{item.product.name}</h3>
                  <p className="text-primary-600 font-semibold">
                    ${item.product.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="p-2 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                    disabled={isSyncing}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="p-2 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                    disabled={isSyncing}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button
                  onClick={() => handleRemove(item._id)}
                  className="text-red-600 hover:text-red-700 p-2"
                  disabled={isSyncing}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Order Summary */}
        <div className="card h-fit">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>
          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({cartItems.length} items)</span>
              <span className="font-semibold">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="font-semibold">
                {cartItems.length > 0 ? `$${shipping.toFixed(2)}` : "$0.00"}
              </span>
            </div>
            <div className="border-t pt-3 mt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">
                  ${cartItems.length > 0 ? grandTotal.toFixed(2) : "0.00"}
                </span>
              </div>
            </div>
          </div>
          <button
            disabled={cartItems.length === 0 || isSyncing}
            className="btn-primary w-full"
          >
            {isSyncing ? "Processing..." : "Proceed to Checkout"}
          </button>
          <p className="text-xs text-gray-500 mt-3 text-center">
            💾 Cart automatically synced with server
          </p>
        </div>
      </div>
    </div>
  );
};

export default Cart;
