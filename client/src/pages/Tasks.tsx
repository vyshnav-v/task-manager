import React from "react";
import { Plus, Trash2, Edit, CheckCircle } from "lucide-react";
import { useTaskStore } from "../stores/taskStore";
import { useCategoryStore } from "../stores/categoryStore";
import AutocompleteSearch from "../components/AutocompleteSearch";
import Modal from "../components/Modal";
import { TaskForm, CategoryForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { useModal } from "../hooks";
import { PRIORITY_COLORS, STATUS_COLORS } from "../constants";
import type { Task } from "../types";

const Tasks = () => {
  const taskModal = useModal<Task>();
  const categoryModal = useModal();
  const [searchQuery, setSearchQuery] = React.useState("");

  const { tasks, fetchTasks, createTask, updateTask, deleteTask, isLoading } =
    useTaskStore();
  const {
    categories,
    fetchCategories,
    createCategory,
    isLoading: categoriesLoading,
  } = useCategoryStore();

  React.useEffect(() => {
    fetchTasks();
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenTaskModal = (task?: Task) => {
    taskModal.open(task);
  };

  const handleOpenCategoryModal = () => {
    categoryModal.open();
  };

  const getTaskSuggestions = async (query: string): Promise<string[]> => {
    const filtered = tasks
      .filter((task) => task.title.toLowerCase().includes(query.toLowerCase()))
      .map((task) => task.title)
      .slice(0, 5);
    return filtered;
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const filteredTasks = searchQuery
    ? tasks.filter((task) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tasks;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-600 mt-2">
            Manage your tasks with categories
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleOpenCategoryModal} className="btn-secondary">
            <Plus size={20} className="inline mr-2" />
            New Category
          </button>
          <button onClick={() => handleOpenTaskModal()} className="btn-primary">
            <Plus size={20} className="inline mr-2" />
            New Task
          </button>
        </div>
      </div>

      {/* Search Bar with Autocomplete */}
      <div className="card">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search Tasks
        </label>
        <AutocompleteSearch
          placeholder="Search tasks by title..."
          onSearch={handleSearch}
          getSuggestions={getTaskSuggestions}
          onSelect={setSearchQuery}
        />
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-3">Categories</h2>
          {categoriesLoading ? (
            <div className="text-gray-500">Loading categories...</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <span
                  key={cat._id}
                  className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <LoadingSkeleton count={6} type="card" />
        ) : filteredTasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle}
            title={
              searchQuery
                ? `No tasks found for "${searchQuery}"`
                : "No tasks yet"
            }
            description={
              searchQuery
                ? "Try a different search term"
                : "Create your first task to get started"
            }
            action={
              !searchQuery
                ? {
                    label: "Create Task",
                    onClick: () => handleOpenTaskModal(),
                  }
                : undefined
            }
          />
        ) : (
          filteredTasks.map((task) => (
            <div key={task._id} className="card-hover">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {task.title}
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenTaskModal(task)}
                    className="text-gray-400 hover:text-primary-600"
                    title="Edit task"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => deleteTask(task._id)}
                    className="text-gray-400 hover:text-red-600"
                    title="Delete task"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-3">{task.description}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    PRIORITY_COLORS[task.priority]
                  }`}
                >
                  {task.priority}
                </span>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    STATUS_COLORS[task.status]
                  }`}
                >
                  {task.status}
                </span>
              </div>
              {task.category && (
                <div className="text-sm text-gray-500">
                  Category:{" "}
                  <span className="font-medium">{task.category.name}</span>
                </div>
              )}
              {task.dueDate && (
                <div className="text-sm text-gray-500 mt-1">
                  Due: {new Date(task.dueDate).toLocaleDateString()}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Task Modal */}
      <Modal
        isOpen={taskModal.isOpen}
        onClose={taskModal.close}
        title={taskModal.isEditing ? "Edit Task" : "Create New Task"}
        size="md"
      >
        <TaskFormWrapper
          task={taskModal.editingItem}
          categories={categories}
          onSubmit={async (formData) => {
            if (taskModal.editingItem) {
              await updateTask(taskModal.editingItem._id, formData);
            } else {
              await createTask(formData);
            }
            taskModal.close();
          }}
          onCancel={taskModal.close}
        />
      </Modal>

      {/* Category Modal */}
      <Modal
        isOpen={categoryModal.isOpen}
        onClose={categoryModal.close}
        title="Create New Category"
        size="md"
      >
        <CategoryFormWrapper
          onSubmit={async (formData) => {
            await createCategory(formData);
            categoryModal.close();
          }}
          onCancel={categoryModal.close}
        />
      </Modal>
    </div>
  );
};

// Task Form Wrapper
const TaskFormWrapper = ({
  task,
  categories,
  onSubmit,
  onCancel,
}: {
  task: Task | null;
  categories: any[];
  onSubmit: (formData: any) => Promise<void>;
  onCancel: () => void;
}) => {
  const [formData, setFormData] = React.useState({
    title: task?.title || "",
    description: task?.description || "",
    category: task?.category?._id || "",
    status: task?.status || ("pending" as const),
    priority: task?.priority || ("medium" as const),
    dueDate: task?.dueDate ? task.dueDate.split("T")[0] : "",
  });

  React.useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || "",
        category: task.category?._id || "",
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      });
    }
  }, [task]);

  const handleFormChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    await onSubmit(formData);
  };

  return (
    <TaskForm
      formData={formData}
      categories={categories}
      isEditing={!!task}
      onChange={handleFormChange}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    />
  );
};

// Category Form Wrapper
const CategoryFormWrapper = ({
  onSubmit,
  onCancel,
}: {
  onSubmit: (formData: any) => Promise<void>;
  onCancel: () => void;
}) => {
  const [formData, setFormData] = React.useState({
    name: "",
    description: "",
  });

  const handleFormChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    await onSubmit(formData);
  };

  return (
    <CategoryForm
      formData={formData}
      onChange={handleFormChange}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    />
  );
};

export default Tasks;
