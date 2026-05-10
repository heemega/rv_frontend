import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import React from "react";
import interactiveImage from "../../assets/images/InteractiveImage.png";
import interact1 from "../../assets/images/interactive1.png";
import interact2 from "../../assets/images/interactive2.png";
import interact3 from "../../assets/images/interactive3.png";
import interact4 from "../../assets/images/interactive4.png";
import Button from "../reusables/Button";

const Interactive: React.FC = () => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
  };

  const images = [interact1, interact2, interact3, interact4];

  return (
    <div className="my-10 mx-4 sm:mx-10">
      {/* Heading Section */}
      <div className="flex justify-center mb-6 sm:mb-10">
        <div className="w-full sm:w-3/5 text-center">
          <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold">
            <span className="text-[#028487]">LeadRep</span>: Interactive CRM
          </h2>
        </div>
      </div>

      {/* Image Carousel (Mobile) */}
      <div className="sm:hidden">
        <Slider {...settings}>
          {images.map((image, index) => (
            <div key={index} className="px-2">
              <img
                src={image}
                alt={`interact${index + 1}`}
                className="w-full h-auto object-contain"
              />
            </div>
          ))}
        </Slider>
      </div>

      {/* Image Grid (Desktop) */}
      <div
        style={{ backgroundImage: `url(${interactiveImage})` }}
        className="hidden sm:block w-full bg-cover bg-center p-4 sm:p-10 rounded-3xl"
      >
        <div className="w-full flex flex-row justify-between items-center space-x-4">
          {/* Left Column */}
          <div className="flex flex-col space-y-4 w-1/2">
            <img
              src={interact1}
              alt="interact1"
              className="w-full h-96 object-contain"
            />
            <img
              src={interact2}
              alt="interact2"
              className="w-full h-96 object-contain"
            />
          </div>

          {/* Right Column */}
          <div className="flex flex-col space-y-4 w-1/2">
            <img
              src={interact3}
              alt="interact3"
              className="w-full h-96 object-contain"
            />
            <img
              src={interact4}
              alt="interact4"
              className="w-full h-96 object-contain"
            />
          </div>
        </div>
      </div>

      {/* Button Section */}
      <div className="flex justify-center mt-6 sm:mt-10 w-full">
        <div className="w-1/5">
          <Button title={"Try for Free"} />
        </div>
      </div>
    </div>
  );
};

export default Interactive;
