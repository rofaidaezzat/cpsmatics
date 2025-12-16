import {
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  BarChart2,
} from "lucide-react";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../../config/axios.config";

interface Product {
  _id: string;
  name: string;
  images?: string[];
  price?: number;
  discountPercentage?: number;
  rating?: number;
  salesCount?: number;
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
          <div className="flex-shrink-0 w-full lg:w-64 text-center lg:text-left">
            <p className="text-xs text-gray-500 mb-3 tracking-widest">
              BEST SALES
            </p>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif mb-4 lg:mb-6 leading-tight">
              MOST POPULAR
              <br />
              PRODUCTS
            </h2>
            <button className="border-2 border-rose-600 px-6 py-2.5 hover:bg-rose-600 hover:text-white transition-all duration-300 text-sm font-medium tracking-wider text-rose-600 w-full lg:w-auto">
              Shop All
            </button>
          </div>

          {/* Products Grid */}
          <div className="flex-1 w-full relative overflow-hidden">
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
                        <button className="w-full bg-gradient-to-r from-rose-600 to-pink-600 text-white py-2 px-3 font-medium text-xs hover:from-rose-700 hover:to-pink-700 transition-colors duration-300 flex items-center justify-center gap-1.5 rounded">
                          <ShoppingCart className="w-4 h-4" />
                          Add To Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default NewCollectionSection;
