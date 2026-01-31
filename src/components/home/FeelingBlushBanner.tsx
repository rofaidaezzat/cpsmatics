import bannerImage from "../../assets/d22cfe54abaefd314a1bb3db3f6b8ef2.jpg";
import { motion } from "framer-motion";

export function FeelingBlushBanner() {
  return (
    <section className="relative my-8 mx-4 md:my-12 md:mx-8 lg:my-14 lg:mx-14 h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden max-w-full">
      {/* Background Image */}
      <div className="absolute inset-0">
        <motion.img
          initial={{ scale: 1.1 }}
          whileInView={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          viewport={{ once: true }}
          src={bannerImage}
          alt="Feeling Blush Huda Beauty"
          className="w-full h-full object-cover"
        />
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/10"></div>
      </div>

      {/* Content */}
      <div className="relative h-full flex items-center justify-center">
        <div className="text-center text-white px-4">
          {/* Small Text */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            viewport={{ once: true }}
            className="text-xs md:text-sm tracking-[0.3em] mb-4 font-light uppercase"
          >
            NEW WEEK - NEW ARRIVALS
          </motion.p>

          {/* Main Heading */}
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-serif mb-8 leading-tight"
          >
            FEELING BLUSH
            <br />
            HUDA BEAUTY
          </motion.h2>

          {/* CTA Button */}
          <motion.button 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            viewport={{ once: true }}
            className="bg-white text-black px-8 py-3 hover:bg-black hover:text-white transition-all duration-300 text-sm font-medium tracking-wider border-2 border-white"
          >
            See Collection
          </motion.button>
        </div>
      </div>
    </section>
  );
}

export default FeelingBlushBanner;
