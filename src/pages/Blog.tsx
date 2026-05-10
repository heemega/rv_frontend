import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSEO } from "../hooks/useSEO";
import Header from "../components/getStarted/Header";
import { Footer } from "../components/getStarted/Footer";
import { fetchPublicBlogs } from "../services/blogService";

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  slug: string;
  coverImage?: string | null;
  publishedAt?: string;
}

export const Blog: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: "LeadRep AI Blog - Sales Automation & Lead Generation Insights",
    description:
      "Stay updated with the latest trends in AI-powered sales automation, lead generation strategies, and CRM best practices. Expert insights from LeadRep AI.",
    keywords:
      "sales automation blog, lead generation tips, CRM insights, B2B sales strategies, AI sales tools",
    canonicalUrl: "https://leadrep.ai/blog",
    structuredData: {
      type: "Article",
      data: {
        title: "LeadRep AI Blog",
        description: "Expert insights on sales automation and lead generation",
      },
    },
  });

  useEffect(() => {
    const loadPosts = async () => {
      setLoading(true);
      try {
        const data = await fetchPublicBlogs();
        setPosts(data);
      } catch (error) {
        console.error("Error loading blog posts", error);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  return (
    <>
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          Sales Automation Insights
        </h1>
        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl shadow-md overflow-hidden"
              >
                {post.coverImage ? (
                  <div className="h-48 w-full overflow-hidden">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-6">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="hover:text-blue-600"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-gray-600 mb-4">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString()
                        : ""}
                    </span>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Read more
                    </Link>
                  </div>
                </div>
              </article>
            ))}
            {!posts.length && (
              <div className="text-gray-500">No blog posts yet.</div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};
