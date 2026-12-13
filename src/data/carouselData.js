/**
 * @typedef {Object} CarouselSlide
 * @property {string} image
 * @property {string} alt
 * @property {string} [href]
 * @property {string} [target]
 * @property {"cover"|"contain"} [fit]
 * @property {string} [bgClass]
 * @property {string} [paddingClass]
 * @property {string} [filterCategory]
 */

/**
 * @typedef {Object} CarouselConfig
 * @property {number} [speed]
 * @property {number} [transitionDuration]
 * @property {boolean} [autoplay]
 * @property {boolean} [pauseOnHover]
 * @property {boolean} [loop]
 * @property {boolean} [showArrows]
 * @property {boolean} [showDots]
 * @property {string} [aspectClass]
 * @property {string} [radiusClass]
 * @property {string} [borderClass]
 * @property {string} [bgClass]
 * @property {boolean} [floatAnimation]
 * @property {CarouselSlide[]} slides
 */

/** @type {Record<string, CarouselConfig>} */
export const CAROUSELS = {
  "about-gallery": {
    speed: 3500,
    transitionDuration: 550,
    autoplay: true,
    pauseOnHover: true,
    loop: true,
    showArrows: true,
    showDots: true,
    aspectClass: "aspect-[4/3]",
    radiusClass: "rounded-2xl",
    borderClass: "border-2 border-[#C9A227]/60",
    bgClass: "bg-[#2D0000]",
    floatAnimation: true,
    slides: [
      {
        image: "https://6af8443dc6870dc3d38e4623.imgix.net/sandbox/SENEA.jpeg",
        alt: "Senea Muslim Restaurant Official Logo",
        href: "#home",
        fit: "contain",
        bgClass: "bg-[#FFFFFF]",
        paddingClass: "p-3",
      },
      {
        image: "https://6af8443dc6870dc3d38e4623.imgix.net/Mandi-Chicken1.jpg",
        alt: "Traditional Chicken Mandi served with spiced basmati rice at Senea Muslim Restaurant",
        href: "#menu",
        filterCategory: "Mendi & Tibs",
        fit: "cover",
        bgClass: "bg-[#2D0000]",
      },
      {
        image: "https://6af8443dc6870dc3d38e4623.imgix.net/derek%20tibs.jpg",
        alt: "Crispy seasoned Dereq Tibs beef sautéed with onions and herbs",
        href: "#menu",
        filterCategory: "Mendi & Tibs",
        fit: "cover",
        bgClass: "bg-[#2D0000]",
      },
      {
        image:
          "https://6af8443dc6870dc3d38e4623.imgix.net/Cooked-Ethiopian-beef-served-on-injera-being-eaten-by-hand.webp",
        alt: "Cooked Ethiopian beef served on fresh injera at Senea Muslim Restaurant",
        href: "#menu",
        filterCategory: "Mendi & Tibs",
        fit: "cover",
        bgClass: "bg-[#2D0000]",
      },
      {
        image: "https://6af8443dc6870dc3d38e4623.imgix.net/tibs-recipe-vert-lg.webp",
        alt: "Sizzling house-spiced Tibs platter freshly prepared to order",
        href: "#menu",
        filterCategory: "Mendi & Tibs",
        fit: "cover",
        bgClass: "bg-[#2D0000]",
      },
    ],
  },
};
