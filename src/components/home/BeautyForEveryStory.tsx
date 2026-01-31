import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { axiosInstance } from "../../config/axios.config";
import { useNavigate } from "react-router-dom";
import { addToCart, updateQuantity } from "../../store/cartSlice";
import type { CartItem } from "../../store/cartSlice";
import type { RootState } from "../../store/store";
import { motion } from "framer-motion";

interface Product {
  _id: string;
  name: string;
  price: number;
  priceAfterDiscount: number | null;
  discountPercentage: number;
  images: string[];
  salesCount: number;
  stock: number;
  inStock?: boolean;
  category?: {
    _id: string;
    name: string;
  };
  slug?: string;
}

interface ProductsResponse {
  status: string;
  code: number;
  results: number;
  data: {
    products: Product[];
  };
}

export function BeautyForEveryStory() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const { data: productsData, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["products-offers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/products", {
        params: {
          offer: "true",
        },
      });
      return response.data;
    },
  });

  const products = productsData?.data?.products || [];

  const handleAddToCart = (product: Product) => {
    // Check if product is in stock
    if (product.inStock === false || product.stock === 0) {
      toast.error("Product is out of stock");
      return;
    }

    // Calculate display price
    const hasDiscount = product.discountPercentage > 0 && product.priceAfterDiscount !== null;
    const displayPrice = hasDiscount ? product.priceAfterDiscount! : product.price;

    // Check if product already exists in cart
    const existingItem = cartItems.find((item) => item._id === product._id);
    
    if (existingItem) {
      // Check stock limit
      if (existingItem.quantity >= product.stock) {
        toast.error(`Cannot add more. Only ${product.stock} items available in stock (${existingItem.quantity} already in cart)`);
        return;
      }
      // Update quantity
      const newQuantity = existingItem.quantity + 1;
      if (newQuantity > product.stock) {
        toast.error(`Cannot add more. Only ${product.stock} items available in stock`);
        return;
      }
      dispatch(updateQuantity({ id: product._id, quantity: newQuantity }));
      toast.success(`${product.name} quantity updated to ${newQuantity} in cart!`);
    } else {
      // Add new item to cart
      const cartItem: CartItem = {
        _id: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: displayPrice,
        quantity: 1,
        category: product.category,
        slug: product.slug,
        discountPercentage: product.discountPercentage,
      };
      dispatch(addToCart(cartItem));
      toast.success(`${product.name} added to cart!`);
    }
  };

  const handlePrev = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -400,
        behavior: "smooth",
      });
    }
  };

  const handleNext = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 400,
        behavior: "smooth",
      });
    }
  };

  const handleViewProduct = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-serif mb-8"
          >
            Top Offers
          </motion.h2>
        </div>

        {/* Products Grid with Navigation */}
        <div className="relative overflow-hidden">
          {/* Navigation Arrows - Desktop */}
          <button
            onClick={handlePrev}
            className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-rose-600 text-white items-center justify-center hover:bg-rose-700 transition-colors rounded-full shadow-lg"
            aria-label="Previous products"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-rose-600 text-white items-center justify-center hover:bg-rose-700 transition-colors rounded-full shadow-lg"
            aria-label="Next products"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Products Grid */}
          {isLoading ? (
            <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-hide px-4 md:px-12 scroll-smooth">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex-shrink-0 w-40 sm:w-48 group relative">
                  <div className="relative overflow-hidden bg-gray-50">
                    <div className="aspect-square bg-gray-200 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              ref={scrollContainerRef}
              className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-hide px-4 md:px-12 scroll-smooth"
            >
              {products.map((product) => {
                const hasDiscount =
                  product.discountPercentage > 0 &&
                  product.priceAfterDiscount !== null;
                const displayPrice = hasDiscount
                  ? product.priceAfterDiscount!
                  : product.price;
                const originalPrice = hasDiscount ? product.price : undefined;

                return (
                  <div
                    key={product._id}
                    className="flex-shrink-0 w-40 sm:w-48 group relative"
                  >
                    {/* Product Card */}
                    <motion.div 
                      whileHover={{ y: -5 }}
                      className="relative overflow-hidden bg-gray-50 hover:shadow-xl transition-shadow duration-300"
                    >
                      {/* Discount Badge */}
                      {hasDiscount && (
                        <div className="absolute top-3 left-3 bg-rose-600 text-white px-2.5 py-1 text-xs font-bold z-10">
                          -{Math.round(product.discountPercentage)}%
                        </div>
                      )}

                      {/* View Icon */}
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                        <button
                          onClick={() => handleViewProduct(product._id)}
                          className="w-9 h-9 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-lg"
                          aria-label="View product"
                        >
                          <Eye className="w-4 h-4 text-gray-700" />
                        </button>
                      </div>

                      {/* Product Image */}
                      <div className="relative aspect-square overflow-hidden bg-white">
                        <img
                          src={product.images?.[0] || ""}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Add to Cart Button - Appears on Hover at Bottom */}
                      <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out z-20">
                        <button 
                          onClick={() => handleAddToCart(product)}
                          disabled={product.inStock === false || product.stock === 0}
                          className="w-full bg-white text-rose-600 py-3 px-4 font-medium text-sm border-t border-gray-200 hover:bg-rose-600 hover:text-white transition-colors duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Add To Cart
                        </button>
                      </div>
                    </motion.div>

                    {/* Product Info */}
                    <div className="mt-4 px-1">
                      <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2 hover:text-rose-600 cursor-pointer transition-colors min-h-[40px]">
                        {product.name}
                      </h3>

                      {/* Price */}
                      <div className="flex items-center gap-2">
                        {originalPrice && (
                          <span className="text-gray-400 line-through text-sm">
                            {originalPrice.toFixed(2)} EGP
                          </span>
                        )}
                        <span className="text-base font-bold text-gray-900">
                          {displayPrice.toFixed(2)} EGP
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* Mobile Navigation Buttons - Below Products */}
          <div className="md:hidden flex justify-center gap-4 mt-6">
            <button
              onClick={handlePrev}
              className="px-6 py-2.5 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 shadow-lg font-medium"
              aria-label="Previous products"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-sm">Previous</span>
            </button>
            <button
              onClick={handleNext}
              className="px-6 py-2.5 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 shadow-lg font-medium"
              aria-label="Next products"
            >
              <span className="text-sm">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BeautyForEveryStory;
