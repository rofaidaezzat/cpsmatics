import img1 from "../../assets/4a89fb7260da5fbfe8028b0704511d2c.jpg";
import img2 from "../../assets/67bafc261a12b312b9454bfef82f6849.jpg";
import { motion } from "framer-motion";

export function TwoImageSection() {
  return (
    <section className="py-8 px-4 mx-4 md:mx-8 lg:mx-10 overflow-x-hidden max-w-full">
      <div className="container mx-auto max-w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Image - Shield and Shine */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative overflow-hidden group h-[400px]"
          >
            <img
              src={img1}
              alt="Shield and Shine"
              className="w-full h-full object-cover"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all duration-500 ease-in-out"></div>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12">
              <motion.h3 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-white text-3xl md:text-4xl font-serif font-bold mb-4 tracking-wide"
              >
                SHIELD AND
                <br />
                SHINE
              </motion.h3>
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.6 }}
                href="#"
                className="text-white text-sm font-medium underline underline-offset-4 hover:text-white/80 transition-colors inline-block w-fit"
              >
                Discover Now
              </motion.a>
            </div>
          </motion.div>

          {/* Right Image - Someone Special */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative overflow-hidden group h-[400px]"
          >
            <img
              src={img2}
              alt="Someone Special"
              className="w-full h-full object-cover"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all duration-500 ease-in-out"></div>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12">
              <motion.h3 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-white text-3xl md:text-4xl font-bold font-serif mb-4 tracking-wide"
              >
                SOMEONE
                <br />
                SPECIAL
              </motion.h3>
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.6 }}
                href="#"
                className="text-white text-sm font-medium underline underline-offset-4 hover:text-white/80 transition-colors inline-block w-fit"
              >
                Discover Now
              </motion.a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
export default TwoImageSection;
