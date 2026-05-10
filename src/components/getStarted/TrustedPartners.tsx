import { useEffect, useRef, useState } from "react";
import Partners from "../home/Partners";
import { RiSendPlane2Fill } from "react-icons/ri";
import { FiSearch } from "react-icons/fi";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import { IoNotificationsOutline } from "react-icons/io5";
import { IoMdGlobe } from "react-icons/io";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logo from "/leadRep-logo.png";
import { pushToDataLayer } from "../../utils/gtm.ts";
// import partnersDash from "../../assets/images/partnersDash.png";
// import { Link } from "react-router-dom";

const WEBSITE_REGEX =
  /\b((?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]{2,})(?:\/[^\s]*)?)\b/i;

export const TrustedPartners: React.FC = () => {
  const placeholders = [
    "Type here: Hi, I am Jane Doe working with LeadRep https://leadrep.ai, I am a sales rep currently in Germany",
    "Type here: I am John Doe the CEO of LeadRep AI in Germany https://leadrep.ai",
    "Type here: I am Sarah Doe, my company name is LeadRep AI, I don't have a website and my target customers are in Germany",
  ];
  const [loading, setLoading] = useState(false);
  const [websiteHint, setWebsiteHint] = useState("");
  const navigate = useNavigate();
  const [displayedText, setDisplayedText] = useState("");
  const [userInput, setUserInput] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">(
    "typing",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [counts, setCounts] = useState({
    leads: 1,
    companies: 1,
    signals: 1,
    countries: 1,
  });
  const animationRef = useRef<ReturnType<typeof window.setTimeout> | null>(null);
  const countAnimationRef = useRef<number | null>(null);
  const statCards = [
    {
      icon: <FiSearch className="text-3xl text-black" />,
      iconText: "Search",
      title: `${counts.leads} `,
      ext: "Million+",
      subtitle: "Leads",
    },
    {
      icon: <HiOutlineOfficeBuilding className="text-3xl text-black" />,
      iconText: "Access",
      title: `${counts.companies} `,
      ext: "Million+",
      subtitle: "Companies",
    },
    {
      icon: <IoNotificationsOutline className="text-3xl text-black" />,
      iconText: "Receive",
      title: `${counts.signals}`,
      ext: "+",
      subtitle: "Signals per lead",
    },
    {
      icon: <IoMdGlobe className="text-3xl text-black" />,
      iconText: "Reach",
      title: `${counts.countries}`,
      ext: "",
      subtitle: "Countries",
    },
  ];
  const currentTextRef = useRef(placeholders[0]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const normalizeWebsite = (value: string): string | null => {
    const sanitizedValue = value.trim().replace(/[),.;!?]+$/, "");
    if (!sanitizedValue) {
      return null;
    }
    const withProtocol = /^https?:\/\//i.test(sanitizedValue)
      ? sanitizedValue
      : `https://${sanitizedValue}`;
    try {
      const parsedUrl = new URL(withProtocol);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return null;
      }
      if (!parsedUrl.hostname.includes(".")) {
        return null;
      }
      const path = parsedUrl.pathname === "/" ? "" : parsedUrl.pathname;
      return `${parsedUrl.protocol}//${parsedUrl.hostname}${path}${parsedUrl.search}${parsedUrl.hash}`;
    } catch {
      return null;
    }
  };

  const extractWebsiteFromInput = (input: string): string | null => {
    const match = input.match(WEBSITE_REGEX);
    if (!match?.[1]) {
      return null;
    }
    return normalizeWebsite(match[1]);
  };

  const isWebsiteReachable = async (website: string): Promise<boolean> => {
    const runProbe = async (url: string): Promise<boolean> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5000);
      try {
        await fetch(url, {
          method: "GET",
          mode: "no-cors",
          redirect: "follow",
          signal: controller.signal,
        });
        return true;
      } catch {
        return false;
      } finally {
        window.clearTimeout(timeoutId);
      }
    };

    if (await runProbe(website)) {
      return true;
    }

    if (website.startsWith("https://")) {
      return runProbe(`http://${website.slice("https://".length)}`);
    }
    return false;
  };

  const handleSend = async () => {
    try {
      setWebsiteHint("");
      const websiteFromPrompt = extractWebsiteFromInput(userInput);
      if (!websiteFromPrompt) {
        setWebsiteHint(
          "Missing Website! please include your website or a similar website ",
        );
        return;
      }

      setLoading(true);
      const websiteExists = await isWebsiteReachable(websiteFromPrompt);
      if (!websiteExists) {
        setWebsiteHint(
          "We couldn't verify that website yet. Please check the URL and try again.",
        );
        setLoading(false);
        return;
      }

      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/ai/new`,
        {
          keyword: userInput,
          website: websiteFromPrompt,
        },
      );
      pushToDataLayer("prompt_sent", { prompt: userInput });
      if (response.data?.data) {
        const website = normalizeWebsite(
          response.data?.data?.user?.website ?? "",
        );
        if (!website) {
          setWebsiteHint(
            "Missing Website! please include your website or a similar website ",
          );
          setLoading(false);
          return;
        }
        response.data.data.user.website = website;
        // Pass the API data to /sign-up
        navigate("/sign-up", {
          state: { signUpData: response.data.data },
        });
      } else {
        setLoading(false);
      }
    } catch (error: any) {
      if (
        error.message.includes("ERR_CONNECTION_REFUSED") ||
        error.message.includes("Network Error")
      ) {
        setErrorMessage("Network Error");
      }
      setLoading(false);
      // Swal.fire()
    }
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Prevent newline
      handleSend();
    }
  };
  useEffect(() => {
    currentTextRef.current = placeholders[currentIndex];
  }, [currentIndex]);

  useEffect(() => {
    const animate = () => {
      const currentText = currentTextRef.current;
      let delay = 100;

      if (phase === "typing") {
        // Typing phase - use callback to get latest state
        setDisplayedText((prev) => {
          const newText = currentText.slice(0, prev.length + 1);
          if (newText.length === currentText.length) {
            setPhase("pausing");
            delay = 1200;
          }
          return newText;
        });
      } else if (phase === "pausing") {
        // Pause at full text
        setPhase("deleting");
        delay = 100;
      } else if (phase === "deleting") {
        // Deleting phase - use callback to get latest state
        setDisplayedText((prev) => {
          const newText = prev.slice(0, prev.length - 1);
          if (newText.length === 0) {
            setCurrentIndex(
              (prevIndex) => (prevIndex + 1) % placeholders.length,
            );
            setPhase("typing");
            delay = 800; // Longer pause before starting next text
          }
          return newText;
        });
        delay = 30; // Faster deletion
      }

      animationRef.current = setTimeout(animate, delay);
    };

    animationRef.current = setTimeout(animate, 100);

    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, [phase]);
  useEffect(() => {
    const duration = 2200;
    const targets = {
      leads: 200,
      companies: 50,
      signals: 20,
      countries: 190,
    };
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setCounts({
        leads: Math.max(1, Math.round(targets.leads * progress)),
        companies: Math.max(1, Math.round(targets.companies * progress)),
        signals: Math.max(1, Math.round(targets.signals * progress)),
        countries: Math.max(1, Math.round(targets.countries * progress)),
      });
      if (progress < 1) {
        countAnimationRef.current = requestAnimationFrame(step);
      }
    };

    countAnimationRef.current = requestAnimationFrame(step);

    return () => {
      if (countAnimationRef.current) {
        cancelAnimationFrame(countAnimationRef.current);
      }
    };
  }, []);
  if (loading) {
    return (
      <div className="flex h-screen justify-center items-center bg-white">
        <motion.img
          src={logo}
          alt="ai loading"
          className="w-64 h-64"
          animate={{ rotate: 360 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
    );
  }
  return (
    <div
      id="trusted-partners"
      className="min-h-screen flex flex-col bg-linear-to-b from-white/95 to-[#1F93DE]/50"
    >
      {/* begin intro div */}
      <div className="p-4 sm:p-6 md:p-8 lg:p-12 flex-shrink-0">
        <div className="py-8 sm:py-10 md:py-12 lg:py-16 px-6 sm:px-8 md:px-10 lg:px-12 rounded-xl lg:rounded-2xl">
          <div className="flex flex-col items-center">
            <h4 className="font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight tracking-tight text-[#0E121B] text-center w-full md:w-10/12 lg:w-1/2 px-4">
              Sales{" "}
              <span className="bg-gradient-to-br from-[#1F93DE] to-[#18BFD1] text-transparent bg-clip-text">
                Intelligence
              </span>{" "}
              For Finance
            </h4>
            <span className="block font-normal text-sm sm:text-base leading-5 sm:leading-6 text-[#525866] text-center mt-4 w-full md:w-10/12 lg:w-[45%] px-4">
              LeadRep AI finds the leads. Your reps seal the deals
            </span>
          </div>
        </div>
      </div>
      {/* end intro div */}
      <div className="relative ">
        <div className="px-8 flex justify-center mb-2">
          {/* <div
            className="w-4/5 relative overflow-hidden"
            style={{ height: "75%" }}
          >
            <img
              src={partnersDash}
              alt="partners-Dash"
              className="w-full"
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 0%, black 60%, transparent 75%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 0%, black 60%, transparent 75%)",
              }}
            />
          </div> */}

          <div className="relative w-full max-w-4xl">
            <textarea
              ref={textareaRef}
              value={userInput}
              onChange={(e) => {
                setUserInput(e.target.value);
                if (websiteHint) {
                  setWebsiteHint("");
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder={displayedText || " "}
              rows={3}
              className="w-full resize-none rounded-2xl border border-gray-200 bg-white p-4 pr-12 text-sm md:text-xl text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {/* Send button */}
            <button
              type="button"
              onClick={handleSend}
              className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition"
            >
              <RiSendPlane2Fill />
            </button>
          </div>
        </div>
        {websiteHint ? (
          <div className="px-8 flex justify-center mb-2">
            <div className="max-w-4xl rounded-xl px-3 py-2 sm:px-4 sm:py-3">
              <p className="text-sm sm:text-sm font-medium text-red-500">
                {websiteHint} || {errorMessage}
              </p>
            </div>
          </div>
        ) : null}
        <div className="px-6 sm:px-8 md:px-10 lg:px-12">
          <div className="mx-auto w-full max-w-5xl grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
            {statCards.map((card) => (
              <div
                key={`${card.title}-${card.subtitle}`}
                className="rounded-2xl border border-white/40 bg-transparent p-2 md:p-6 shadow-sm backdrop-blur h-full flex flex-col justify-center"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl">
                      {card.icon}
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-black">
                      {card.iconText}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-end justify-center gap-1 font-semibold text-[#0E121B] leading-none tracking-tight">
                      <span className="text-5xl sm:text-4xl lg:text-5xl text-[#1F93DE]">
                        {card.title}
                      </span>
                      {card.ext ? (
                        <span className="text-sm sm:text-base lg:text-lg">
                          {card.ext}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 text-xs sm:text-sm text-black">
                      {card.subtitle}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="">
          <Partners title="Trusted by leading companies" />
        </div>
      </div>
    </div>
  );
};
