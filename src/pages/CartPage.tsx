import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { updateQuantity, removeFromCart } from "../store/cartSlice";
import type { RootState } from "../store/store";

export function CartPage() {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    dispatch(updateQuantity({ id, quantity: newQuantity }));
  };

  const handleRemoveItem = (id: string) => {
    dispatch(removeFromCart(id));
  };

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-gray-50">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-b border-rose-100">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
          <div className="text-center animate-fade-in">
            <p className="text-xs md:text-sm text-rose-600 mb-2 font-medium tracking-wide">
              Home / Shopping Cart
            </p>
            <h1 className="text-3xl md:text-5xl font-serif text-gray-900">
              Shopping Cart
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
        {cartItems.length === 0 ? (
          <div className="bg-white p-12 md:p-16 text-center rounded-xl shadow-lg border border-rose-100 animate-fade-in-up">
            <div className="bg-rose-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-rose-600" />
            </div>
            <h2 className="text-2xl md:text-3xl mb-4 font-serif text-gray-900">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Looks like you haven't added anything to your cart yet. Start
              shopping to fill it up!
            </p>
            <Link
              to="/shop"
              className="inline-block bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white px-8 py-3 rounded-lg transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-lg border border-rose-100 overflow-hidden">
                {cartItems.map((item, index) => (
                  <div
                    key={item._id}
                    className="flex gap-4 md:gap-6 p-4 md:p-6 border-b border-gray-100 last:border-b-0 hover:bg-rose-50/50 transition-colors duration-200 animate-fade-in-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="w-20 h-20 md:w-24 md:h-24 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2 gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 mb-1 hover:text-rose-600 transition-colors cursor-pointer">
                            {item.name}
                          </h3>
                          <p className="text-lg font-bold text-rose-600 mt-2 md:hidden">
                            {(item.price * item.quantity).toFixed(2)} EGP
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item._id)}
                          className="text-gray-400 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-full transition-all duration-200 flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item._id, item.quantity - 1)
                            }
                            className="p-2 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-4 py-2 font-medium min-w-[3rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item._id, item.quantity + 1)
                            }
                            className="p-2 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="text-lg md:text-xl font-bold text-rose-600 hidden md:block">
                          {(item.price * item.quantity).toFixed(2)} EGP
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div
                className="bg-white p-6 rounded-xl shadow-lg border border-rose-100 sticky top-24 animate-fade-in-up"
                style={{ animationDelay: "200ms" }}
              >
                <h3 className="text-xl md:text-2xl font-serif mb-6 text-gray-900">
                  Order Summary
                </h3>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-700">
                    <span>
                      Total ({cartItems.length}{" "}
                      {cartItems.length === 1 ? "item" : "items"})
                    </span>
                    <span className="font-semibold">
                      {total.toFixed(2)} EGP
                    </span>
                  </div>
                </div>


                <Link
                  to="/checkout"
                  className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white py-4 mb-4 transition-all duration-300 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center"
                >
                  Proceed to Checkout
                </Link>

                <Link
                  to="/shop"
                  className="w-full border-2 border-gray-300 hover:border-rose-600 hover:text-rose-600 py-4 transition-all duration-300 font-medium rounded-lg text-center block"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
