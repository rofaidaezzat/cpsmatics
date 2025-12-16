import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  Heart,
  Share2,
  ShoppingCart,
  Minus,
  Plus,
} from "lucide-react";
import { ProductCard } from "../components/Shop/ProductCard";
import { axiosInstance } from "../config/axios.config";
import { addToCart, updateQuantity } from "../store/cartSlice";
import type { CartItem } from "../store/cartSlice";
import type { RootState } from "../store/store";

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

interface ProductResponse {
  status: string;
  code: number;
  data: {
    product?: Product;
  } & Partial<Product>; // Support both {data: {product: {...}}} and {data: {...}}
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState("description");

  // Fetch product data
  const {
    data: productData,
    isLoading,
    isError,
    error: errorDetails,
  } = useQuery<ProductResponse>({
    queryKey: ["product", id],
    queryFn: async () => {
      const response = await axiosInstance.get(`/api/v1/products/${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  // Try different possible response structures
  // Case 1: { data: { product: {...} } }
  // Case 2: { data: {...} } where data is the product itself
  const product = productData?.data?.product || 
                  (productData?.data?._id ? (productData.data as unknown as Product) : null);

  const productImages = product?.images || [];

  // Fetch related products from the same category
  const { data: relatedProductsData } = useQuery<{
    status: string;
    code: number;
    results: number;
    data: {
      products: Product[];
    };
  }>({
    queryKey: ["related-products", product?.category?._id, id],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/products", {
        params: {
          category: product?.category?._id,
          limit: 4,
        },
      });
      return response.data;
    },
    enabled: !!product?.category?._id && !!id,
  });

  // Filter out current product and get up to 4 related products
  const relatedProducts = (relatedProductsData?.data?.products || [])
    .filter((p) => p._id !== id)
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">Failed to load product</p>
          <p className="text-gray-500 text-sm mb-2">
            {errorDetails instanceof Error 
              ? errorDetails.message 
              : "An error occurred"}
          </p>
          <p className="text-gray-400 text-xs mb-4">
            Check console for more details
          </p>
          <button
            onClick={() => navigate("/shop")}
            className="bg-rose-600 text-white px-4 py-2 rounded-md hover:bg-rose-700"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  if (!isLoading && !product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">Product not found</p>
          <p className="text-gray-500 text-sm mb-4">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate("/shop")}
            className="bg-rose-600 text-white px-4 py-2 rounded-md hover:bg-rose-700"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  // Type guard: if we reach here, product must exist
  if (!product) {
    return null;
  }

  const hasDiscount = product.discountPercentage > 0 && product.priceAfterDiscount !== null;
  const displayPrice = hasDiscount ? product.priceAfterDiscount! : product.price;
  const originalPrice = hasDiscount ? product.price : undefined;

  const handleAddToCart = () => {
    if (!product.inStock || product.stock === 0) {
      toast.error("Product is out of stock");
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`);
      setQuantity(product.stock);
      return;
    }

    // Check if product already exists in cart
    const existingItem = cartItems.find((item) => item._id === product._id);
    
    if (existingItem) {
      // If product exists, update quantity (add the selected quantity)
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.stock) {
        toast.error(`Cannot add more. Only ${product.stock} items available in stock (${existingItem.quantity} already in cart)`);
        return;
      }
      dispatch(updateQuantity({ id: product._id, quantity: newQuantity }));
      toast.success(`${product.name} quantity updated to ${newQuantity} in cart!`);
    } else {
      // If product doesn't exist, add it first, then update quantity
      const cartItem: CartItem = {
        _id: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: displayPrice,
        quantity: 1, // Will be updated immediately
        category: product.category,
        slug: product.slug,
        discountPercentage: product.discountPercentage,
      };
      dispatch(addToCart(cartItem));
      // Update quantity to the selected amount
      if (quantity > 1) {
        dispatch(updateQuantity({ id: product._id, quantity: quantity }));
      }
      toast.success(`${product.name} (${quantity} ${quantity === 1 ? 'item' : 'items'}) added to cart!`);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    // Navigate to cart page after adding
    setTimeout(() => {
      navigate("/cart");
    }, 500);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <button onClick={() => navigate("/")} className="hover:text-rose-600">
              Home
            </button>
            <span>/</span>
            <button onClick={() => navigate("/shop")} className="hover:text-rose-600">
              Shop
            </button>
            <span>/</span>
            <button onClick={() => navigate(`/shop?category=${product.category._id}`)} className="hover:text-rose-600">
              {product.category.name}
            </button>
            <span>/</span>
            <span className="text-gray-900">
              {product.name}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Images */}
          <div>
            {productImages.length > 0 ? (
              <>
                <div className="mb-4">
                  <img
                    src={productImages[selectedImage] || productImages[0]}
                    alt={product.name}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                </div>
                {productImages.length > 1 && (
                  <div className="grid grid-cols-3 gap-4">
                    {productImages.map((image: string, index: number) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`border-2 ${
                          selectedImage === index
                            ? "border-rose-600"
                            : "border-gray-200"
                        } overflow-hidden rounded-lg`}
                      >
                        <img
                          src={image}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full aspect-square object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full aspect-square bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center rounded-lg">
                <span className="text-gray-400">No image available</span>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-600 font-medium">
                  {product.salesCount} مبيعات
                </span>
              </div>
            </div>

            <h1 className="text-4xl mb-4">{product.name}</h1>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl text-rose-600">{displayPrice.toFixed(2)} EGP</span>
              {originalPrice && (
                <>
                  <span className="text-xl text-gray-400 line-through">{originalPrice.toFixed(2)} EGP</span>
                  <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded">
                    -{Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-700 mb-6 leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="bg-gray-50 p-6 mb-6">
                <h3 className="mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="bg-white px-3 py-1 rounded-full text-sm text-gray-700 border border-gray-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}


            {/* Quantity */}
            <div className="mb-6">
              <h3 className="mb-3">Quantity</h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-300">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-gray-100"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-6">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className={`p-3 hover:bg-gray-100 ${quantity >= product.stock ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className={`font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-6">
              <button 
                onClick={handleAddToCart}
                disabled={!product.inStock || product.stock === 0}
                className={`flex-1 py-4 flex items-center justify-center gap-2 transition-colors ${
                  product.inStock && product.stock > 0
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
              <button className="border border-gray-300 hover:border-rose-600 hover:text-rose-600 p-4 transition-colors">
                <Heart className="w-6 h-6" />
              </button>
              <button className="border border-gray-300 hover:border-rose-600 hover:text-rose-600 p-4 transition-colors">
                <Share2 className="w-6 h-6" />
              </button>
            </div>

            <button 
              onClick={handleBuyNow}
              disabled={!product.inStock || product.stock === 0}
              className={`w-full py-4 transition-colors ${
                product.inStock && product.stock > 0
                  ? 'bg-gray-900 hover:bg-gray-800 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Buy Now
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t pt-12">
          <div className="flex gap-8 border-b mb-8">
            <button
              onClick={() => setActiveTab("description")}
              className={`pb-4 ${
                activeTab === "description"
                  ? "border-b-2 border-rose-600 text-rose-600"
                  : "text-gray-600"
              }`}
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab("ingredients")}
              className={`pb-4 ${
                activeTab === "ingredients"
                  ? "border-b-2 border-rose-600 text-rose-600"
                  : "text-gray-600"
              }`}
            >
              Ingredients
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`pb-4 ${
                activeTab === "reviews"
                  ? "border-b-2 border-rose-600 text-rose-600"
                  : "text-gray-600"
              }`}
            >
              Reviews
            </button>
          </div>

          {activeTab === "description" && (
            <div className="prose max-w-none">
              <p className="text-gray-700 leading-relaxed mb-4">
                {product.shortDescription}
              </p>
            </div>
          )}

          {activeTab === "ingredients" && (
            <div>
              <p className="text-gray-700 mb-4">
                {product.tags && product.tags.length > 0 ? (
                  product.tags.join(", ")
                ) : (
                  "No ingredients information available"
                )}
              </p>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-6">
              <p className="text-gray-600">No reviews available yet.</p>
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-3xl mb-8">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.length > 0 ? (
              relatedProducts.map((relatedProduct) => {
                const hasDiscount = relatedProduct.discountPercentage > 0 && relatedProduct.priceAfterDiscount !== null;
                const displayPrice = hasDiscount ? relatedProduct.priceAfterDiscount! : relatedProduct.price;
                const originalPrice = hasDiscount ? relatedProduct.price : undefined;

                return (
                  <ProductCard 
                    key={relatedProduct._id} 
                    id={relatedProduct._id}
                    image={relatedProduct.images?.[0] || ""}
                    name={relatedProduct.name}
                    price={displayPrice}
                    originalPrice={originalPrice}
                    salesCount={relatedProduct.salesCount}
                    stock={relatedProduct.stock}
                    sale={hasDiscount}
                    salePercent={hasDiscount ? `-${Math.round(relatedProduct.discountPercentage)}%` : undefined}
                    category={relatedProduct.category}
                    slug={relatedProduct.slug}
                    discountPercentage={relatedProduct.discountPercentage}
                  />
                );
              })
            ) : (
              <p className="text-gray-500 col-span-full text-center py-8">
                No related products available
              </p>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
