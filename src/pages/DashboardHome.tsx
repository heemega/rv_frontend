// import React from "react";
// import { FiSend, FiPaperclip, FiSmile } from "react-icons/fi";
import ChatPanel from "./Chat";
import {useTranslation} from "react-i18next";

/*
  CRMInboxDashboard.tsx
  - Recreates the provided mock in React + TypeScript with TailwindCSS
  - Replace any dummy data or icons as needed
*/

// Quick tag pill
// function Pill({
//   children,
//   tone = "slate",
// }: {
//   children: React.ReactNode;
//   tone?: "slate" | "amber" | "blue" | "red";
// }) {
//   const tones: Record<string, string> = {
//     slate: "bg-slate-100 text-slate-700",
//     amber: "bg-amber-100 text-amber-700",
//     blue: "bg-blue-100 text-blue-700",
//     red: "bg-rose-100 text-rose-700",
//   };
//   return (
//     <span
//       className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
//     >
//       {children}
//     </span>
//   );
// }

// Card shell
// function Card({
//   children,
//   className = "",
// }: {
//   children: React.ReactNode;
//   className?: string;
// }) {
//   return (
//     <div
//       className={`rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 ${className}`}
//     >
//       {children}
//     </div>
//   );
// }

// function QuickAction({
//   title,
//   body,
//   icon,
//   tone,
// }: {
//   title: string;
//   body: string;
//   icon: React.ReactNode;
//   tone: "yellow" | "pink" | "blue" | "green";
// }) {
//   const toneMap: Record<string, string> = {
//     yellow: "text-yellow-600 bg-yellow-50",
//     pink: "text-pink-600 bg-pink-50",
//     blue: "text-sky-600 bg-sky-50",
//     green: "text-emerald-600 bg-emerald-50",
//   };
//   return (
//     <Card className="p-4 flex items-start gap-3">
//       <div
//         className={`h-8 w-8 grid place-items-center rounded-lg ${toneMap[tone]}`}
//       >
//         {icon}
//       </div>
//       <div>
//         <h4 className="font-semibold text-slate-900 text-sm">{title}</h4>
//         <p className="text-xs text-slate-600 mt-1 leading-relaxed">{body}</p>
//       </div>
//     </Card>
//   );
// }

// function Table() {
//   const rows = [
//     {
//       name: "Jennifer Hopkins",
//       source: "Social media",
//       date: "20-Feb 2025",
//       phone: "+91568098123",
//       status: { text: "Pending", tone: "amber" as const },
//     },
//     {
//       name: "Claudia Johns",
//       source: "Social media",
//       date: "14-Apr 2026",
//       phone: "+91568098123",
//       status: { text: "Contacted", tone: "blue" as const },
//     },
//     {
//       name: "Laura Schneider",
//       source: "Social media",
//       date: "11-March 2025",
//       phone: "+91568098123",
//       status: { text: "Closed", tone: "red" as const },
//     },
//   ];
//   return (
//     <Card className="p-4">
//       <h4 className="font-semibold text-slate-900">Lead Pipeline Status</h4>
//       <div className="mt-3 overflow-x-auto">
//         <table className="min-w-full text-sm">
//           <thead className="text-left text-slate-500">
//             <tr>
//               <th className="py-2 pr-4">Client Name</th>
//               <th className="py-2 pr-4">Lead from</th>
//               <th className="py-2 pr-4">Date</th>
//               <th className="py-2 pr-4">Phone</th>
//               <th className="py-2 pr-4">Status</th>
//             </tr>
//           </thead>
//           <tbody className="text-slate-700">
//             {rows.map((r, i) => (
//               <tr key={i} className="border-t border-slate-100">
//                 <td className="py-2 pr-4">{r.name}</td>
//                 <td className="py-2 pr-4">{r.source}</td>
//                 <td className="py-2 pr-4">{r.date}</td>
//                 <td className="py-2 pr-4">{r.phone}</td>
//                 <td className="py-2">
//                   <Pill tone={r.status.tone}>{r.status.text}</Pill>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </Card>
//   );
// }

// function Schedule() {
//   return (
//     <Card className="p-4">
//       <h4 className="font-semibold text-slate-900">Today's Schedule</h4>
//       <ul className="mt-3 space-y-3 text-sm">
//         <li className="flex items-start justify-between">
//           <div>
//             <p className="text-slate-800">Draft updates for leads</p>
//             <p className="text-slate-500 text-xs">Due: in 2 days</p>
//           </div>
//           <div className="-space-x-2 flex">
//             <img
//               className="h-7 w-7 rounded-full border-2 border-white"
//               src="https://i.pravatar.cc/40?img=1"
//             />
//             <img
//               className="h-7 w-7 rounded-full border-2 border-white"
//               src="https://i.pravatar.cc/40?img=2"
//             />
//           </div>
//         </li>
//         <li className="flex items-start justify-between">
//           <div>
//             <p className="text-slate-800">Hold meeting for app</p>
//             <p className="text-slate-500 text-xs">Due: in 2 hour</p>
//           </div>
//           <div className="-space-x-2 flex">
//             <img
//               className="h-7 w-7 rounded-full border-2 border-white"
//               src="https://i.pravatar.cc/40?img=3"
//             />
//             <img
//               className="h-7 w-7 rounded-full border-2 border-white"
//               src="https://i.pravatar.cc/40?img=4"
//             />
//           </div>
//         </li>
//       </ul>
//     </Card>
//   );
// }

// function DonutChart() {
//   // simple static donut
//   return (
//     <Card className="p-4">
//       <h4 className="font-semibold text-slate-900 mb-3">
//         Contact Engagement Categories
//       </h4>
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
//         <svg viewBox="0 0 42 42" className="w-40 h-40 mx-auto">
//           <circle
//             cx="21"
//             cy="21"
//             r="15.915"
//             fill="transparent"
//             stroke="#e5e7eb"
//             strokeWidth="8"
//           />
//           {/* Inactive 40% */}
//           <circle
//             cx="21"
//             cy="21"
//             r="15.915"
//             fill="transparent"
//             stroke="#ef4444"
//             strokeWidth="8"
//             strokeDasharray="40 60"
//             strokeDashoffset="25"
//           />
//           {/* Pending 20% */}
//           <circle
//             cx="21"
//             cy="21"
//             r="15.915"
//             fill="transparent"
//             stroke="#f59e0b"
//             strokeWidth="8"
//             strokeDasharray="20 80"
//             strokeDashoffset="-15"
//           />
//           {/* Active 30% */}
//           <circle
//             cx="21"
//             cy="21"
//             r="15.915"
//             fill="transparent"
//             stroke="#22c55e"
//             strokeWidth="8"
//             strokeDasharray="30 70"
//             strokeDashoffset="-35"
//           />
//           {/* Others 10% */}
//           <circle
//             cx="21"
//             cy="21"
//             r="15.915"
//             fill="transparent"
//             stroke="#3b82f6"
//             strokeWidth="8"
//             strokeDasharray="10 90"
//             strokeDashoffset="-55"
//           />
//         </svg>
//         <ul className="text-sm text-slate-700 space-y-2">
//           <li className="flex items-center gap-2">
//             <span className="h-3 w-3 rounded-full bg-rose-500"></span> Inactive
//             Leads - 40%
//           </li>
//           <li className="flex items-center gap-2">
//             <span className="h-3 w-3 rounded-full bg-amber-500"></span> Pending
//             Response - 20%
//           </li>
//           <li className="flex items-center gap-2">
//             <span className="h-3 w-3 rounded-full bg-emerald-500"></span> Active
//             Contacts - 30%
//           </li>
//           <li className="flex items-center gap-2">
//             <span className="h-3 w-3 rounded-full bg-blue-500"></span> Others -
//             10%
//           </li>
//         </ul>
//       </div>
//     </Card>
//   );
// }

export default function DashboardHome() {
  const { t } = useTranslation();
  const user: any = localStorage.getItem("user");
  const userData = JSON.parse(user);
  const firstName = userData.firstName;
  return (
    <div className="max-h-screen overflow-y-auto bg-slate-50 py-6 px-5 md:px-8">
      <header className="max-w-7xl mx-auto">
        <h4 className="text-2xl md:text-3xl font-semibold text-slate-900">
          <span className="text-teal-600">{t("dashboard.hi")} {firstName},</span> {t("dashboard.how_can_i_help_you_today")}
          <span className="text-amber-500">?</span>
        </h4>
        {/* <p className="mt-1 text-sm text-slate-500 max-w-2xl">
          Use the prompts below to schedule meetings, track leads, send updates,
          and more—all with a single click or request. Let’s make managing your
          workflow effortless!
        </p> */}
      </header>

      <main className="max-w-7xl mx-auto mt-5 space-y-6">
        {/* Chat panel */}
        {/* <Card className="p-4 md:p-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-emerald-600 text-white grid place-items-center font-semibold">
              M
            </div>
            <p className="text-slate-700">Ask Mansa AI for any crm deal</p>
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-3 h-48"></div>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1">
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 px-4 text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                placeholder="Message Mansa Ai"
              />
            </div>
            <button className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 text-slate-500">
              <FiPaperclip />
            </button>
            <button className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 text-slate-500">
              <FiSmile />
            </button>
            <button className="h-12 w-12 grid place-items-center rounded-full bg-emerald-600 text-white shadow">
              <FiSend />
            </button>
          </div>
        </Card> */}
        <ChatPanel />

        {/* Quick actions */}
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction title="Add a New Contact." body="Instantly create a profile for a new lead by entering their name and email" icon={<span className="text-xl">🔐</span>} tone="yellow" />
          <QuickAction title="Draft an Investor Update." body="Generate a professional update with key metrics and progress to send to stakeholders." icon={<span className="text-xl">📄</span>} tone="pink" />
          <QuickAction title="Track My Deals." body="Summarize the status of leads, deals, and follow-ups with actionable insights." icon={<span className="text-xl">📘</span>} tone="blue" />
          <QuickAction title="Send a Broadcast" body="AI creates a message for a specific group (clients, leads, or team members) and schedules it for delivery." icon={<span className="text-xl">🟢</span>} tone="green" />
        </div> */}

        {/* Lower grid */}
        {/*<div className="flex space-x-4">*/}
        {/*  <div className="flex space-x-4 ">*/}
        {/*    <Schedule />*/}
        {/*    <Table />*/}
        {/*  </div>*/}
        {/*  <DonutChart />*/}
        {/*</div>*/}
      </main>
    </div>
  );
}
