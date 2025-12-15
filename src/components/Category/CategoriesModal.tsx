import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../../config/axios.config";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

interface CategoriesResponse {
  numberOfPages: number;
  data: {
    categories: Category[];
  };
}

interface CategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (page: string) => void;
  isMobile?: boolean;
}

export function CategoriesModal({
  isOpen,
  onClose,
  onNavigate,
  isMobile = false,
}: CategoriesModalProps) {
  const { data, isLoading, isError } = useQuery<CategoriesResponse>({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/categories");
      return response.data;
    },
    enabled: isOpen, // Only fetch when modal is open
  });

  if (!isOpen) return null;

  const categories = data?.data?.categories || [];

  const handleCategoryClick = (categorySlug: string) => {
    onNavigate?.(`/shop/category/${categorySlug}`);
    onClose();
  };

  // Loading state
  if (isLoading) {
    const loadingContent = (
      <div className="px-4 py-2 text-sm text-gray-500">Loading categories...</div>
    );

    if (isMobile) {
      return <div className="space-y-1">{loadingContent}</div>;
    }

    return (
      <div className="absolute left-0 top-full mt-2 bg-white shadow-2xl border border-gray-200 rounded-lg z-50 min-w-[200px]">
        <div className="py-2">{loadingContent}</div>
      </div>
    );
  }

  // Error state
  if (isError) {
    const errorContent = (
      <div className="px-4 py-2 text-sm text-red-500">Failed to load categories</div>
    );

    if (isMobile) {
      return <div className="space-y-1">{errorContent}</div>;
    }

    return (
      <div className="absolute left-0 top-full mt-2 bg-white shadow-2xl border border-gray-200 rounded-lg z-50 min-w-[200px]">
        <div className="py-2">{errorContent}</div>
      </div>
    );
  }

  // Empty state
  if (categories.length === 0) {
    const emptyContent = (
      <div className="px-4 py-2 text-sm text-gray-500">No categories available</div>
    );

    if (isMobile) {
      return <div className="space-y-1">{emptyContent}</div>;
    }

    return (
      <div className="absolute left-0 top-full mt-2 bg-white shadow-2xl border border-gray-200 rounded-lg z-50 min-w-[200px]">
        <div className="py-2">{emptyContent}</div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="space-y-1">
        {categories.map((category) => (
          <button
            key={category._id}
            onClick={() => handleCategoryClick(category.slug)}
            className="w-full text-left px-2 py-2 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors rounded"
          >
            {category.name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="absolute left-0 top-full mt-2 bg-white shadow-2xl border border-gray-200 rounded-lg z-50 min-w-[200px]">
      <div className="py-2">
        {categories.map((category) => (
          <button
            key={category._id}
            onClick={() => handleCategoryClick(category.slug)}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  );
}

