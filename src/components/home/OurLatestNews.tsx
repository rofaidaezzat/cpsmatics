import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../../config/axios.config";
import { Link } from "react-router-dom";

interface Blog {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  createdAt: string;
  category: {
    name: string;
  };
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
  const { data: blogsData, isLoading } = useQuery<BlogsResponse>({
    queryKey: ["blogs-latest"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/blogs", {
        params: { limit: 4, page: 1 },
      });
      return response.data;
    },
  });

  const blogs = blogsData?.data?.blogs || [];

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
      <h2 className="text-3xl md:text-4xl font-serif mb-8 text-center text-rose-900">
        OUR LATEST NEWS
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {blogs.map((blog) => (
          <div key={blog._id} className="flex flex-col md:flex-row gap-6 group">
            <img
              src={blog.images?.[0] || ""}
              alt={blog.title}
              className="w-full md:w-1/2 h-64 object-cover rounded-lg"
            />

            <div className="flex flex-col justify-center w-full md:w-1/2">
              <p className="text-gray-500 text-sm mb-2">
                {formatDate(blog.createdAt)} • {blog.category.name}
              </p>

              <h3 className="text-2xl font-semibold leading-snug mb-4 group-hover:text-rose-600 transition-colors">
                {blog.title}
              </h3>

              <Link
                to={`/blog/${blog.slug}`}
                className="text-rose-600 text-lg underline underline-offset-4 hover:text-rose-700 transition"
              >
                Read More
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OurLatestNews;
