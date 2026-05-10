import Button from "../reusables/Button";
import React, { JSX } from "react";
import { Carousel } from "react-responsive-3d-carousel";
import "react-responsive-3d-carousel/dist/styles.css";
import carousel1 from "../../assets/images/carousel1.png";
import carousel3 from "../../assets/images/carousel3.png";
import carousel4 from "../../assets/images/carousel4.png";
import carousel5 from "../../assets/images/carousel5.png";
import carousel6 from "../../assets/images/carousel6.png";
import { useNavigate } from "react-router-dom";

const items: JSX.Element[] = [
  <div key="carousel1">
    <img
      src={carousel1}
      alt="Image 1"
      className="object-contain w-full h-full"
    />
  </div>,
  <div key="carousel3">
    <img
      src={carousel3}
      alt="Image 3"
      className="object-contain w-full h-full"
    />
  </div>,
  <div key="carousel4">
    <img
      src={carousel4}
      alt="Image 4"
      className="object-contain w-full h-full"
    />
  </div>,
  <div key="carousel5">
    <img
      src={carousel5}
      alt="Image 5"
      className="object-contain w-full h-full"
    />
  </div>,
  <div key="carousel6">
    <img
      src={carousel6}
      alt="Image 6"
      className="object-contain w-full h-full"
    />
  </div>,
];

const Intro: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="my-10 px-4">
      {/* Heading Section */}
      <div className="flex justify-center">
        <div className="w-full sm:w-3/5">
          <div className="flex justify-center">
            <h2 className="text-2xl sm:text-4xl md:text-6xl text-center">
              <span className="bg-gradient-to-br from-[#028487] to-[#dd900d] text-transparent bg-clip-text">
                Artificial
              </span>{" "}
              CRM Intelligence
            </h2>
          </div>
          <div className="flex justify-center mt-5">
            <p className="w-full sm:w-2/3 text-center text-xs sm:text-sm md:text-base">
              Spend less time managing contacts and more time growing your
              business. Let AI handle your follow-ups, scheduling, and updates
              effortlessly.
            </p>
          </div>
        </div>
      </div>

      {/* Carousel Section */}
      <div className="py-5 px-2">
        <Carousel
          items={items}
          startIndex={0}
          // onChange={(currentIndex: number) => console.log(currentIndex)}
          boxShadow="none"
          defaultOption={{
            numOfSlides: window.innerWidth < 640 ? "auto" : 3, // Adjust slides for mobile
          }}
          showStatus={false}
          showIndicators={false}
        />
      </div>

      {/* Button Section */}
      <div className="w-full my-5 flex justify-center">
        <div className="">
          <Button
            title={"Create Your Ideal Customer Profile"}
            onClick={() => navigate("/signup")}
          />
        </div>
      </div>
    </div>
  );
};

export default Intro;
