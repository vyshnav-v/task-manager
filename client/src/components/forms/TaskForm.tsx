import { Check } from "lucide-react";
import type { Category } from "../../types";

interface TaskFormProps {
  formData: {
    title: string;
    description: string;
    category: string;
    status: "pending" | "in-progress" | "completed";
    priority: "low" | "medium" | "high";
    dueDate: string;
  };
  categories: Category[];
  isEditing?: boolean;
  isSubmitting?: boolean;
  onChange: (field: string, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

const TaskForm = ({
  formData,
  categories,
  isEditing = false,
  isSubmitting = false,
  onChange,
  onSubmit,
  onCancel,
}: TaskFormProps) => {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Task Title *
        </label>
        <input
          type="text"
          placeholder="Task title"
          className="input-field"
          value={formData.title}
          onChange={(e) => onChange("title", e.target.value)}
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          placeholder="Task description"
          className="input-field"
          rows={3}
          value={formData.description}
          onChange={(e) => onChange("description", e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Category *
        </label>
        <select
          className="input-field"
          value={formData.category}
          onChange={(e) => onChange("category", e.target.value)}
          disabled={isSubmitting}
          required
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <select
            className="input-field"
            value={formData.priority}
            onChange={(e) => onChange("priority", e.target.value)}
            disabled={isSubmitting}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            className="input-field"
            value={formData.status}
            onChange={(e) => onChange("status", e.target.value)}
            disabled={isSubmitting}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Due Date
        </label>
        <input
          type="date"
          className="input-field"
          value={formData.dueDate}
          onChange={(e) => onChange("dueDate", e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className="btn-primary flex-1"
        >
          <Check size={20} className="inline mr-2" />
          {isSubmitting
            ? isEditing
              ? "Updating..."
              : "Creating..."
            : isEditing
              ? "Update Task"
              : "Create Task"}
        </button>
        <button
          onClick={onCancel}
          disabled={isSubmitting}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default TaskForm;
