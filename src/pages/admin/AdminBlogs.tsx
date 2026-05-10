import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteAdminBlog,
  fetchAdminBlogs,
} from "../../services/blogService";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  isPublished?: boolean;
  publishedAt?: string;
  createdAt?: string;
};

const AdminBlogs = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBlogs = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminBlogs();
      setBlogs(data);
    } catch (error) {
      console.error("Error loading blogs", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this blog post?");
    if (!confirmed) return;
    try {
      await deleteAdminBlog(id);
      await loadBlogs();
    } catch (error) {
      console.error("Error deleting blog", error);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Blog Posts</h1>
        <Link
          to="/admin/blogs/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          New Post
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-10">Loading...</div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Published
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {blogs.map((blog) => (
                  <tr key={blog.id}>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="font-medium">{blog.title}</div>
                      <div className="text-xs text-gray-400">{blog.slug}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {blog.isPublished ? "Published" : "Draft"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {blog.publishedAt
                        ? new Date(blog.publishedAt).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-right space-x-3">
                      <Link
                        to={`/admin/blogs/${blog.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(blog.id)}
                        className="text-red-600 hover:text-red-800"
                        type="button"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!blogs.length && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-center text-gray-500"
                    >
                      No blog posts yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBlogs;
