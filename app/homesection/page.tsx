import Image from "next/image";
import Link from "next/link";
import prisma from "@/lib/prisma";

export default async function HomeSection() {
  const settings = await prisma.systemSettings.findFirst({
    where: { id: 1 },
  });

  const storeName = settings?.storeName || "Celestial Beauty";
  const storeDescription =
    settings?.description ||
    "Celestial Beauty is inspired by the idea that true beauty radiates from within. Our platform brings together carefully selected cosmetic products designed to enhance confidence, individuality, and natural elegance, all within a smooth and effortless shopping experience.";
  const cards = [
    {
      title: "Foundation",
      description: "Flawless coverage with a natural, radiant finish.",
      image: "/assets/makeup.webp",
      link: "/shop",
    },
    {
      title: "Lipstick",
      description: "Choose your Favourate lipsticks",
      image: "/assets/lipstick.webp",
      link: "/shop",
    },
    {
      title: "Foundation",
      description: "Choose your shades",
      image: "/assets/hometoner1.jpg",
      link: "/shop",
    },
  ];

  const pillars = [
    {
      title: "Care for women",
      description:
        "Give women access to a wide variety of health services for full autonomy over their bodies to make empowered choices.",
    },
    {
      title: "Radiant Skin, Every Day",
      description:
        "Our skincare products nourish and protect your skin so you can glow with confidence, naturally.",
    },
    {
      title: "Makeup That Inspires",
      description:
        "From bold statements to subtle elegance, our makeup empowers you to express your unique beauty.",
    },
    {
      title: "Beauty for Every Mood",
      description:
        "Whether you want a natural look or a glamorous finish, we have products to match every vibe.",
    },
    {
      title: "Celebrate Your Uniqueness",
      description:
        "Our collection is designed to embrace diversity, helping everyone shine in their own way.",
    },
  ];
  return (
    <>
      <section className="text-gray-600 ">
        <div className="relative w-full h-[450px] md:h-[650px] rounded-xl mb-10 shadow-2xl overflow-hidden">
          <Image
            src="/assets/coverpage.jpg"
            alt="home image"
            fill
            className="rounded-lg"
          ></Image>
          <div className="absolute bottom-10 left-0 w-full px-6 md:px-20 flex flex-col gap-4">
            <h1 className="text-3xl md:text-5xl text-gray-50 drop-shadow-lg font-serif">
              Glow Like you are Celestial!
            </h1>
            <p className="text-white max-w-md leading-relaxed ">
              Thoughtfully chosen beauty essentials for your natural glow.
            </p>

            <Link href="/shop">
              <button className="border border-gray-50 px-10 md:px-20 py-3 md:py-4 text-white hover:text-black rounded-full uppercase text-sm cursor-pointer hover:bg-white duration-300 transition w-fit">
                Find Your Glow
              </button>
            </Link>
          </div>
        </div>
        <div className="text-gray-600 mt-20">
          <div className="flex flex-col gap-4 items-center justify-center px-6">
            <h1 className="text-3xl md:text-7xl text-center">
              Curated Essentials
            </h1>
            <p className="text-center text-xl max-w-2xl">
              Handpicked must-have products to simplify your beauty routine and
              let your natural glow shine.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 mb-20 p-6 text-gray-600">
            {cards.map((card, index) => (
              <div
                key={index}
                className="group rounded-3xl overflow-hidden bg-white border border-stone-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col min-h-[600px]"
              >
                <div className="relative h-[380px] w-full overflow-hidden">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-contain p-10 group-hover:scale-110 transition-transform duration-700 mt-2"
                  />
                  <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] uppercase tracking-tighter font-bold text-stone-400">
                    Essential
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-1 justify-between gap-6">
                  <div className="space-y-3">
                    <h1 className="text-3xl font-serif text-gray-600 leading-tight">
                      {card.title}
                    </h1>
                    <p className="text-stone-500 leading-relaxed text-lg italic">
                      {card.description}
                    </p>
                  </div>

                  <Link
                    href="/shop"
                    className="w-full bg-stone-600 text-white text-center py-4 rounded-full text-sm uppercase tracking-widest font-semibold hover:bg-stone-500 transition-colors duration-300 shadow-lg shadow-stone-200"
                  >
                    Explore Collection
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 items-center bg-stone-200">
          <div className="flex flex-col gap-8 p-10 md:p-20 order-2 md:order-1">
            <h2 className="text-3xl md:text-5xl italic font-serif leading-tight">
              Beauty that feels as good as it looks!
            </h2>
            <p className="text-xl text-gray-500 max-w-xl">
              At {storeName}, we believe beauty is more than appearance. It is
              confidence, care, and self-expression. Our curated collection is
              designed to help you glow effortlessly, every day.
            </p>
            <Link
              href="/about"
              className="w-fit px-8 py-3 rounded-full bg-gray-700 text-white hover:bg-gray-900 transition"
            >
              Explore About Us
            </Link>
          </div>

          <div className="h-[400px] md:h-[650px] order-1 md:order-2">
            <img
              src="/assets/homesection.jpg"
              alt={storeName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

      
        <div className="bg-gray-100 p-6 md:p-10 shadow-inner">
          <h2 className="text-4xl md:text-7xl font-medium text-center mb-12">
            Our Pillars
          </h2>
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 px-4">
            {pillars.map((pillar, index) => (
              <div
                key={index}
                className="bg-neutral-400 text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center justify-center text-center min-h-[550px] transform hover:-translate-y-2"
              >
                <h3 className="text-2xl font-semibold mb-3">{pillar.title}</h3>
                <p className="max-w-2xl">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 grid grid-cols-1 md:grid-cols-2 gap-0">
          <div className="h-[400px] md:h-[600px]">
            <img
              src="assets/home.jpg"
              className="w-full h-full object-cover"
              alt="Focus"
            />
          </div>
          <div className="flex flex-col gap-6 p-10 md:p-20 justify-center ">
            <h1 className="flex flex-col text-4xl md:text-6xl leading-tight font-serif italic">
              Beauty from within, <span>Reflected outward!</span>
            </h1>
            <p className="max-w-2xl text-xl text-gray-400 mb-10">
              {storeDescription}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
