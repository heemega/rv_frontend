import React from "react";
import {isTestEnv} from "../utils/env.ts";
import Layout from "../components/Layout.tsx";

const ComingSoon: React.FC = () => (
    <Layout>
        <div className="flex flex-col items-center justify-center h-full py-20 bg-white">
            <h1 className="text-3xl font-bold mb-4 text-[#475367]">Coming Soon</h1>
            <p className="text-lg text-gray-500 mb-8">
                This page is not ready yet. Please check back later!
            </p>
            {
                isTestEnv && (
                    <p className="text-lg text-gray-500 mb-8">
                        This menu is only visible on test
                    </p>
                )

            }
            <span className="text-6xl">🚧</span>
        </div>
    </Layout>
);

export default ComingSoon;
