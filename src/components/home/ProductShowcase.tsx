import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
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

const ProductShowcase = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const { data: productsData, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["products-showcase"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/products", {
        params: {
          sort: "-createdAt",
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
    <section className="py-16 bg-white relative">
      <div className="container mx-auto px-4">
        {/* Section Title */}
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-serif text-center mb-12 tracking-wide"
        >
          Recent Products
        </motion.h2>

        {/* Products Container */}
        <div className="relative">
          {/* Left Arrow */}
          <button
            onClick={handlePrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center hover:bg-rose-50 transition-all"
            aria-label="Previous products"
          >
            <ChevronLeft className="w-6 h-6 text-rose-600" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center hover:bg-rose-50 transition-all"
            aria-label="Next products"
          >
            <ChevronRight className="w-6 h-6 text-rose-600" />
          </button>

          {/* Products Grid */}
          {isLoading ? (
            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide scroll-smooth">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 w-64 group relative bg-white border border-gray-200 rounded-sm overflow-hidden"
                >
                  <div className="aspect-square bg-gray-200 animate-pulse"></div>
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 animate-pulse rounded"></div>
                    <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4"></div>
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
              className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide scroll-smooth"
            >
              {products.map((product) => (
                <motion.div
                  key={product._id}
                  whileHover={{ y: -5 }}
                  className="flex-shrink-0 w-64 group relative bg-white border border-gray-200 rounded-sm overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* Product Image */}
                  <div className="relative aspect-square bg-gradient-to-br from-rose-50 to-pink-50 overflow-hidden">
                    <img
                      src={product.images?.[0] || ""}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    {/* Title with Price */}
                    <h3 className="text-sm font-medium text-gray-800 mb-3 line-clamp-2 group-hover:text-rose-600 transition-colors">
                      {product.name}
                      {product.price && product.price > 0 && (
                        <span className="block text-lg font-bold text-rose-600 mt-1">
                          {product.price} EGP
                        </span>
                      )}
                    </h3>

                    {/* Add to Cart Button */}
                    <button 
                      onClick={() => handleAddToCart(product)}
                      disabled={product.inStock === false || (product.stock !== undefined && product.stock === 0)}
                      className="w-full bg-gradient-to-r from-rose-600 to-pink-600 text-white py-3 font-medium hover:from-rose-700 hover:to-pink-700 transition-colors rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Add To Cart
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
