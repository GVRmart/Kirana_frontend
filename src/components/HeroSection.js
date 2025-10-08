import React from "react";
import { useNavigate } from "react-router-dom";

const categories = [
  {
    name: "RICE & GRAINS",
    img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "PULSES & DALS",
    img: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "SPICES & MASALAS",
    img: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "OILS & GHEE",
    img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "SOAPS & SHAMPOOS",
    img: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "TEA & COFFEE",
    img: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "DISPOSABLE ITEMS",
    img: "https://kefamart.in/wp-content/uploads/2021/02/81aprHfAujL._SL1500_.jpg?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "FLOUR & ATTA",
    img: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=400&fit=crop&crop=center",
  },
  {
    name: "SUGAR & JAGGERY",
    img: "https://www.health.com/thmb/BV9pE9QUUKIlKT00r4_oZUvzW-c%3D/1500x0/filters%3Ano_upscale%28%29%3Amax_bytes%28150000%29%3Astrip_icc%28%29/Health-GettyImages-2185398044-78d583abd4cc492aaef1c55a3a403a5f.jpg?w=500&h=400&fit=crop&crop=center",
  },
  {
    name: "DETERGENT&CLEANER",
    img: "https://assets.iceland.co.uk/i/iceland/ariel_washing_liquid_original_2625l_75_washes_75268_T1.jpg?$pdpzoom$?w=400&h=400&fit=crop&crop=center",
  },
   {
    name: "POOJA KITS",
    img: "https://groceriesonline.in/wp-content/uploads/2020/06/IMG_20200619_103714_7_1-scaled.jpg?w=400&h=400&fit=crop&crop=center",
  },
   {
    name: "DRY FRUITS",
    img: "https://images.unsplash.com/photo-1649431473538-216ed9b3859f?w=400&h=400&fit=crop&crop=center",
  },
];

const HeroSection = () => {
  const navigate = useNavigate();

  const handleNavigate = (category) => {
    navigate(`/shop?category=${encodeURIComponent(category)}`);
  };

  return (
    <section className="py-10 bg-gray-100 px-2 sm:px-4">
      {/* Category Grid */}
      <div className="w-full h-full mx-auto mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
        {categories.map((category, index) => (
          <div
            key={index}
            className="flex flex-col items-center justify-center w-full h-full sm:p-4 bg-white rounded-full shadow-lg transition-transform duration-300 hover:scale-105 cursor-pointer"
            onClick={() => handleNavigate(category.name)}
          >
            <img
              src={category.img}
              alt={category.name}
              className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 object-cover rounded-full overflow-hidden"
            />
            <p className="mt-2 text-xs sm:text-sm md:text-base font-semibold text-gray-700 text-center">
              {category.name}
            </p>
          </div>
        ))}
      </div>

      {/* See All Link */}
      <div className="text-center mt-8">
        <a
          href="/shop"
          className="text-blue-600 font-semibold text-lg hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          See all →
        </a>
      </div>
    </section>
  );
};

export default HeroSection;