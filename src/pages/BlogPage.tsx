import { Calendar, Clock, ArrowRight, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../config/axios.config";
import { useState } from "react";

interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  images: string[];
  category: {
    _id: string;
    name: string;
    slug?: string;
  } | null;
  tags: string[];
  createdAt: string;
  id: string;
}

interface BlogsResponse {
  status: string;
  code: number;
  results: number;
  pagination: {
    currentPage: number;
    limit: number;
    numberOfPages: number;
  };
  data: {
    blogs: Blog[];
  };
}

interface BlogDetailResponse {
  status: string;
  code: number;
  message: string;
  data: Blog;
}

export function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch blogs
  const {
    data: blogsData,
    isLoading,
    isError,
  } = useQuery<BlogsResponse>({
    queryKey: ["blogs", currentPage, selectedCategory],
    queryFn: async () => {
      try {
        const params: Record<string, string> = {
          page: currentPage.toString(),
        };
        if (selectedCategory && selectedCategory !== "All") {
          params.category = selectedCategory;
        }
        const response = await axiosInstance.get("/api/v1/blogs", { params });
        return response.data;
      } catch (error: unknown) {
        // If category filter fails, try without category filter
        if (selectedCategory && selectedCategory !== "All") {
          console.warn("Category filter failed, loading all blogs instead");
          const response = await axiosInstance.get("/api/v1/blogs", {
            params: { page: currentPage.toString() },
          });
          return response.data;
        }
        throw error;
      }
    },
    retry: 1,
    retryDelay: 1000,
  });

  const blogs = blogsData?.data?.blogs || [];
  const blogPosts = blogs; // All blogs for grid

  // Fetch blog details when modal is open
  const { data: blogDetail, isLoading: isLoadingDetail } =
    useQuery<BlogDetailResponse>({
      queryKey: ["blog-detail", selectedBlogId],
      queryFn: async () => {
        const response = await axiosInstance.get(
          `/api/v1/blogs/${selectedBlogId}`
        );
        return response.data;
      },
      enabled: !!selectedBlogId && isModalOpen,
    });

  const handleReadMore = (blogId: string) => {
    setSelectedBlogId(blogId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBlogId(null);
  };

  // Extract unique categories from blogs
  const categoriesFromBlogs = Array.from(
    new Set(
      blogs
        .map((blog) => blog.category?.name)
        .filter((name): name is string => !!name)
    )
  );
  const categories = ["All", ...categoriesFromBlogs];

  // Helper function to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Helper function to calculate read time (estimate: 200 words per minute)
  const calculateReadTime = (content: string) => {
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  // Helper function to get excerpt from content
  const getExcerpt = (content: string, maxLength: number = 150) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + "...";
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb and Title Section */}
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-b border-rose-100">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="text-center animate-fade-in">
            <p className="text-xs md:text-sm text-rose-600 mb-3 font-medium tracking-wide">
              Home / Blog
            </p>
            <h1 className="text-4xl md:text-5xl font-serif text-gray-900 mb-4">
              Blog
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Stay updated with the latest beauty tips, trends, and tutorials
              from our experts.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading blogs...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className="text-red-600 mb-2">Failed to load blogs</p>
              <p className="text-gray-500 text-sm mb-4">
                {selectedCategory !== "All"
                  ? `Failed to load blogs for category "${selectedCategory}". Showing all blogs instead.`
                  : "Please try again later"}
              </p>
              {selectedCategory !== "All" && (
                <button
                  onClick={() => {
                    setSelectedCategory("All");
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                >
                  Show All Blogs
                </button>
              )}
            </div>
          </div>
        ) : blogs.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className="text-gray-600 mb-2">No blogs found</p>
              <p className="text-gray-500 text-sm">
                Try selecting a different category
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Category Filter */}
            <div className="mb-16 mt-8">
              <div className="flex flex-wrap gap-3 justify-center">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category);
                      setCurrentPage(1);
                    }}
                    className={`px-6 py-2 transition-all duration-200 rounded-lg font-medium ${
                      selectedCategory === category
                        ? "bg-rose-600 text-white shadow-md"
                        : "bg-white text-gray-700 border border-gray-300 hover:border-rose-300 hover:text-rose-600"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Blog Posts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-12">
              {blogPosts.map((post) => (
                <article
                  key={post._id}
                  className="relative flex flex-col h-full w-full rounded-xl bg-white bg-clip-border text-gray-700 shadow-md hover:shadow-xl transition-shadow duration-300"
                >
                  {/* Image Header */}
                  <div className="relative mx-4 -mt-6 h-40 overflow-hidden rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-border text-white shadow-lg shadow-rose-500/40 flex-shrink-0">
                    <img
                      src={
                        post.images?.[0] ||
                        "https://via.placeholder.com/800x600"
                      }
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col">
                    {post.category?.name && (
                      <span className="text-sm text-rose-600 mb-2 inline-block font-semibold">
                        {post.category.name}
                      </span>
                    )}
                    <h5 className="mb-2 block font-sans text-xl font-semibold leading-snug tracking-normal text-gray-900 antialiased line-clamp-2 overflow-hidden">
                      {post.title}
                    </h5>
                    <p className="block font-sans text-base font-light leading-relaxed text-gray-600 antialiased line-clamp-3 overflow-hidden flex-1">
                      {getExcerpt(post.content, 100)}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="p-6 pt-0 mt-auto">
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-4 flex-wrap">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span className="truncate">{formatDate(post.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span className="truncate">{calculateReadTime(post.content)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleReadMore(post._id)}
                      className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                      Read More
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {blogsData?.pagination &&
              blogsData.pagination.numberOfPages > 1 && (
                <div className="flex flex-col items-center gap-4 mt-12 mb-8">
                  {/* Pagination Info */}
                  <div className="text-sm text-gray-600">
                    Page {blogsData.pagination.currentPage} of{" "}
                    {blogsData.pagination.numberOfPages} (
                    {blogsData.results} total results)
                  </div>

                  {/* Pagination Controls */}
                  <div className="flex flex-wrap justify-center gap-2">
                    {/* First Page */}
                    {blogsData.pagination.currentPage > 2 && (
                      <>
                        <button
                          onClick={() => setCurrentPage(1)}
                          className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                        >
                          1
                        </button>
                        {blogsData.pagination.currentPage > 3 && (
                          <span className="px-2 py-2 text-gray-400">...</span>
                        )}
                      </>
                    )}

                    {/* Previous Page */}
                    {blogsData.pagination.currentPage > 1 && (
                      <button
                        onClick={() =>
                          setCurrentPage(blogsData.pagination.currentPage - 1)
                        }
                        className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                      >
                        {blogsData.pagination.currentPage - 1}
                      </button>
                    )}

                    {/* Current Page */}
                    <button
                      className="px-4 py-2 bg-rose-600 text-white border border-rose-600 rounded-lg font-semibold"
                    >
                      {blogsData.pagination.currentPage}
                    </button>

                    {/* Next Page */}
                    {blogsData.pagination.currentPage <
                      blogsData.pagination.numberOfPages && (
                      <button
                        onClick={() =>
                          setCurrentPage(blogsData.pagination.currentPage + 1)
                        }
                        className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                      >
                        {blogsData.pagination.currentPage + 1}
                      </button>
                    )}

                    {/* Last Page */}
                    {blogsData.pagination.currentPage <
                      blogsData.pagination.numberOfPages - 1 && (
                      <>
                        {blogsData.pagination.currentPage <
                          blogsData.pagination.numberOfPages - 2 && (
                          <span className="px-2 py-2 text-gray-400">...</span>
                        )}
                        <button
                          onClick={() =>
                            setCurrentPage(
                              blogsData.pagination.numberOfPages
                            )
                          }
                          className="px-4 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors rounded-lg"
                        >
                          {blogsData.pagination.numberOfPages}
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
                      disabled={blogsData.pagination.currentPage === 1}
                      className="px-6 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage((prev) =>
                          Math.min(
                            blogsData.pagination.numberOfPages,
                            prev + 1
                          )
                        )
                      }
                      disabled={
                        blogsData.pagination.currentPage ===
                        blogsData.pagination.numberOfPages
                      }
                      className="px-6 py-2 border border-gray-300 hover:border-rose-600 hover:text-rose-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
          </>
        )}
      </div>

      {/* Newsletter CTA */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl mb-4">Never Miss a Post</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Subscribe to our newsletter and get the latest beauty tips,
            tutorials, and product updates delivered to your inbox.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-3 border border-gray-300 focus:outline-none focus:border-rose-600"
            />
            <button className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Blog Detail Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {isLoadingDetail ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading blog details...</p>
                </div>
              </div>
            ) : blogDetail?.data ? (
              <div>
                {/* Modal Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                  <h2 className="text-2xl font-serif text-gray-900">
                    {blogDetail.data.title}
                  </h2>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6">
                  {/* Blog Image */}
                  {blogDetail.data.images?.[0] && (
                    <div className="mb-6 rounded-lg overflow-hidden">
                      <img
                        src={blogDetail.data.images[0]}
                        alt={blogDetail.data.title}
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  )}

                  {/* Blog Meta */}
                  <div className="flex items-center gap-6 text-sm text-gray-600 mb-6 pb-6 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {formatDate(blogDetail.data.createdAt)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {calculateReadTime(blogDetail.data.content)}
                    </div>
                    {blogDetail.data.category?.name && (
                      <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-full text-xs font-semibold">
                        {blogDetail.data.category.name}
                      </span>
                    )}
                  </div>

                  {/* Blog Content */}
                  <div className="prose prose-lg max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {blogDetail.data.content}
                    </p>
                  </div>

                  {/* Tags */}
                  {blogDetail.data.tags && blogDetail.data.tags.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-gray-200">
                      <h3 className="text-sm font-semibold text-gray-900 mb-3">
                        Tags:
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {blogDetail.data.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <p className="text-red-600 mb-2">
                    Failed to load blog details
                  </p>
                  <button
                    onClick={handleCloseModal}
                    className="text-rose-600 hover:text-rose-700 underline"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
