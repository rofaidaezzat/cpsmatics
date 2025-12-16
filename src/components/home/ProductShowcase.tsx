import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
      const response = await axiosInstance.get("/api/v1/products", {
        params: {
          sort: "-createdAt",
        },
      });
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
                          {product.price} EGP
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
