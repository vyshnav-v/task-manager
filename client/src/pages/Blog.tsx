import React from "react";
import { Plus, Edit, Trash2, FileText } from "lucide-react";
import { blogService } from "../services/blogService";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";
import { BlogPostForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { useModal, useFetch, useCRUD, usePagination } from "../hooks";
import type { Post } from "../types";

const Blog = () => {
  const modal = useModal<Post>();
  const pagination = usePagination({ initialPage: 1, pageSize: 9 });

  const {
    data: posts,
    isLoading,
    refetch,
  } = useFetch<Post[]>({
    fetchFn: () =>
      blogService.getPosts({
        page: pagination.currentPage,
        limit: pagination.pageSize,
      }),
    dependencies: [pagination.currentPage],
  });

  // Update pagination count when posts data changes
  React.useEffect(() => {
    if (posts) {
      if (posts.length === pagination.pageSize) {
        // There might be more pages
        pagination.setTotalPages(pagination.currentPage + 1);
      } else {
        // This is the last page
        const actualTotal =
          (pagination.currentPage - 1) * pagination.pageSize + posts.length;
        pagination.updateTotalCount(actualTotal);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts]);

  const crud = useCRUD<Post>({
    createFn: (data) => blogService.createPost(data as any),
    updateFn: (id, data) => blogService.updatePost(id, data as any),
    deleteFn: blogService.deletePost,
    onSuccess: refetch,
    messages: {
      createSuccess: "Post created successfully!",
      updateSuccess: "Post updated successfully!",
      deleteSuccess: "Post deleted successfully!",
    },
  });

  const handleOpenModal = (post?: Post) => {
    modal.open(post);
  };

  const handleSubmit = async (e: React.FormEvent, formData: any) => {
    e.preventDefault();

    if (!formData.title || !formData.content) {
      return;
    }

    if (modal.editingItem) {
      await crud.update(modal.editingItem._id, formData);
    } else {
      await crud.create(formData);
    }
    modal.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blog</h1>
          <p className="text-gray-600 mt-2">Create and manage blog posts</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          <Plus size={20} className="inline mr-2" />
          New Post
        </button>
      </div>

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <LoadingSkeleton count={6} type="card" />
        ) : !posts || posts.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No posts yet"
            description="Create your first blog post to get started"
            action={{
              label: "Create Post",
              onClick: () => handleOpenModal(),
            }}
          />
        ) : (
          posts.map((post) => (
            <div key={post._id} className="card-hover">
              <h3 className="text-xl font-bold mb-2 line-clamp-2">
                {post.title}
              </h3>
              <p className="text-gray-600 mb-4 line-clamp-3">{post.content}</p>
              <div className="text-sm text-gray-500 mb-4">
                By {post.author?.username || "Unknown"} •{" "}
                {new Date(post.createdAt).toLocaleDateString()}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenModal(post)}
                  className="btn-secondary text-sm flex-1"
                >
                  <Edit size={16} className="inline mr-1" />
                  Edit
                </button>
                <button
                  onClick={() => crud.remove(post._id)}
                  className="btn-danger text-sm"
                  disabled={crud.isDeleting}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={pagination.goToPage}
          isLoading={isLoading}
        />
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={modal.isEditing ? "Edit Post" : "Create New Post"}
        size="lg"
      >
        <BlogFormWrapper
          post={modal.editingItem}
          onSubmit={handleSubmit}
          onCancel={modal.close}
          isSubmitting={crud.isLoading}
        />
      </Modal>
    </div>
  );
};

// Wrapper component to handle form state
const BlogFormWrapper = ({
  post,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  post: Post | null;
  onSubmit: (e: React.FormEvent, formData: any) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) => {
  const [formData, setFormData] = React.useState({
    title: post?.title || "",
    content: post?.content || "",
  });

  React.useEffect(() => {
    if (post) {
      setFormData({
        title: post.title,
        content: post.content,
      });
    }
  }, [post]);

  const handleFormChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <BlogPostForm
      formData={formData}
      isEditing={!!post}
      isSubmitting={isSubmitting}
      onChange={handleFormChange}
      onSubmit={(e) => onSubmit(e, formData)}
      onCancel={onCancel}
    />
  );
};

export default Blog;
