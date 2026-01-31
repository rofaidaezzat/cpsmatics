import { ShoppingCart, Search, Menu, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../config/axios.config";
import type { RootState } from "../store/store";
import { CartDrawer } from "./CartDrawer";

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

interface Product {
  _id: string;
  name: string;
  images?: string[];
  price: number;
  priceAfterDiscount?: number | null;
  discountPercentage?: number;
}

interface ProductsResponse {
  status: string;
  code: number;
  results: number;
  data: {
    products: Product[];
  };
}

function Navbar({ onNavigate, currentPage }: HeaderProps) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isShopMenuOpen, setIsShopMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const cartItemsCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const shopMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Search products from backend
  const { data: searchResults, isLoading: isSearchLoading } = useQuery<ProductsResponse>({
    queryKey: ["search-products", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) {
        return { status: "success", code: 200, results: 0, data: { products: [] } };
      }
      const response = await axiosInstance.get("/api/v1/products", {
        params: {
          keyword: searchQuery.trim(),
          limit: 5,
        },
      });
      return response.data;
    },
    enabled: searchQuery.trim().length > 0,
  });

  const products = searchResults?.data?.products || [];

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };

    if (isSearchOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchOpen]);

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  // Close other menus when opening a new one
  const handleShopClick = () => {
    setIsShopMenuOpen(!isShopMenuOpen);
  };

  // const handleCategoryClick = () => {
  //   setIsCategoryMenuOpen(!isCategoryMenuOpen);
  //   setIsShopMenuOpen(false);
  // };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <button
            className="lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo */}
          <Link to="/" className="flex-1 lg:flex-initial">
            <button className="flex items-center">
              <img 
                src="/Gemini_Generated_Image_227n6s227n6s227n.png" 
                alt="Cosmatica Logo" 
                className="w-20 h-20 object-contain rounded-full" 
              />
            </button>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link to={"shop"}>
              <div ref={shopMenuRef} className="relative">
                <button
                  onClick={handleShopClick}
                  className={`hover:text-rose-600 transition-colors flex items-center gap-1 ${
                    currentPage === "shop" || isShopMenuOpen
                      ? "text-rose-600"
                      : ""
                  }`}
                >
                  Shop
                </button>
              </div>
            </Link>
            <div>
              <Link
                to={"blog"}
                className="hover:text-rose-600 transition-colors"
              >
                Blog
              </Link>
            </div>

            {/* <div ref={categoryMenuRef} className="relative">
              <button
                onClick={handleCategoryClick}
                className={`hover:text-rose-600 transition-colors flex items-center gap-1 ${
                  currentPage === "categories" || isCategoryMenuOpen
                    ? "text-rose-600"
                    : ""
                }`}
              >
                Categories
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    isCategoryMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              <CategoriesModal
                isOpen={isCategoryMenuOpen}
                onClose={() => setIsCategoryMenuOpen(false)}
                onNavigate={onNavigate}
              />
            </div> */}
            <div>
              <Link
                to={"about"}
                className="hover:text-rose-600 transition-colors"
              >
                About Us
              </Link>
            </div>
            <div>
              <Link
                to={"contact"}
                className="hover:text-rose-600 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </nav>

          {/* Icons */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Search */}
            <div
              ref={searchRef}
              className="relative"
              onMouseEnter={() => setIsSearchOpen(true)}
              onMouseLeave={(e) => {
                // Only close if mouse is not moving to the dropdown
                const relatedTarget = e.relatedTarget as HTMLElement;
                if (!searchRef.current?.contains(relatedTarget)) {
                  // Keep open if there's a query or results
                  if (!searchQuery.trim() && products.length === 0) {
                    setIsSearchOpen(false);
                  }
                }
              }}
            >
              <button
                className="hover:text-rose-600 transition-colors p-1"
                aria-label="Search"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Search Input Dropdown */}
              {isSearchOpen && (
                <div 
                  className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50"
                  onMouseEnter={() => setIsSearchOpen(true)}
                >
                  <div className="p-4">
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsSearchOpen(true);
                      }}
                      onFocus={() => setIsSearchOpen(true)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      autoFocus
                    />
                  </div>

                  {/* Search Results */}
                  {searchQuery.trim() && (
                    <div className="max-h-96 overflow-y-auto border-t border-gray-200">
                      {isSearchLoading ? (
                        <div className="p-4 text-center text-gray-500">
                          <div className="w-6 h-6 border-2 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                          <p className="mt-2 text-sm">Searching...</p>
                        </div>
                      ) : products.length > 0 ? (
                        <div className="p-2">
                          {products.map((product) => {
                            const hasDiscount =
                              product.discountPercentage &&
                              product.discountPercentage > 0 &&
                              product.priceAfterDiscount !== null;
                            const displayPrice = hasDiscount
                              ? product.priceAfterDiscount!
                              : product.price;

                            return (
                              <button
                                key={product._id}
                                onClick={() => handleProductClick(product._id)}
                                className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                              >
                                <img
                                  src={product.images?.[0] || ""}
                                  alt={product.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {product.name}
                                  </p>
                                  <p className="text-sm font-bold text-rose-600">
                                    {displayPrice.toFixed(2)} EGP
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                          {searchResults && searchResults.results > 5 && (
                            <div className="p-3 border-t border-gray-200">
                              <button
                                onClick={() => {
                                  navigate(`/shop?keyword=${encodeURIComponent(searchQuery)}`);
                                  setIsSearchOpen(false);
                                  setSearchQuery("");
                                }}
                                className="w-full text-center text-sm text-rose-600 hover:text-rose-700 font-medium"
                              >
                                View all {searchResults.results} results
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-4 text-center text-gray-500">
                          <p className="text-sm">No products found</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="hover:text-rose-600 transition-colors p-1 relative"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-[10px] md:text-xs">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Mobile Navigation Drawer */}
      <div
        className={`lg:hidden fixed top-0 left-0 h-full w-80 bg-white z-50 transform transition-transform duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        } shadow-2xl`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile Menu Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-rose-600">Menu</h2>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Mobile Menu Content */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="flex flex-col space-y-4">
              {/* Mobile Search */}
              <div className="mb-4 pb-4 border-b border-gray-200">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
                {searchQuery.trim() && products.length > 0 && (
                  <div className="mt-2 max-h-64 overflow-y-auto">
                    {products.map((product) => {
                      const hasDiscount =
                        product.discountPercentage &&
                        product.discountPercentage > 0 &&
                        product.priceAfterDiscount !== null;
                      const displayPrice = hasDiscount
                        ? product.priceAfterDiscount!
                        : product.price;

                      return (
                        <button
                          key={product._id}
                          onClick={() => {
                            handleProductClick(product._id);
                            setIsMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                        >
                          <img
                            src={product.images?.[0] || ""}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {product.name}
                            </p>
                            <p className="text-sm font-bold text-rose-600">
                              {displayPrice.toFixed(2)} EGP
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Shop */}

              <div className="flex items-center justify-between">
                <Link
                  to="/shop"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex-1 font-medium hover:text-rose-600 transition-colors py-2"
                >
                  Shop
                </Link>
                {/* <button
                    onClick={handleShopClick}
                    className="p-2 hover:bg-gray-100 rounded transition-colors"
                    aria-label="Toggle shop menu"
                  ></button> */}
              </div>

              {/* Categories */}
              {/* <div className="border-b border-gray-200 pb-4">
                <button
                  onClick={handleCategoryClick}
                  className="w-full flex items-center justify-between text-left hover:text-rose-600 transition-colors"
                >
                  <span className="font-medium">Categories</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      isCategoryMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isCategoryMenuOpen && (
                  <div className="mt-2 ml-4">
                    <CategoriesModal
                      isOpen={isCategoryMenuOpen}
                      isMobile={true}
                      onClose={() => setIsCategoryMenuOpen(false)}
                      onNavigate={(path) => {
                        onNavigate(path);
                        setIsMenuOpen(false);
                        setIsCategoryMenuOpen(false);
                      }}
                    />
                  </div>
                )}
              </div> */}
              {/* Blog */}
              <Link
                to={"blog"}
                onClick={() => setIsMenuOpen(false)}
                className="font-medium hover:text-rose-600 transition-colors py-2"
              >
                Blog
              </Link>
              {/* About Us */}
              <Link
                to={"about"}
                onClick={() => setIsMenuOpen(false)}
                className="font-medium hover:text-rose-600 transition-colors py-2"
              >
                About Us
              </Link>

              {/* Contact Us */}
              <Link
                to={"contact"}
                onClick={() => setIsMenuOpen(false)}
                className="font-medium hover:text-rose-600 transition-colors py-2"
              >
                Contact Us
              </Link>
            </div>
          </nav>

          {/* Mobile Menu Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center justify-around">
              <button
                onClick={() => {
                  setIsCartOpen(true);
                  setIsMenuOpen(false);
                }}
                className="flex flex-col items-center gap-1 hover:text-rose-600 transition-colors relative"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="text-xs">Cart</span>
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 bg-rose-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  );
}
export default Navbar;
