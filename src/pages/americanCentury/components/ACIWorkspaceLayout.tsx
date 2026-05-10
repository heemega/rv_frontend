import { ReactNode } from "react";
import Sidebar from "../../../components/Sidebar";
import { Header } from "../../../components/Header";
import { ACISubNav } from "./ACISubNav";

export function ACIWorkspaceLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen">
            <div><Sidebar /></div>
            <div className="flex flex-col flex-grow bg-[#E4E7EC] overflow-hidden">
                <Header />
                <ACISubNav />
                <div className="flex-grow p-3 overflow-hidden">
                    <div className="bg-white rounded-2xl h-full flex flex-col">{children}</div>
                </div>
            </div>
        </div>
    );
}