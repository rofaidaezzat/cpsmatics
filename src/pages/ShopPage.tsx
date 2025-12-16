import { Grid, List, ChevronDown, Filter, X } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../config/axios.config";
import { ProductCard } from "../components/Shop/ProductCard";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

interface Product {
  _id: string;
  category: {
    _id: string;
    name: string;
  };
  name: string;
  slug: string;
  shortDescription: string;
  price: number;
  priceAfterDiscount: number | null;
  stock: number;
  images: string[];
  tags: string[];
  salesCount: number;
  inStock: boolean;
  discountPercentage: number;
  id: string;
}

interface CategoriesResponse {
  numberOfPages: number;
  data: {
    categories: Category[];
  };
}

interface ProductsResponse {
  status: string;
  code: number;
  results: number;
  pagination: {
    currentPage: number;
    limit: number;
    numberOfPages: number;
  };
  data: {
    products: Product[];
  };
}

export function ShopPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("default");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } =
    useQuery<CategoriesResponse>({
      queryKey: ["categories"],
      queryFn: async () => {
        const response = await axiosInstance.get("/api/v1/categories");
        return response.data;
      },
    });

  // Fetch products with filtering
  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    error: productsErrorDetails,
  } = useQuery<ProductsResponse>({
    queryKey: ["products", selectedCategory, sortBy],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      if (sortBy !== "default") {
        params.sort = sortBy;
      }
      const response = await axiosInstance.get("/api/v1/products", { params });
      console.log("Products API Response:", response.data);
      return response.data;
    },
  });

  const categories = categoriesData?.data?.categories || [];
  const products = productsData?.data?.products || [];
  
  // Debug logging
  console.log("Products Data:", productsData);
  console.log("Products Array:", products);
  console.log("Products Loading:", productsLoading);
  console.log("Products Error:", productsError);
  console.log("Products Error Details:", productsErrorDetails);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-b border-rose-100">
        <div className="container mx-auto px-4 py-6 md:py-10">
          <div className="text-center animate-fade-in">
            <p className="text-xs md:text-sm text-rose-600 mb-2 font-medium tracking-wide">
              Home / Shop
            </p>
            <h1 className="text-3xl md:text-5xl font-serif text-gray-900">
              Shop
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
        <div className="flex gap-4 md:gap-8">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden fixed bottom-4 right-4 z-40 bg-black text-white p-3 rounded-full shadow-lg hover:bg-gray-800 transition-colors"
            aria-label="Open filters"
          >
            <Filter className="w-5 h-5" />
          </button>

          {/* Sidebar Overlay (Mobile) */}
          {isSidebarOpen && (
            <div
              className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <div
            className={`${
              isSidebarOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
            } fixed lg:static top-0 left-0 h-full lg:h-auto w-64 bg-white z-50 lg:z-auto transition-transform duration-300 ease-in-out lg:flex-shrink-0 overflow-y-auto`}
          >
            <div className="p-4 lg:p-0">
              {/* Mobile Close Button */}
              <div className="flex items-center justify-between mb-4 lg:hidden">
                <h2 className="text-lg font-semibold">Filters</h2>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Shop By Categories */}
              <div className="mb-6 md:mb-8">
                <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-rose-600">
                  <h3 className="text-base md:text-lg font-semibold text-gray-900">
                    Shop By Categories
                  </h3>
                  <button className="hidden lg:block hover:text-rose-600 transition-colors">
                    <span className="text-xl">−</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {/* All Products Option */}
                  <div
                    onClick={() => setSelectedCategory(null)}
                    className={`flex items-center justify-between text-sm py-2 px-2 rounded-md cursor-pointer transition-all duration-200 group ${
                      selectedCategory === null
                        ? "bg-rose-100 text-rose-600 font-semibold"
                        : "hover:bg-rose-50 hover:text-rose-600"
                    }`}
                  >
                    <span className="group-hover:translate-x-1 transition-transform duration-200">
                      All Products
                    </span>
                    <span className="text-gray-400 group-hover:text-rose-500">
                      ({productsData?.results || 0})
                    </span>
                  </div>
                  {categoriesLoading ? (
                    <div className="text-sm text-gray-500 py-2 px-2">
                      Loading categories...
                    </div>
                  ) : (
                    categories.map((category, index) => (
                      <div
                        key={category._id}
                        onClick={() => setSelectedCategory(category._id)}
                        className={`flex items-center justify-between text-sm py-2 px-2 rounded-md cursor-pointer transition-all duration-200 group ${
                          selectedCategory === category._id
                            ? "bg-rose-100 text-rose-600 font-semibold"
                            : "hover:bg-rose-50 hover:text-rose-600"
                        }`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <span className="group-hover:translate-x-1 transition-transform duration-200">
                          {category.name}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 w-full lg:w-auto">
            {/* Categories Section for Mobile/Tablet */}
            <div className="lg:hidden mb-6">
              <div className="bg-white rounded-lg shadow-sm border border-rose-100 p-4">
                <h3 className="text-base font-semibold text-gray-900 mb-4 pb-3 border-b-2 border-rose-600">
                  Shop By Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {/* All Products Option */}
                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      setIsSidebarOpen(false);
                    }}
                    className={`px-4 py-2 text-sm rounded-md transition-all duration-200 ${
                      selectedCategory === null
                        ? "bg-rose-600 text-white font-semibold"
                        : "bg-gray-100 text-gray-700 hover:bg-rose-50 hover:text-rose-600"
                    }`}
                  >
                    All Products
                  </button>
                  {categoriesLoading ? (
                    <div className="text-sm text-gray-500 py-2 px-4">
                      Loading...
                    </div>
                  ) : (
                    categories.map((category) => (
                      <button
                        key={category._id}
                        onClick={() => {
                          setSelectedCategory(category._id);
                          setIsSidebarOpen(false);
                        }}
                        className={`px-4 py-2 text-sm rounded-md transition-all duration-200 ${
                          selectedCategory === category._id
                            ? "bg-rose-600 text-white font-semibold"
                            : "bg-gray-100 text-gray-700 hover:bg-rose-50 hover:text-rose-600"
                        }`}
                      >
                        {category.name}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 md:mb-8 pb-4 border-b border-rose-100">
              <p className="text-xs sm:text-sm text-gray-600 font-medium">
                {productsLoading ? (
                  "Loading products..."
                ) : (
                  <>
                    Showing{" "}
                    <span className="text-rose-600 font-semibold">
                      {products.length > 0 ? 1 : 0}–{products.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-rose-600 font-semibold">
                      {productsData?.results || 0}
                    </span>{" "}
                    results
                  </>
                )}
              </p>
              <div className="flex items-center gap-2 sm:gap-4">
                {/* View Toggle */}
                <div className="flex items-center gap-1 border border-rose-200 rounded-md overflow-hidden shadow-sm">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 transition-all duration-200 ${
                      viewMode === "grid"
                        ? "bg-rose-600 text-white shadow-md"
                        : "bg-white text-gray-600 hover:bg-rose-50"
                    }`}
                    aria-label="Grid view"
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 transition-all duration-200 ${
                      viewMode === "list"
                        ? "bg-rose-600 text-white shadow-md"
                        : "bg-white text-gray-600 hover:bg-rose-50"
                    }`}
                    aria-label="List view"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="relative flex-1 sm:flex-initial">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full sm:w-auto appearance-none border border-rose-200 rounded-md px-3 sm:px-4 py-2 pr-8 sm:pr-10 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200 cursor-pointer bg-white shadow-sm hover:border-rose-300 transition-colors"
                  >
                    <option value="default">Default sorting</option>
                    <option value="popularity">Sort by popularity</option>
                    <option value="rating">Sort by average rating</option>
                    <option value="latest">Sort by latest</option>
                    <option value="price-low">
                      Sort by price: low to high
                    </option>
                    <option value="price-high">
                      Sort by price: high to low
                    </option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none text-rose-600" />
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {productsLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading products...</p>
                </div>
              </div>
            ) : productsError ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <p className="text-red-600 mb-2">Failed to load products</p>
                  <p className="text-gray-500 text-sm mb-2">
                    {productsErrorDetails instanceof Error 
                      ? productsErrorDetails.message 
                      : "Please try again later"}
                  </p>
                  <p className="text-gray-400 text-xs">
                    Check console for more details
                  </p>
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <p className="text-gray-600 mb-2">No products found</p>
                  <p className="text-gray-500 text-sm">
                    Try selecting a different category
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={`grid gap-4 sm:gap-6 ${
                  viewMode === "grid"
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    : "grid-cols-1"
                }`}
              >
                {products.map((product, index) => {
                  // Determine price and originalPrice based on discount
                  const hasDiscount = product.discountPercentage > 0 && product.priceAfterDiscount !== null;
                  const displayPrice = hasDiscount ? product.priceAfterDiscount! : product.price;
                  const originalPrice = hasDiscount ? product.price : undefined;

                  // Transform API product to ProductCard format
                  const productCardData = {
                    id: product._id,
                    image: product.images?.[0] || "",
                    name: product.name,
                    price: displayPrice,
                    originalPrice: originalPrice,
                    salesCount: product.salesCount,
                    stock: product.stock,
                    sale: hasDiscount,
                    salePercent: hasDiscount
                      ? `-${Math.round(product.discountPercentage)}%`
                      : undefined,
                    category: product.category,
                    slug: product.slug,
                    discountPercentage: product.discountPercentage,
                  };
                  return (
                    <div
                      key={product._id}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <ProductCard {...productCardData} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
