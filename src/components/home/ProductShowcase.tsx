import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Heart, Eye, BarChart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../../config/axios.config";

interface Product {
  _id: string;
  name: string;
  images?: string[];
  price?: number;
  discountPercentage?: number;
  rating?: number;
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

  const { data: productsData, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["products-showcase"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/products");
      return response.data;
    },
  });

  const products = productsData?.data?.products || [];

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

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, index) => (
          <svg
            key={index}
            className={`w-4 h-4 ${
              index < rating
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300"
            }`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  const CountdownTimer = ({ endTime }: { endTime: Date }) => {
    const [timeLeft, setTimeLeft] = useState({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });

    useEffect(() => {
      const timer = setInterval(() => {
        const now = new Date().getTime();
        const distance = endTime.getTime() - now;

        if (distance > 0) {
          setTimeLeft({
            days: Math.floor(distance / (1000 * 60 * 60 * 24)),
            hours: Math.floor(
              (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
            ),
            minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
            seconds: Math.floor((distance % (1000 * 60)) / 1000),
          });
        }
      }, 1000);

      return () => clearInterval(timer);
    }, [endTime]);

    return (
      <div className="flex gap-2 text-xs text-red-500 font-medium">
        <span>{timeLeft.days}d</span>
        <span>:</span>
        <span>{String(timeLeft.hours).padStart(2, "0")}h</span>
        <span>:</span>
        <span>{String(timeLeft.minutes).padStart(2, "0")}m</span>
        <span>:</span>
        <span>{String(timeLeft.seconds).padStart(2, "0")}s</span>
      </div>
    );
  };

  return (
    <section className="py-16 bg-white relative">
      <div className="container mx-auto px-4">
        {/* Section Title */}
        <h2 className="text-4xl font-serif text-center mb-12 tracking-wide">
          FOR ALL WALKS OF LIFE
        </h2>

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
            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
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
            <div
              ref={scrollContainerRef}
              className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide scroll-smooth"
            >
              {products.map((product) => (
                <div
                  key={product._id}
                  className="flex-shrink-0 w-64 group relative bg-white border border-gray-200 rounded-sm overflow-hidden hover:shadow-lg transition-shadow duration-300"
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
                        ${product.price}
                      </span>
                    )}
                  </h3>

                  {/* Add to Cart Button */}
                  <button className="w-full bg-gradient-to-r from-rose-600 to-pink-600 text-white py-3 font-medium hover:from-rose-700 hover:to-pink-700 transition-colors rounded">
                    Add To Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
