import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
});

const getBaseUrl = () =>
  String(import.meta.env.VITE_BASE_URL || "").replace(/\/$/, "");

const normalizeContent = (html: string) => {
  if (!html) return html;
  const baseUrl = getBaseUrl();
  return html.replace(
    /src=(["'])(\/uploads\/[^"']+)\1/g,
    (_match: string, quote: string, path: string) =>
      `src=${quote}${baseUrl}${path}${quote}`
  );
};

const normalizeCover = (coverImage?: string | null) => {
  if (!coverImage) return coverImage;
  const baseUrl = getBaseUrl();
  return coverImage.startsWith("http") ? coverImage : `${baseUrl}${coverImage}`;
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchPublicBlogs = async () => {
  const response = await api.get("/blogs");
  const data = response.data?.data || [];
  return data.map((post: any) => ({
    ...post,
    coverImage: normalizeCover(post.coverImage),
  }));
};

export const fetchBlogBySlug = async (slug: string) => {
  const response = await api.get(`/blogs/${slug}`);
  const post = response.data?.data;
  if (!post) return post;
  return {
    ...post,
    coverImage: normalizeCover(post.coverImage),
    content: normalizeContent(post.content),
  };
};

export const fetchAdminBlogs = async () => {
  const response = await api.get("/admin/blogs", {
    headers: getAuthHeaders(),
  });
  return response.data?.data || [];
};

export const fetchAdminBlogById = async (id: string) => {
  const response = await api.get(`/admin/blogs/${id}`, {
    headers: getAuthHeaders(),
  });
  const post = response.data?.data;
  if (!post) return post;
  return {
    ...post,
    coverImage: normalizeCover(post.coverImage),
    content: normalizeContent(post.content),
  };
};

export const createAdminBlog = async (payload: {
  title: string;
  content: string;
  coverImage?: string | null;
  isPublished?: boolean;
}) => {
  const response = await api.post("/admin/blogs", payload, {
    headers: getAuthHeaders(),
  });
  return response.data?.data;
};

export const updateAdminBlog = async (
  id: string,
  payload: {
    title?: string;
    content?: string;
    coverImage?: string | null;
    isPublished?: boolean;
    slug?: string;
  }
) => {
  const response = await api.put(`/admin/blogs/${id}`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data?.data;
};

export const deleteAdminBlog = async (id: string) => {
  const response = await api.delete(`/admin/blogs/${id}`, {
    headers: getAuthHeaders(),
  });
  return response.data?.data;
};

export const uploadBlogImage = async (file: File) => {
  const formData = new FormData();
  formData.append("image", file);
  const response = await api.post("/admin/blogs/uploads", formData, {
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "multipart/form-data",
    },
  });
  const url = response.data?.data?.url as string;
  if (!url) {
    return "";
  }
  if (url.startsWith("http")) {
    return url;
  }
  const baseUrl = getBaseUrl();
  return `${baseUrl}${url}`;
};
