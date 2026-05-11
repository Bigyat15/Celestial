export default function Future() {
  const pillars = [
    {
      title: "Care for Women",
      description:
        "We aim to expand access to holistic women’s health solutions worldwide, empowering every woman to make informed choices.",
    },

    {
      title: "Makeup That Inspires",
      description:
        "We plan to launch inclusive makeup collections that empower self-expression and confidence for everyone.",
    },
    {
      title: "Beauty for Every Mood",
      description:
        "Our future focus is on creating versatile products that match every style, vibe, and personal mood.",
    },
    {
      title: "Celebrate Your Uniqueness",
      description:
        "We are committed to embracing diversity and helping everyone shine in their own authentic way.",
    },
  ];
  return (
    <>
      <div className="text-gray-600">
        <div className="relative w-full h-[400px] md:h-[550px] shadow-2xl">
          <img
            src="assets/shop-hero.jpg"
            className="w-full h-full object-cover"
            alt="Shop Hero"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black/30 px-6 text-center">
            <h1 className="italic text-4xl md:text-6xl mb-4">
              Shaping the Future of Beauty
            </h1>
            <p className="max-w-3xl text-lg md:text-xl">
              In the coming years, Celestial Beauty aims to integrate advanced
              skincare research with modern technology. Planned features include
              personalized product recommendations, enhanced user experience,
              and expanded collections focused on clean and ethical beauty
              practices.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 p-6 md:p-10 gap-10 justify-center bg-gray-50">
          <img
            className="w-full h-[400px] md:h-[580px] object-cover rounded-2xl"
            src="assets/coverpage1.jpg"
            alt="Philosophy"
          />
          <div className="p-4 flex flex-col gap-4 justify-center">
            <h2 className="text-xl md:text-2xl text-stone-300 uppercase tracking-widest">Our Philosophy</h2>
            <h3 className="flex flex-col text-3xl md:text-5xl leading-tight">
              Beauty is Not Created, <span className="text-stone-400">It Is Revealed</span>
            </h3>
            <p className="text-gray-400 max-w-xl">
              At Celestial Beauty, we believe that beauty is more than
              skin-deep—it is a reflection of confidence, individuality, and
              empowerment. Our philosophy guides everything we do, from
              innovating skincare solutions to creating makeup that celebrates
              diversity. We are committed to pushing the boundaries of ethical
              beauty, embracing technology, and designing products that empower
              every individual to shine in their unique way. This philosophy
              drives our vision for the future, ensuring that every step forward
              enhances the well-being, confidence, and self-expression of our
              community.
            </p>
          </div>
        </div>

        <div className="bg-gray-50 p-6 md:p-10 shadow-2xl">
          <h2 className="text-4xl md:text-7xl font-medium text-center mb-12">
            Our Future Pillars
          </h2>
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4">
            {pillars.map((pillar, index) => (
              <div
                key={index}
                className="bg-stone-700 text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center justify-center text-center min-h-[550px] transform hover:-translate-y-2"
              >
                <h3 className="text-2xl font-semibold mb-3">{pillar.title}</h3>
                <p className="max-w-2xl">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative w-full h-[300px] md:h-[450px] bg-white">
          <img
            src="assets/future.jpg"
            className="w-full h-full object-cover "
            alt="Future of Beauty"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10">
            <p className="text-center text-xl md:text-3xl italic text-white md:text-black px-6 max-w-xl">
              The Future of beauty is conscious, curated, and effortlessly chic.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
