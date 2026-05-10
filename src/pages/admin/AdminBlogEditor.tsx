import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EditorJS, { OutputData } from "@editorjs/editorjs";
import Header from "@editorjs/header";
import List from "@editorjs/list";
import ImageTool from "@editorjs/image";
import Paragraph from "@editorjs/paragraph";
import Quote from "@editorjs/quote";
import Table from "@editorjs/table";
import Columns from "@aaaalrashd/editorjs-columns";
import editorjsHTML from "editorjs-html";
import {
  createAdminBlog,
  fetchAdminBlogById,
  updateAdminBlog,
  uploadBlogImage,
} from "../../services/blogService";

const AdminBlogEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const [coverUploading, setCoverUploading] = useState(false);
  const [editorUploading, setEditorUploading] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const hasInitializedContent = useRef(false);
  const editorRef = useRef<EditorJS | null>(null);
  const editorHolderRef = useRef<HTMLDivElement | null>(null);
  const editorInitRef = useRef(false);
  const editorHtml = editorjsHTML({
    columns: (block: any) => {
      const columns = block?.data?.blocks || [];
      const html = columns
        .map((columnBlocks: any[]) => {
          const columnHtml = editorjsHTML().parse({ blocks: columnBlocks }).join("");
          return `<div class="blog-column">${columnHtml}</div>`;
        })
        .join("");
      return `<div class="blog-columns">${html}</div>`;
    },
  });

  const stripHtml = (value: string) =>
    value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  const buildEditorData = (value: string): OutputData => {
    try {
      const parsed = JSON.parse(value);
      if (parsed && Array.isArray(parsed.blocks)) {
        return parsed;
      }
    } catch (_error) {
      // ignore non-JSON
    }
    const text = stripHtml(value || "");
    return {
      time: Date.now(),
      blocks: text
        ? [
            {
              type: "paragraph",
              data: { text },
            },
          ]
        : [],
      version: "2.30.0",
    };
  };

  const loadPost = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchAdminBlogById(id);
      setTitle(data.title || "");
      setContent(data.content || "");
      setCoverImage(data.coverImage || "");
      setCoverPreview(data.coverImage || "");
      setIsPublished(Boolean(data.isPublished));
    } catch (error) {
      console.error("Error loading blog", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPost();
  }, [id]);

  useEffect(() => {
    if (!coverPreview.startsWith("blob:")) {
      return;
    }
    return () => {
      URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  const initEditor = () => {
    if (editorInitRef.current) return;
    if (!editorHolderRef.current || loading) return;
    editorInitRef.current = true;
    editorHolderRef.current.innerHTML = "";
    const editor = new EditorJS({
      holder: editorHolderRef.current,
      placeholder: "Write your blog post...",
      tools: {
        header: {
          class: Header as any,
          inlineToolbar: true,
          config: {
            levels: [2, 3, 4],
            defaultLevel: 2,
          },
        },
        list: {
          class: List,
          inlineToolbar: true,
        },
        paragraph: {
          class: Paragraph as any,
          inlineToolbar: true,
          config: {
            preserveBlank: true,
          },
        },
        quote: {
          class: Quote,
          inlineToolbar: true,
        },
        table: {
          class: Table as any,
          inlineToolbar: true,
        },
        image: {
          class: ImageTool,
          config: {
            uploader: {
              uploadByFile: async (file: File) => {
                setEditorUploading(true);
                try {
                  const url = await uploadBlogImage(file);
                  return {
                    success: 1,
                    file: {
                      url,
                    },
                  };
                } catch (error) {
                  console.error("Image upload failed", error);
                  return { success: 0 };
                } finally {
                  setEditorUploading(false);
                }
              },
            },
          },
        },
        columns: {
          class: Columns as any,
          config: {
            tools: {
              header: {
                class: Header,
                inlineToolbar: true,
                config: {
                  levels: [2, 3, 4],
                  defaultLevel: 2,
                },
              },
              paragraph: {
                class: Paragraph,
                inlineToolbar: true,
                config: {
                  preserveBlank: true,
                },
              },
              list: {
                class: List,
                inlineToolbar: true,
              },
              quote: {
                class: Quote,
                inlineToolbar: true,
              },
              table: {
                class: Table,
                inlineToolbar: true,
              },
              image: class ColumnImage extends (ImageTool as any) {
                constructor(args: any) {
                  const uploader = {
                    uploadByFile: async (file: File) => {
                      setEditorUploading(true);
                      try {
                        const url = await uploadBlogImage(file);
                        return {
                          success: 1,
                          file: { url },
                        };
                      } catch (error) {
                        console.error("Image upload failed", error);
                        return { success: 0 };
                      } finally {
                        setEditorUploading(false);
                      }
                    },
                  };
                  const mergedConfig = {
                    ...args?.config,
                    uploader,
                  };
                  super({ ...args, config: mergedConfig });
                }
              },
            },
            defaultType: "paragraph",
          },
        },
      },
    });
    editorRef.current = editor;
  };

  useEffect(() => {
    return () => {
      if (editorRef.current?.destroy) {
        editorRef.current.destroy();
      }
      editorRef.current = null;
      editorInitRef.current = false;
      if (editorHolderRef.current) {
        editorHolderRef.current.innerHTML = "";
      }
    };
  }, []);

  useEffect(() => {
    const setInitialContent = async () => {
      if (!editorRef.current || hasInitializedContent.current) return;
      const data = buildEditorData(content);
      try {
        await editorRef.current.isReady;
        if (editorRef.current?.render) {
          await editorRef.current.render(data);
          hasInitializedContent.current = true;
        }
      } catch (error) {
        console.error("Failed to load editor content", error);
      }
    };
    setInitialContent();
  }, [content]);

  const handleSave = async () => {
    const editorInstance = editorRef.current;
    const savedData = editorInstance ? await editorInstance.save() : null;
    const cleanedData =
      savedData && Array.isArray(savedData.blocks)
        ? {
            ...savedData,
            blocks: savedData.blocks.filter((block: any) => {
              if (block.type !== "paragraph") return true;
              const text = String(block.data?.text || "")
                .replace(/<[^>]*>/g, "")
                .trim();
              return text.length > 0;
            }),
          }
        : savedData;
    const contentHtml = cleanedData
      ? editorHtml.parse(cleanedData).join("")
      : content;
    if (!title.trim() || !contentHtml.trim()) {
      return;
    }
    if (editorUploading || coverUploading) {
      window.alert("Please wait for images to finish uploading.");
      return;
    }
    setSaving(true);
    try {
      if (id) {
        await updateAdminBlog(id, {
          title,
          content: contentHtml,
          coverImage: coverImage || null,
          isPublished,
        });
      } else {
        await createAdminBlog({
          title,
          content: contentHtml,
          coverImage: coverImage || null,
          isPublished,
        });
      }
      navigate("/admin/blogs");
    } catch (error) {
      console.error("Error saving blog", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {id ? "Edit Blog Post" : "Create Blog Post"}
          </h1>
          <p className="text-sm text-gray-500">
            Use the editor below to craft your blog post content.
          </p>
        </div>
        <button
          onClick={handleSave}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          disabled={saving || loading || coverUploading || editorUploading}
          type="button"
        >
          {coverUploading || editorUploading
            ? "Uploading..."
            : saving
            ? "Saving..."
            : "Save"}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10">Loading...</div>
      ) : (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="Blog title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Cover Image (optional)
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const localUrl = URL.createObjectURL(file);
                  setCoverPreview(localUrl);
                  setCoverUploading(true);
                  try {
                    const url = await uploadBlogImage(file);
                    setCoverImage(url);
                  } catch (error) {
                    console.error("Cover image upload failed", error);
                  } finally {
                    setCoverUploading(false);
                  }
                }}
                className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-600 hover:file:bg-blue-100"
              />
              {coverPreview ? (
                <button
                  type="button"
                  onClick={() => {
                    setCoverImage("");
                    setCoverPreview("");
                  }}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove cover
                </button>
              ) : null}
            </div>
            {coverPreview ? (
              <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="h-48 w-full object-cover"
                />
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4"
              id="publish-toggle"
            />
            <label htmlFor="publish-toggle" className="text-sm text-gray-700">
              Publish immediately
            </label>
          </div>

          <div className="rounded-md border border-gray-200 bg-white">
            <div
              ref={(node) => {
                editorHolderRef.current = node;
                if (node) {
                  initEditor();
                }
              }}
              className="px-4 py-3"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBlogEditor;
