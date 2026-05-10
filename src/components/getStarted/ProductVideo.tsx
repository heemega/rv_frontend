import React from "react";

const YOUTUBE_EMBED_URL = "https://www.youtube.com/embed/sC62ahVuwe0";

export const ProductVideo: React.FC = () => {
  return (
    <section className="bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1F93DE]">
            Product Walkthrough
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0E121B] sm:text-4xl lg:text-5xl">
            See LeadRep AI in action
          </h2>
          <p className="mt-4 text-sm leading-6 text-[#525866] sm:text-base sm:leading-7">
            Watch a quick walkthrough of the platform and how the workflow fits
            across research, targeting, and pipeline execution.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.14)] sm:mt-10 lg:mt-12 lg:rounded-[28px]">
          <div className="aspect-video w-full">
            <iframe
              className="h-full w-full"
              src={YOUTUBE_EMBED_URL}
              title="LeadRep AI product walkthrough"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
};
