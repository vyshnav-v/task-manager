import { Check, Loader2 } from "lucide-react";

interface EventFormProps {
  formData: {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    location: string;
  };
  isEditing?: boolean;
  isSubmitting?: boolean;
  onChange: (field: string, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const EventForm = ({
  formData,
  isEditing = false,
  isSubmitting = false,
  onChange,
  onSubmit,
  onCancel,
}: EventFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Event Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => onChange("title", e.target.value)}
          className="input-field"
          placeholder="Enter event title"
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => onChange("description", e.target.value)}
          className="input-field"
          rows={3}
          placeholder="Event description..."
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Start Date & Time *
        </label>
        <input
          type="datetime-local"
          value={formData.startDate}
          onChange={(e) => onChange("startDate", e.target.value)}
          className="input-field"
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          End Date & Time *
        </label>
        <input
          type="datetime-local"
          value={formData.endDate}
          onChange={(e) => onChange("endDate", e.target.value)}
          className="input-field"
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Location (Optional)
        </label>
        <input
          type="text"
          value={formData.location}
          onChange={(e) => onChange("location", e.target.value)}
          className="input-field"
          placeholder="Event location"
          disabled={isSubmitting}
        />
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>{isEditing ? "Updating..." : "Creating..."}</span>
            </>
          ) : (
            <>
              <Check size={20} />
              <span>{isEditing ? "Update Event" : "Create Event"}</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default EventForm;
