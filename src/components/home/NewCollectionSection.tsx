import {
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  BarChart2,
} from "lucide-react";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { axiosInstance } from "../../config/axios.config";
import { addToCart, updateQuantity } from "../../store/cartSlice";
import type { CartItem } from "../../store/cartSlice";
import type { RootState } from "../../store/store";
import { motion } from "framer-motion";

interface Product {
  _id: string;
  name: string;
  images?: string[];
  price: number;
  priceAfterDiscount?: number | null;
  discountPercentage?: number;
  stock?: number;
  inStock?: boolean;
  salesCount?: number;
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

export function NewCollectionSection() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const { data: productsData, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["products-new-collection"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/products", {
        params: {
          sort: "-salesCount",
        },
      });
      return response.data;
    },
  });

  const products = productsData?.data?.products || [];

  const handleAddToCart = (product: Product) => {
    // Check if product is in stock
    if (product.inStock === false || (product.stock !== undefined && product.stock === 0)) {
      toast.error("Product is out of stock");
      return;
    }

    // Calculate display price
    const hasDiscount = product.discountPercentage && product.discountPercentage > 0 && product.priceAfterDiscount !== null;
    const displayPrice = hasDiscount ? product.priceAfterDiscount! : product.price;

    // Check if product already exists in cart
    const existingItem = cartItems.find((item) => item._id === product._id);
    
    if (existingItem) {
      // Check stock limit
      if (product.stock !== undefined && existingItem.quantity >= product.stock) {
        toast.error(`Cannot add more. Only ${product.stock} items available in stock (${existingItem.quantity} already in cart)`);
        return;
      }
      // Update quantity
      const newQuantity = existingItem.quantity + 1;
      if (product.stock !== undefined && newQuantity > product.stock) {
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

  return (
    <section className="py-16 bg-white mx-4 md:mx-8 lg:mx-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6 lg:gap-8">
          {/* Title Section - Top on Mobile, Left on Desktop */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex-shrink-0 w-full lg:w-64 text-center lg:text-left"
          >
            <p className="text-xs text-gray-500 mb-3 tracking-widest">
              BEST SALES
            </p>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif mb-4 lg:mb-6 leading-tight">
              MOST POPULAR
              <br />
              PRODUCTS
            </h2>
            <button 
              onClick={() => navigate("/shop")}
              className="border-2 border-rose-600 px-6 py-2.5 hover:bg-rose-600 hover:text-white transition-all duration-300 text-sm font-medium tracking-wider text-rose-600 w-full lg:w-auto"
            >
              Shop All
            </button>
          </motion.div>

          {/* Products Grid */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex-1 w-full relative overflow-hidden"
          >
            {/* Navigation Arrows */}
            <button
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 transition-colors rounded-full shadow-lg"
              aria-label="Previous products"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 transition-colors rounded-full shadow-lg"
              aria-label="Next products"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {isLoading ? (
              <div className="flex gap-3 md:gap-4 overflow-x-auto pb-4 scrollbar-hide px-8 md:px-12 scroll-smooth">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="flex-shrink-0 w-48 sm:w-56 md:w-64 group relative"
                  >
                    <div className="relative overflow-hidden bg-white border border-gray-200">
                      <div className="aspect-square bg-gray-200 animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                ref={scrollContainerRef}
                className="flex gap-3 md:gap-4 overflow-x-auto pb-4 scrollbar-hide px-8 md:px-12 scroll-smooth"
              >
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="flex-shrink-0 w-48 sm:w-56 md:w-64 group relative"
                  >
                    {/* Product Card */}
                    <div className="relative overflow-hidden bg-white border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                      {/* Product Image */}
                      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-rose-50 to-pink-50">
                        <img
                          src={product.images?.[0] || ""}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Product Info and Button */}
                      <div className="p-3">
                        {/* Title with Price */}
                        <h3 className="text-xs font-medium text-gray-900 mb-2 line-clamp-2 hover:text-rose-600 cursor-pointer transition-colors">
                          {product.name}
                          {product.price && product.price > 0 && (
                            <span className="block text-sm font-bold text-rose-600 mt-1">
                              {product.price} EGP
                            </span>
                          )}
                        </h3>

                        {/* Sales Count */}
                        {product.salesCount !== undefined && (
                          <div className="flex items-center gap-1 mb-3 text-xs text-gray-600">
                            <BarChart2 className="w-3 h-3 text-rose-500" />
                            <span className="font-medium">
                              {product.salesCount} sales
                            </span>
                          </div>
                        )}

                        {/* Add to Cart Button */}
                        <button 
                          onClick={() => handleAddToCart(product)}
                          disabled={product.inStock === false || (product.stock !== undefined && product.stock === 0)}
                          className="w-full bg-gradient-to-r from-rose-600 to-pink-600 text-white py-2 px-3 font-medium text-xs hover:from-rose-700 hover:to-pink-700 transition-colors duration-300 flex items-center justify-center gap-1.5 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          Add To Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default NewCollectionSection;
