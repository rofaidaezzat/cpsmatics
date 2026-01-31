import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../../config/axios.config";
import { Calendar, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  images: string[];
  tags?: string[];
  createdAt: string;
  category: {
    name: string;
  } | null;
}

interface BlogDetailResponse {
  status: string;
  code: number;
  message: string;
  data: Blog;
}

interface BlogsResponse {
  status: string;
  code: number;
  results: number;
  data: {
    blogs: Blog[];
  };
}

const OurLatestNews = () => {
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: blogsData, isLoading } = useQuery<BlogsResponse>({
    queryKey: ["blogs-latest"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/blogs", {
        params: { limit: 4, page: 1 },
      });
      return response.data;
    },
  });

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

  const blogs = blogsData?.data?.blogs || [];

  const handleReadMore = (blogId: string) => {
    setSelectedBlogId(blogId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBlogId(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <section className="w-full max-w-7xl py-20 px-6 mx-4 md:mx-8 lg:mx-12 overflow-x-hidden">
        <h2 className="text-3xl md:text-4xl font-serif mb-8 text-center text-rose-900">
          OUR LATEST NEWS
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-1/2 h-64 bg-gray-200 animate-pulse"></div>
              <div className="flex flex-col justify-center w-full md:w-1/2 space-y-3">
                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2"></div>
                <div className="h-6 bg-gray-200 animate-pulse rounded"></div>
                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-7xl py-20 px-6 mx-4 md:mx-8 lg:mx-12 overflow-x-hidden">
      <motion.h2 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-3xl md:text-4xl font-serif mb-8 text-center text-rose-900"
      >
        OUR LATEST NEWS
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {blogs.map((blog, index) => (
          <motion.div 
            key={blog._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            className="flex flex-col md:flex-row gap-6 group"
          >
            <div className="w-full md:w-1/2 h-64 overflow-hidden rounded-lg">
              <motion.img
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.5 }}
                src={blog.images?.[0] || ""}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center w-full md:w-1/2">
              <p className="text-gray-500 text-sm mb-2">
                {formatDate(blog.createdAt)}
                {blog.category && ` • ${blog.category.name}`}
              </p>

              <h3 className="text-2xl font-semibold leading-snug mb-4 group-hover:text-rose-600 transition-colors">
                {blog.title}
              </h3>

              <button
                onClick={() => handleReadMore(blog._id)}
                className="text-rose-600 text-lg underline underline-offset-4 hover:text-rose-700 transition text-left w-fit"
              >
                Read More
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Blog Detail Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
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
                    <div className="flex items-center gap-6 text-sm text-gray-600 mb-6 pb-6 border-b border-gray-200 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {formatDate(blogDetail.data.createdAt)}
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
                          {blogDetail.data.tags.map((tag: string, index: number) => (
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default OurLatestNews;
