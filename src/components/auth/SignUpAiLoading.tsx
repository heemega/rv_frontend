import logo from "/leadRep-logo.png";
import { motion } from "framer-motion";

const SignUpAiLoading: React.FC = () => {

  return (
    <div>
      <div className="flex justify-center my-5 relative">
      <motion.img
            src={logo}
            alt="ai loading"
            className="w-32 h-32"
            animate={{ rotate: 360 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        
      </div>
      <p className="text-center my-5">
        Generating profile
        <span className="dot-animation"></span>
      </p>
      <style>{`
        .dot-animation {
          display: inline-block;
        }
        .dot-animation::after {
          content: '';
          display: inline-block;
          animation: dots 3.0s steps(3, end) infinite;
        }
        @keyframes dots {
          0% {
        content: '';
          }
          25% {
        content: '.';
          }
          50% {
        content: '..';
          }
          75% {
        content: '...';
          }
        }
      `}</style>
    </div>
  );
};

export default SignUpAiLoading;
