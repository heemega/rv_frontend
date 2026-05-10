import React, { useEffect } from "react";
import century from "../../assets/images/partners/century.png";
import futury from "../../assets/images/partners/futury.png";
import kairros from "../../assets/images/partners/kairros.png";
import workpay from "../../assets/images/partners/workpay.png";
import globalBank from "../../assets/images/globalBank.png";
import featherDev from "../../assets/images/featherDev.png";
import futureStudio from "../../assets/images/partners/future-studio.png";
import goodNutrients from "../../assets/images/partners/good-nutrients.png";

interface PartnerLogo {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

interface PartnersProps {
  title?: string;
}

const Partners: React.FC<PartnersProps> = ({ title }) => {
  const partners: PartnerLogo[] = [
    { src: century, alt: "Century", width: 120, height: 40 },
    { src: futury, alt: "Futury", width: 120, height: 40 },
    { src: futureStudio, alt: "futureStudio", width: 120, height: 40 },
    { src: kairros, alt: "Kairros", width: 120, height: 40 },
    { src: goodNutrients, alt: "goodNutrients", width: 120, height: 40 },
    { src: workpay, alt: "Workpay", width: 120, height: 40 },
    { src: globalBank, alt: "globalBank", width: 120, height: 40 },
    { src: featherDev, alt: "Feather Dev", width: 120, height: 40 },
  ];

  // Duplicate the partners array to create seamless looping
  const duplicatedPartners = [...partners, ...partners];

  useEffect(() => {
    const scrollContainer = document.querySelector(
      ".partners-scroll-container"
    );
    if (scrollContainer) {
      let scrollAmount = 0;
      const scrollSpeed = 1; // Adjust speed here (pixels per frame)

      const scroll = () => {
        scrollAmount += scrollSpeed;
        if (scrollAmount >= scrollContainer.scrollWidth / 2) {
          scrollAmount = 0;
        }
        scrollContainer.scrollLeft = scrollAmount;
        requestAnimationFrame(scroll);
      };

      requestAnimationFrame(scroll);
    }
  }, []);

  return (
    <div className="py-6 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          className={`text-center ${
            title ? "font-medium text-base" : "font-bold text-2xl"
          } text-gray-900 mb-8`}
        >
          {title || "Trusted by leading companies"}
        </h2>

        <div className="relative">
          <div className="partners-scroll-container flex overflow-x-hidden">
            {duplicatedPartners.map((partner, index) => (
              <div
                key={`${partner.alt}-${index}`}
                className="flex-shrink-0 mx-8 flex items-center justify-center"
                style={{ width: partner.width, height: partner.height }}
              >
                <img
                  src={partner.src}
                  alt={partner.alt}
                  className="object-contain max-h-12 hover:grayscale-0 transition-all duration-300 hover:scale-105"
                  style={{
                    width: `${partner.width}px`,
                    height: `${partner.height}px`,
                  }}
                />
              </div>
            ))}
          </div>

          {/* Gradient fade effects */}
          {/* <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-gray-50 to-transparent z-10"></div> */}
          {/* <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-gray-50 to-transparent z-10"></div> */}
        </div>
      </div>
    </div>
  );
};

export default Partners;
