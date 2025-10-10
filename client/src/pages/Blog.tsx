import React from "react";
import { Plus, Edit, Trash2, FileText } from "lucide-react";
import { blogService } from "../services/blogService";
import Modal from "../components/Modal";
import { BlogPostForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import InfiniteScrollLoader from "../components/InfiniteScrollLoader";
import { useModal, useCRUD, useInfiniteScroll } from "../hooks";
import type { Post } from "../types";

const Blog = () => {
  const modal = useModal<Post>();
  const [allPosts, setAllPosts] = React.useState<Post[]>([]);
  const [page, setPage] = React.useState(1);
  const [hasMore, setHasMore] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isInitialLoad, setIsInitialLoad] = React.useState(true);

  const POSTS_PER_PAGE = 9;

  // Load initial posts
  React.useEffect(() => {
    const initLoad = async () => {
      await loadPosts(1, true);
    };
    initLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPosts = React.useCallback(
    async (pageNum: number, isInitial: boolean = false) => {
      // Prevent duplicate loading
      if (isInitial && isInitialLoad && allPosts.length > 0) {
        return;
      }
      if (!isInitial && isLoading) {
        return;
      }

      if (isInitial) {
        setIsInitialLoad(true);
      } else {
        setIsLoading(true);
      }

      try {
        const response = await blogService.getPosts({
          page: pageNum,
          limit: POSTS_PER_PAGE,
        });

        if (response.data && Array.isArray(response.data)) {
          const newPosts = response.data;
          if (isInitial) {
            setAllPosts(newPosts);
          } else {
            // Filter out duplicates based on _id
            setAllPosts((prev) => {
              const existingIds = new Set(prev.map((p) => p._id));
              const uniqueNewPosts = newPosts.filter(
                (p) => !existingIds.has(p._id)
              );
              return [...prev, ...uniqueNewPosts];
            });
          }

          setHasMore((response as any).pagination?.hasNextPage || false);
          setPage(pageNum);
        }
      } catch (error) {
        console.error("Error loading posts:", error);
      } finally {
        setIsInitialLoad(false);
        setIsLoading(false);
      }
    },
    [isLoading, isInitialLoad, allPosts.length]
  );

  const refetch = React.useCallback(() => {
    // Clear all state before refetching
    setAllPosts([]);
    setPage(1);
    setHasMore(true);
    setIsLoading(false);
    setIsInitialLoad(true);

    // Use setTimeout to ensure state is cleared before loading
    setTimeout(() => {
      loadPosts(1, true);
    }, 0);
  }, [loadPosts]);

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

  // Infinite scroll hook
  const { loadMoreRef } = useInfiniteScroll({
    hasMore,
    isLoading,
    onLoadMore: () => {
      if (!isLoading && hasMore) {
        loadPosts(page + 1, false);
      }
    },
    threshold: 200,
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
          <p className="text-gray-600 mt-2">
            Create and manage blog posts
            {allPosts.length > 0 && ` • ${allPosts.length} posts loaded`}
          </p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          <Plus size={20} className="inline mr-2" />
          New Post
        </button>
      </div>

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isInitialLoad ? (
          <LoadingSkeleton count={6} type="card" />
        ) : allPosts.length === 0 ? (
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
          <>
            {allPosts.map((post) => (
              <div key={post._id} className="card-hover">
                <h3 className="text-xl font-bold mb-2 line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {post.content}
                </p>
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
            ))}
          </>
        )}
      </div>

      {/* Infinite Scroll Loader */}
      {!isInitialLoad && (
        <div ref={loadMoreRef}>
          <InfiniteScrollLoader isLoading={isLoading} hasMore={hasMore} />
        </div>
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
