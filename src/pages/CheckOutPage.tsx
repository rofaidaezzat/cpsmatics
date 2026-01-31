import { CreditCard, Lock, Truck, CheckCircle2, Package, Loader2, Banknote } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";
import type { RootState } from "../store/store";
import { axiosInstance } from "../config/axios.config";
import { clearCart } from "../store/cartSlice";

interface ShippingAddress {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  postalCode: string;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const [formData, setFormData] = useState<ShippingAddress>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    apartment: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = shippingMethod === "express" ? 12.99 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsSubmitting(true);

    try {
      const fullStreet = formData.apartment 
        ? `${formData.street}, ${formData.apartment}`
        : formData.street;

      const commonOrderData = {
        orderNumber: `ORD-${new Date().getFullYear()}-${Math.floor(Math.random() * 100000)}`,
        orderDate: new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' }),
        estimatedDelivery: shippingMethod === "express" 
          ? new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' })
          : new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' }),
        email: formData.email,
        items: cartItems,
        shippingAddress: {
          name: `${formData.firstName} ${formData.lastName}`,
          street: fullStreet,
          city: `${formData.city}, ${formData.state} ${formData.postalCode}`,
          country: "Egypt",
        },
        paymentMethod: paymentMethod === "card" ? "Credit Card" : "Cash on Delivery",
        subtotal,
        shipping,
        tax,
        total,
      };

      if (paymentMethod === "cash") {
        // Mock response for Cash on Delivery
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate delay
        
        const mockResponse = {
          status: "success",
          code: 201,
          message: "Order created successfully"
        };

        if (mockResponse.code === 201) {
          toast.success("Order placed successfully!");
          dispatch(clearCart());
          navigate("/orderconfirmation", { state: commonOrderData });
          return;
        }
      }

      const orderData = {
        items: cartItems.map((item) => ({
          product: item._id,
          quantity: item.quantity,
        })),
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          street: fullStreet,
          city: formData.city,
          country: "Egypt", 
          postalCode: formData.postalCode,
        },
        paymentMethod: "paymob",
      };

      const response = await axiosInstance.post("/api/v1/orders", orderData);
      
      if (response.data?.data?.paymentUrl) {
        toast.success("Order created! Redirecting to payment...");
        dispatch(clearCart());
        window.location.href = response.data.data.paymentUrl;
      } else {
        toast.success("Order placed successfully!");
        dispatch(clearCart());
        navigate("/orderconfirmation", { state: commonOrderData });
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      const errorMessage = error.response?.data?.message || "Failed to place order. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-gray-50">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-b border-rose-100">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
          <div className="text-center mb-8 animate-fade-in">
            <p className="text-xs md:text-sm text-rose-600 mb-3 font-medium tracking-wide">
              Home / Checkout
            </p>
            <h1 className="text-3xl md:text-5xl font-serif text-gray-900 mb-8">
              Checkout
            </h1>

            {/* Progress Steps */}
            <div className="flex items-center justify-center gap-2 md:gap-4 max-w-2xl mx-auto">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full flex items-center justify-center font-semibold shadow-lg">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="ml-2 md:ml-3 font-medium text-gray-900">
                  Shipping
                </span>
              </div>
              <div className="w-12 md:w-16 h-1 bg-gradient-to-r from-rose-600 to-pink-600 rounded-full"></div>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-full flex items-center justify-center font-semibold shadow-lg">
                  2
                </div>
                <span className="ml-2 md:ml-3 font-medium text-gray-900">
                  Payment
                </span>
              </div>
              <div className="w-12 md:w-16 h-1 bg-gray-300 rounded-full"></div>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center font-semibold text-gray-600">
                  3
                </div>
                <span className="ml-2 md:ml-3 text-gray-500">Review</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Address */}
              <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg border border-rose-100 animate-fade-in-up">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-rose-100 p-2 rounded-lg">
                    <Package className="w-6 h-6 text-rose-600" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-serif text-gray-900">
                    Shipping Address
                  </h2>
                </div>
                <div className="space-y-4 md:space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        First Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                        placeholder="John"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Last Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                        placeholder="Doe"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Email Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                      placeholder="john.doe@example.com"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Phone Number <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Street Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="street"
                      value={formData.street}
                      onChange={handleInputChange}
                      required
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">
                      Apartment, suite, etc.{" "}
                      <span className="text-gray-400 text-sm">(optional)</span>
                    </label>
                    <input
                      type="text"
                      name="apartment"
                      value={formData.apartment}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                      placeholder="Apt 4B"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        City <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                        className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                        placeholder="New York"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        State <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        required
                        className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                        placeholder="NY"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        ZIP Code <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        required
                        className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 hover:border-rose-300"
                        placeholder="10001"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div
                className="bg-white p-6 md:p-8 rounded-xl shadow-lg border border-rose-100 animate-fade-in-up"
                style={{ animationDelay: "200ms" }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-rose-100 p-2 rounded-lg">
                    <CreditCard className="w-6 h-6 text-rose-600" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-serif text-gray-900">
                    Payment Information
                  </h2>
                </div>

                <div className="space-y-3 mb-6">
                  <label
                    className={`flex items-center p-5 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      paymentMethod === "card"
                        ? "border-rose-600 bg-rose-50 shadow-md"
                        : "border-gray-300 hover:border-rose-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      className="w-5 h-5 text-rose-600"
                    />
                    <span className="ml-4 font-semibold text-gray-900">
                      Credit / Debit Card
                    </span>
                  </label>

                 

                  <label
                    className={`flex items-center p-5 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      paymentMethod === "cash"
                        ? "border-rose-600 bg-rose-50 shadow-md"
                        : "border-gray-300 hover:border-rose-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "cash"}
                      onChange={() => setPaymentMethod("cash")}
                      className="w-5 h-5 text-rose-600"
                    />
                    <Banknote className="w-5 h-5 ml-4 text-gray-600" />
                    <span className="ml-4 font-semibold text-gray-900">
                      Cash on Delivery
                    </span>
                  </label>
                </div>

                {paymentMethod === "card" && (
                  <div className="space-y-4 bg-gray-50 p-5 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">
                      Note: Payment integration (e.g. Paymob) handles the secure transaction.
                      Clicking "Place Order" will simulate the process.
                    </p>
                  </div>
                )}

                <div className="mt-6 flex items-center gap-2 text-sm text-gray-600 bg-green-50 p-4 rounded-lg border border-green-200">
                  <Lock className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-green-700">
                    Your payment information is encrypted and secure
                  </span>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div
                className="bg-white p-6 rounded-xl shadow-lg border border-rose-100 sticky top-24 animate-fade-in-up"
                style={{ animationDelay: "150ms" }}
              >
                <h2 className="text-xl md:text-2xl font-serif mb-6 text-gray-900">
                  Order Summary
                </h2>

                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                  {cartItems.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Your cart is empty</p>
                  ) : (
                    cartItems.map((item) => (
                      <div
                        key={item._id}
                        className="flex gap-4 p-3 rounded-lg hover:bg-rose-50 transition-colors duration-200"
                      >
                        <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-600">
                            Qty:{" "}
                            <span className="font-semibold">{item.quantity}</span>
                          </p>
                        </div>
                        <span className="text-sm font-bold text-rose-600 flex-shrink-0">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-gray-200 pt-4 space-y-3 mb-6">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal</span>
                    <span className="font-semibold">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Shipping</span>
                    <span className="font-semibold">${shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Tax</span>
                    <span className="font-semibold">${tax.toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between text-xl md:text-2xl">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="font-bold text-rose-600">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

               

                <p className="text-xs text-gray-600 text-center leading-relaxed">
                  By placing your order, you agree to our{" "}
                  <a href="#" className="text-rose-600 hover:underline">
                    Terms & Conditions
                  </a>{" "}
                  and{" "}
                  <a href="#" className="text-rose-600 hover:underline">
                    Privacy Policy
                  </a>
                </p>
              </div>
            </div>
          </div>
          
          
          {/* Duplicate Place Order Button at bottom of page as requested */}
          <div className="mt-8 flex justify-center">
            <button
              type="submit"
              disabled={isSubmitting || cartItems.length === 0}
              className="w-full max-w-md bg-rose-600 hover:bg-rose-700 text-white py-4 text-lg transition-all duration-300 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Processing Order...
                </>
              ) : (
                "Place Order"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
