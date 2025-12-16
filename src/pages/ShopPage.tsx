import { ChevronDown, Filter, X } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState("default");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const prevCategoryRef = useRef<string | null>(null);
  const prevSortByRef = useRef<string>("default");

  // Derive category from URL query parameters using useMemo
  const selectedCategory = useMemo(() => {
    return searchParams.get("category") || null;
  }, [searchParams]);

  // Function to update category in URL
  const setSelectedCategory = (category: string | null) => {
    const newSearchParams = new URLSearchParams(searchParams);
    if (category) {
      newSearchParams.set("category", category);
    } else {
      newSearchParams.delete("category");
    }
    setSearchParams(newSearchParams, { replace: true });
  };

  // Reset to page 1 when category or sort changes
  useEffect(() => {
    // Only reset if category or sort actually changed
    const categoryChanged = prevCategoryRef.current !== selectedCategory;
    const sortChanged = prevSortByRef.current !== sortBy;
    
    if (categoryChanged || sortChanged) {
      prevCategoryRef.current = selectedCategory;
      prevSortByRef.current = sortBy;
      // Schedule the state update for the next render cycle
      requestAnimationFrame(() => {
        setCurrentPage(1);
      });
    }
  }, [selectedCategory, sortBy]);

  // Scroll to top when category changes or page loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedCategory, currentPage]);

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } =
    useQuery<CategoriesResponse>({
      queryKey: ["categories"],
      queryFn: async () => {
        const response = await axiosInstance.get("/api/v1/categories");
        return response.data;
      },
    });

  // Fetch products with filtering, sorting, and pagination
  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
    error: productsErrorDetails,
  } = useQuery<ProductsResponse>({
    queryKey: ["products", selectedCategory, sortBy, currentPage],
    queryFn: async () => {
      const params: Record<string, string> = {
        page: currentPage.toString(),
      };
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      if (sortBy !== "default") {
        // Map frontend sort values to backend sort parameters
        const sortMap: Record<string, string> = {
          popularity: "-salesCount",
          rating: "-rating",
          latest: "-createdAt",
          "price-low": "price",
          "price-high": "-price",
        };
        params.sort = sortMap[sortBy] || sortBy;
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
                  <button className="hidden lg:block hover:text-rose-600 transition-colors"></button>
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
                      {products.length > 0
                        ? productsData?.pagination?.currentPage
                          ? (productsData.pagination.currentPage - 1) *
                              (productsData.pagination.limit || 10) +
                            1
                          : 1
                        : 0}
                      –
                      {productsData?.pagination?.currentPage
                        ? Math.min(
                            productsData.pagination.currentPage *
                              (productsData.pagination.limit || 10),
                            productsData?.results || 0
                          )
                        : products.length}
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
                {/* Sort Dropdown */}
                <div className="relative flex-1 sm:flex-initial">
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                    }}
                    className="w-full sm:w-auto appearance-none border border-rose-200 rounded-md px-3 sm:px-4 py-2 pr-8 sm:pr-10 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200 cursor-pointer bg-white shadow-sm hover:border-rose-300 transition-colors"
                  >
                    <option value="default">Default sorting</option>
                    <option value="popularity">Sort by popularity</option>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {products.map((product, index) => {
                  // Determine price and originalPrice based on discount
                  const hasDiscount =
                    product.discountPercentage > 0 &&
                    product.priceAfterDiscount !== null;
                  const displayPrice = hasDiscount
                    ? product.priceAfterDiscount!
                    : product.price;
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

            {/* Pagination */}
            {productsData?.pagination &&
              productsData.pagination.numberOfPages > 1 && (
                <div className="flex flex-col items-center gap-4 mt-12 mb-8">
                  {/* Pagination Info */}
                  <div className="text-sm text-gray-600">
                    Page {productsData.pagination.currentPage} of{" "}
                    {productsData.pagination.numberOfPages} (
                    {productsData.results} total results)
                  </div>

                  {/* Pagination Controls */}
                  <div className="flex flex-wrap justify-center gap-2">
                    {/* First Page */}
                    {productsData.pagination.currentPage > 2 && (
                      <>
                        <button
                          onClick={() => setCurrentPage(1)}
                          className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                        >
                          1
                        </button>
                        {productsData.pagination.currentPage > 3 && (
                          <span className="px-2 py-2 text-gray-400">...</span>
                        )}
                      </>
                    )}

                    {/* Previous Page */}
                    {productsData.pagination.currentPage > 1 && (
                      <button
                        onClick={() =>
                          setCurrentPage(
                            productsData.pagination.currentPage - 1
                          )
                        }
                        className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                      >
                        {productsData.pagination.currentPage - 1}
                      </button>
                    )}

                    {/* Current Page */}
                    <button className="px-4 py-2 bg-rose-600 text-white border border-rose-600 rounded-lg font-semibold">
                      {productsData.pagination.currentPage}
                    </button>

                    {/* Next Page */}
                    {productsData.pagination.currentPage <
                      productsData.pagination.numberOfPages && (
                      <button
                        onClick={() =>
                          setCurrentPage(
                            productsData.pagination.currentPage + 1
                          )
                        }
                        className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                      >
                        {productsData.pagination.currentPage + 1}
                      </button>
                    )}

                    {/* Last Page */}
                    {productsData.pagination.currentPage <
                      productsData.pagination.numberOfPages - 1 && (
                      <>
                        {productsData.pagination.currentPage <
                          productsData.pagination.numberOfPages - 2 && (
                          <span className="px-2 py-2 text-gray-400">...</span>
                        )}
                        <button
                          onClick={() =>
                            setCurrentPage(
                              productsData.pagination.numberOfPages
                            )
                          }
                          className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                        >
                          {productsData.pagination.numberOfPages}
                        </button>
                      </>
                    )}
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={productsData.pagination.currentPage === 1}
                      className="px-6 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage((prev) =>
                          Math.min(
                            productsData.pagination.numberOfPages,
                            prev + 1
                          )
                        )
                      }
                      disabled={
                        productsData.pagination.currentPage ===
                        productsData.pagination.numberOfPages
                      }
                      className="px-6 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
