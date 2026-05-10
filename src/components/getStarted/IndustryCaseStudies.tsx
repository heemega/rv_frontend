import React from "react";
import {
  FiArrowRight,
  FiBriefcase,
  FiTrendingUp,
  FiTarget,
} from "react-icons/fi";

type Industry = "asset" | "consulting" | "saas" | null;

const IndustryCaseStudies: React.FC = () => {
  const [activeIndustry, setActiveIndustry] = React.useState<Industry>(null);

  return (
    <div className="bg-white text-gray-900">
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl font-semibold tracking-tight mb-4">
          Industry Use Cases
        </h2>
        <p className="text-lg text-gray-600 max-w-3xl mb-16">
          LeadRep helps B2B sales teams act on real buying signals — timing
          outreach based on context, intent, and change rather than static lead
          lists.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <IndustryCard
            title="Asset Management"
            headline="Signal-based distribution for institutional sales"
            description="Timing LP outreach, mandate cycles, and allocation decisions"
            icon={<FiTrendingUp className="w-6 h-6 text-[#1F93DE]" />}
            onClick={() => setActiveIndustry("asset")}
          />

          <IndustryCard
            title="Consulting"
            headline="Context-driven business development"
            description="Engaging prospects when strategic or operational change occurs"
            icon={<FiBriefcase className="w-6 h-6 text-[#1F93DE]" />}
            onClick={() => setActiveIndustry("consulting")}
          />

          <IndustryCard
            title="SaaS / Fintech"
            headline="Intent-driven revenue acceleration"
            description="Acting on real buying intent instead of static lead lists"
            icon={<FiTarget className="w-6 h-6 text-[#1F93DE]" />}
            onClick={() => setActiveIndustry("saas")}
          />
        </div>
      </section>

      {activeIndustry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6 py-10"
          onClick={() => setActiveIndustry(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[85vh] overflow-y-auto rounded-2xl bg-gray-50 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Case Studies
              </h3>
              <button
                onClick={() => setActiveIndustry(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-white hover:text-gray-700"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-10">
              {activeIndustry === "asset" && <AssetManagementCase />}
              {activeIndustry === "consulting" && <ConsultingCase />}
              {activeIndustry === "saas" && <SaasCase />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IndustryCaseStudies;

function AssetManagementCase() {
  return (
    <>
      <Hero
        pill="Case Study · Asset Management"
        title="How an Institutional Asset Manager Used Signals to Time LP Outreach"
      />

      <Section title="Context">
        <p>
          A mid-sized asset manager offering public and alternative strategies
          to institutional LPs.
        </p>
        <p className="mt-4">
          Distribution relied on long-term relationships where timing and
          relevance were critical.
        </p>
      </Section>

      <Problem
        items={[
          "Static and outdated CRM data",
          "Mandate signals discovered too late",
          "Intuition-driven outreach",
          "Heavy manual research burden",
        ]}
      />

      <SignalMoment
        items={[
          "Investment committee leadership changes",
          "AuM movements and rebalancing",
          "Increased external manager research",
        ]}
      />

      <Usage
        cards={[
          {
            title: "Signal Detection",
            description:
              "Identified institutional events indicating allocation activity.",
          },
          {
            title: "Contextual Outreach",
            description: "Provided concise pre-meeting context.",
          },
          {
            title: "Focused Execution",
            description: "Prioritized high-probability conversations.",
          },
        ]}
      />

      <Examples
        examples={[
          {
            title: "Pension Fund",
            points: [
              "Investment committee changes",
              "Increased manager research",
              "Flagged allocation window",
            ],
          },
          {
            title: "Insurance Asset Owner",
            points: [
              "AuM shifts after rebalancing",
              "Surfaced ahead of mandate cycle",
            ],
          },
        ]}
      />

      <Outcome />
    </>
  );
}

function ConsultingCase() {
  return (
    <>
      <Hero
        pill="Case Study · Consulting"
        title="How a Consulting Firm Used Signals to Engage Clients at the Right Moment"
      />

      <Section title="Context">
        <p>
          A strategy and operations consulting firm serving mid-sized
          enterprises.
        </p>
        <p className="mt-4">
          Business development depended on identifying moments of strategic or
          operational change.
        </p>
      </Section>

      <Problem
        items={[
          "Limited visibility into client change",
          "Late awareness of transformation initiatives",
          "Broad, unfocused outreach",
          "Partner time lost to research",
        ]}
      />

      <SignalMoment
        items={[
          "New executive appointments",
          "Public restructuring announcements",
          "Increased hiring in key functions",
        ]}
      />

      <Usage
        cards={[
          {
            title: "Signal Detection",
            description:
              "Tracked leadership, org, and strategic change signals.",
          },
          {
            title: "Contextual Outreach",
            description: "Anchored outreach in observable change.",
          },
          {
            title: "Focused Execution",
            description: "Reduced outbound while increasing relevance.",
          },
        ]}
      />

      <Examples
        examples={[
          {
            title: "Industrial Group",
            points: [
              "New COO appointment",
              "Operational review announced",
              "Flagged transformation window",
            ],
          },
          {
            title: "Retail Company",
            points: [
              "Rapid hiring in digital roles",
              "E-commerce expansion signals",
            ],
          },
        ]}
      />

      <Outcome />
    </>
  );
}

function SaasCase() {
  return (
    <>
      <Hero
        pill="Case Study · SaaS / Fintech"
        title="How a B2B SaaS Team Acted on Real Buying Intent"
      />

      <Section title="Context">
        <p>
          A B2B SaaS / fintech provider selling into mid-market and enterprise
          teams.
        </p>
        <p className="mt-4">
          Revenue teams struggled to distinguish active buyers from passive
          leads.
        </p>
      </Section>

      <Problem
        items={[
          "Over-reliance on static lead lists",
          "Low signal-to-noise in outbound",
          "Poor timing of sales outreach",
          "Limited insight into account intent",
        ]}
      />

      <SignalMoment
        items={[
          "Increased product comparison activity",
          "New budget ownership signals",
          "Hiring for relevant technical roles",
        ]}
      />

      <Usage
        cards={[
          {
            title: "Signal Detection",
            description: "Identified intent and readiness indicators.",
          },
          {
            title: "Contextual Outreach",
            description: "Equipped reps with buying context.",
          },
          {
            title: "Focused Execution",
            description: "Prioritized in-market accounts.",
          },
        ]}
      />

      <Examples
        examples={[
          {
            title: "Mid-Market SaaS Company",
            points: [
              "Vendor comparison activity",
              "New head of procurement",
            ],
          },
          {
            title: "Fintech Platform",
            points: [
              "API hiring spike",
              "Infrastructure migration signals",
            ],
          },
        ]}
      />

      <Outcome />
    </>
  );
}

function Hero({ pill, title }: { pill: string; title: string }) {
  return (
    <div className="mb-20">
      <span className="inline-block text-sm px-3 py-1 rounded-full bg-[#1F93DE] text-white mb-6">
        {pill}
      </span>
      <h3 className="text-4xl font-semibold tracking-tight">{title}</h3>
    </div>
  );
}

function Problem({ items }: { items: string[] }) {
  return (
    <Section title="The Problem">
      <ul className="list-disc pl-6 space-y-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Section>
  );
}

function SignalMoment({ items }: { items: string[] }) {
  return (
    <Section title="The Signal Moment">
      <ul className="list-disc pl-6 space-y-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Section>
  );
}

function Usage({
  cards,
}: {
  cards: { title: string; description: string }[];
}) {
  return (
    <Section title="How LeadRep Was Used">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <UsageCard
            key={card.title}
            title={card.title}
            description={card.description}
          />
        ))}
      </div>
    </Section>
  );
}

function Examples({
  examples,
}: {
  examples: { title: string; points: string[] }[];
}) {
  return (
    <Section title="Anonymized Signal Examples">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {examples.map((example) => (
          <ExampleCard
            key={example.title}
            title={example.title}
            points={example.points}
          />
        ))}
      </div>
    </Section>
  );
}

function Outcome() {
  return (
    <Section title="Outcome">
      <p>Outbound volume decreased while response quality improved.</p>
      <p className="mt-4">
        Sales conversations became more relevant, informed, and better timed.
      </p>
    </Section>
  );
}

function IndustryCard({
  title,
  headline,
  description,
  icon,
  onClick,
}: {
  title: string;
  headline: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left cursor-pointer border border-gray-200 rounded-xl p-6 hover:border-[#1F93DE] transition"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="font-medium mb-2">{headline}</p>
      <p className="text-gray-600 mb-6">{description}</p>
      <span className="inline-flex items-center gap-2 text-[#1F93DE]">
        See real examples <FiArrowRight className="w-4 h-4" />
      </span>
    </button>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-16">
      <h4 className="text-2xl font-semibold mb-4">{title}</h4>
      <div className="text-gray-700 leading-relaxed">{children}</div>
    </div>
  );
}

function UsageCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h5 className="font-semibold mb-2">{title}</h5>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function ExampleCard({
  title,
  points,
}: {
  title: string;
  points: string[];
}) {
  return (
    <div className="bg-gray-100 rounded-xl p-6">
      <h5 className="font-semibold mb-3">{title}</h5>
      <ul className="list-disc pl-5 space-y-2 text-gray-700">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
  );
}
