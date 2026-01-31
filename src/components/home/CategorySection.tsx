import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { axiosInstance } from "../../config/axios.config";
import { motion } from "framer-motion";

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

const CategorySection = () => {
  const navigate = useNavigate();
  
  const { data: categoriesData, isLoading } = useQuery<CategoriesResponse>({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await axiosInstance.get("/api/v1/categories");
      return response.data;
    },
  });

  const categories = categoriesData?.data?.categories || [];

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/shop?category=${categoryId}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.4 }
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-8 overflow-x-auto pb-4 scrollbar-hide [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-3 flex-shrink-0"
              >
                <div className="w-32 h-32 rounded-full bg-gray-200 animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-200 animate-pulse rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white overflow-x-hidden max-w-full">
      <div className="container mx-auto px-4 max-w-full">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="flex items-center gap-8 overflow-x-auto pb-4 scrollbar-hide [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
        >
          {categories.map((category) => (
            <motion.div
              key={category._id}
              variants={itemVariants}
              onClick={() => handleCategoryClick(category._id)}
              className="flex flex-col items-center gap-3 cursor-pointer group flex-shrink-0"
            >
              {/* Circular Image Container */}
              <div className="w-32 h-32 rounded-full overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 border-2 border-transparent group-hover:border-rose-200">
                {category.image ? (
                  <motion.img
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.3 }}
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
                    <span className="text-rose-400 text-2xl font-bold">
                      {category.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Category Name */}
              <p className="text-sm font-medium text-gray-800 text-center group-hover:text-rose-600 transition-colors">
                {category.name}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default CategorySection;
