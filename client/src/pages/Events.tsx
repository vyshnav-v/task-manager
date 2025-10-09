import React from "react";
import { Plus, Calendar, MapPin, Clock, Edit, Trash2 } from "lucide-react";
import { eventService } from "../services/eventService";
import Modal from "../components/Modal";
import { EventForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { useModal, useFetch, useCRUD } from "../hooks";
import type { Event } from "../types";

const Events = () => {
  const modal = useModal<Event>();

  const {
    data: events,
    isLoading,
    refetch,
  } = useFetch<Event[]>({
    fetchFn: eventService.getEvents,
    dependencies: [],
  });

  const crud = useCRUD<Event>({
    createFn: (data) => eventService.createEvent(data as any),
    updateFn: (id, data) => eventService.updateEvent(id, data as any),
    deleteFn: eventService.deleteEvent,
    onSuccess: refetch,
    messages: {
      createSuccess: "Event created successfully!",
      updateSuccess: "Event updated successfully!",
      deleteSuccess: "Event deleted successfully!",
    },
  });

  const handleOpenModal = (event?: Event) => {
    modal.open(event);
  };

  const handleSubmit = async (e: React.FormEvent, formData: any) => {
    e.preventDefault();

    if (!formData.title || !formData.startDate || !formData.endDate) {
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-600 mt-2">Schedule and manage events</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          <Plus size={20} className="inline mr-2" />
          New Event
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <LoadingSkeleton count={6} type="card" />
        ) : !events || events.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No events scheduled"
            description="Create your first event to get started"
            action={{
              label: "Create Event",
              onClick: () => handleOpenModal(),
            }}
          />
        ) : (
          events.map((event) => (
            <div key={event._id} className="card-hover">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-xl font-bold flex-1">{event.title}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal(event)}
                    className="text-gray-400 hover:text-primary-600 transition-colors"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => crud.remove(event._id)}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    disabled={crud.isDeleting}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <p className="text-gray-600 mb-4">{event.description}</p>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span>
                    {new Date(event.startDate).toLocaleDateString()} -{" "}
                    {new Date(event.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{new Date(event.startDate).toLocaleTimeString()}</span>
                </div>
                {event.location && (
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <span>{event.location}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={modal.isEditing ? "Edit Event" : "Create New Event"}
        size="md"
      >
        <EventFormWrapper
          event={modal.editingItem}
          onSubmit={handleSubmit}
          onCancel={modal.close}
          isSubmitting={crud.isLoading}
        />
      </Modal>
    </div>
  );
};

// Wrapper component to handle form state
const EventFormWrapper = ({
  event,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  event: Event | null;
  onSubmit: (e: React.FormEvent, formData: any) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) => {
  const [formData, setFormData] = React.useState({
    title: event?.title || "",
    description: event?.description || "",
    startDate: event?.startDate ? event.startDate.split("T")[0] : "",
    endDate: event?.endDate ? event.endDate.split("T")[0] : "",
    location: event?.location || "",
  });

  React.useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description || "",
        startDate: event.startDate.split("T")[0],
        endDate: event.endDate.split("T")[0],
        location: event.location || "",
      });
    }
  }, [event]);

  const handleFormChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <EventForm
      formData={formData}
      isEditing={!!event}
      isSubmitting={isSubmitting}
      onChange={handleFormChange}
      onSubmit={(e) => onSubmit(e, formData)}
      onCancel={onCancel}
    />
  );
};

export default Events;
