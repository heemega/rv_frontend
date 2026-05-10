import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/getStarted/Header";
import { Footer } from "../components/getStarted/Footer";
import { fetchBlogBySlug } from "../services/blogService";

type BlogPost = {
  title: string;
  content: string;
  coverImage?: string | null;
  publishedAt?: string;
  createdAt?: string;
};

const BlogPost = () => {
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPost = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const data = await fetchBlogBySlug(slug);
        setPost(data);
      } catch (error) {
        console.error("Error loading blog post", error);
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [slug]);

  return (
    <>
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : post ? (
          <article className="bg-white rounded-xl shadow-md overflow-hidden">
            {post.coverImage ? (
              <div className="h-64 w-full overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
            <div className="p-6 md:p-10">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                {post.title}
              </h1>
              <div className="text-sm text-gray-500 mb-6">
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString()
                  : post.createdAt
                  ? new Date(post.createdAt).toLocaleDateString()
                  : ""}
              </div>
              <div
                className="prose max-w-none prose-img:rounded-lg"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </div>
          </article>
        ) : (
          <div className="text-center text-gray-500">Post not found.</div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default BlogPost;
