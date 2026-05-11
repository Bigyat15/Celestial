"use client";

import { usePathname } from "next/navigation";

export default function Footer({
  storeName = "Celestial Beauty",
  description = "Glow, shine, and express yourself. Discover our curated collection of makeup and skin care essentials for every look!"
}: {
  storeName?: string;
  description?: string;
}) {
  const pathname = usePathname();


  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <footer className="bg-stone-100 text-stone-600">
        <div className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-4">
            <h1 className="font-bold text-3xl">{storeName}</h1>
            <p className="text-lg leading-relaxed">
              {description}
            </p>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl font-bold">Navigation</h1>
            <ul className="flex flex-col gap-2">
              <li className="text-xl hover:underline cursor-pointer">Shop</li>
              <li className="text-xl hover:underline cursor-pointer">About</li>
              <li className="text-xl hover:underline cursor-pointer">Features</li>
              <li className="text-xl hover:underline cursor-pointer">Search</li>
              <li className="text-xl hover:underline cursor-pointer">Account</li>
              <li className="text-xl hover:underline cursor-pointer">Cart</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h1 className="font-bold text-3xl">Links</h1>
            <div className="flex flex-col gap-3">
              <a
                href="https://github.com/Esina44"
                className="flex items-center gap-3 text-xl hover:opacity-70 transition-opacity"
              >
                <img
                  src="https://github.githubassets.com/assets/GitHub-Mark-ea2971cee799.png"
                  alt="Github"
                  className="rounded-full w-6 h-6"
                />
                <span>Github</span>
              </a>
              <a
                href="https://www.instagram.com/esina_poon_/"
                className="flex items-center gap-3 text-xl hover:opacity-70 transition-opacity"
              >
                <img
                  className="rounded-full w-6 h-6"
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxBzH8UEnwhZ3xdq-cC4D9_dK4nu_Cjk9p-Q&s"
                  alt="Instagram"
                />
                <span>Instagram</span>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61586386542559"
                className="flex items-center gap-3 text-xl hover:opacity-70 transition-opacity"
              >
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQiXN9xSEe8unzPBEQOeAKXd9Q55efGHGB9BA&s"
                  className="rounded-full w-6 h-6"
                  alt="Facebook"
                />
                <span>Facebook</span>
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="font-black text-3xl">Join our beauty circle</h1>
            <p className="text-lg leading-relaxed">
              Stay glowing! Get the latest makeup tips, product launches, and
              exclusive offers delivered straight to your inbox.
            </p>
            <div className="flex flex-col gap-3 mt-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-stone-200 h-12 rounded-xl px-4 outline-none focus:ring-1 focus:ring-stone-400 transition-all"
              />
              <button className="bg-stone-800 text-white hover:bg-black transition-colors rounded-xl h-12 w-full font-medium cursor-pointer">
                Subscribe Now
              </button>
            </div>
          </div>
        </div>

        <div className="p-10 flex flex-col md:flex-row justify-between items-center border-t gap-3">
          <div className="flex gap-2 flex-wrap justify-center md:justify-start">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Use</a>
            <a href="#sitemap">Sitemap</a>
          </div>
          <div className="text-center">
            © 2025 Esina Rantija. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
