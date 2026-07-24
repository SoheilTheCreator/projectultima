'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { ComponentSetting } from '../../data/cmsTypes';
import {
  fetchComponents,
  createComponent,
  updateComponent,
  deleteComponent,
  reorderComponents,
} from '@/lib/cmsApi';
import ComponentCard from './components/ComponentCard';
import ComponentEditor from './components/ComponentEditor';

export default function CMSPage() {
  const [components, setComponents] = useState<ComponentSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Editor modal state
  const [editingComponent, setEditingComponent] = useState<ComponentSetting | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Load components
  const loadComponents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchComponents();
      setComponents(data);
    } catch (err) {
      console.error('Failed to load components:', err);
      setError('Failed to load components. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComponents();
  }, []);

  // CRUD handlers
  const handleReorder = async (sourceIndex: number, destIndex: number) => {
    if (sourceIndex === destIndex) return;
    const newOrder = [...components];
    const [removed] = newOrder.splice(sourceIndex, 1);
    newOrder.splice(destIndex, 0, removed);
    const reorderPayload = newOrder.map((item, index) => ({
      id: item.XID,
      display_order: index,
    }));
    // Optimistically update UI
    setComponents(newOrder);
    try {
      await reorderComponents(reorderPayload);
    } catch (error) {
      console.error('Failed to reorder:', error);
      // Revert on error
      await loadComponents();
    }
  };

  const handleToggleActive = async (id: number, isActive: boolean) => {
    try {
      await updateComponent(id, { is_active: isActive });
      await loadComponents();
    } catch (error) {
      console.error('Failed to toggle:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('آیا از حذف این کامپوننت مطمئن هستید؟')) return;
    try {
      await deleteComponent(id);
      await loadComponents();
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const handleSaveComponent = async (data: any) => {
    try {
      if (data.XID) {
        // Update existing
        await updateComponent(data.XID, {
          settings: data.settings,
          is_active: data.is_active,
        });
      } else {
        // Create new – component_key and component_type must be provided
        await createComponent({
          component_key: data.component_key,
          component_type: data.component_type,
          settings: data.settings,
          is_active: data.is_active ?? true,
        });
      }
      await loadComponents();
      setIsEditorOpen(false);
      setEditingComponent(null);
    } catch (error) {
      console.error('Failed to save component:', error);
      throw error;
    }
  };

  const handleAddNew = () => {
    setEditingComponent(null); // null means new component
    setIsEditorOpen(true);
  };

  const handleEdit = (component: ComponentSetting) => {
    setEditingComponent(component);
    setIsEditorOpen(true);
  };

  // Loading / Error states
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg" style={{ color: 'var(--ult-text-secondary)' }}>
            {error}
          </p>
          <button
            onClick={loadComponents}
            className="mt-4 rounded-full px-6 py-2 text-sm font-medium transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--ult-primary)',
              color: '#ffffff',
            }}
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
            مدیریت کامپوننت‌ها
          </h1>
          <p className="text-sm" style={{ color: 'var(--ult-text-muted)' }}>
            {components.length} کامپوننت · مرتب‌سازی با کشیدن و رها کردن
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium transition hover:opacity-80"
          style={{
            backgroundColor: 'var(--ult-primary)',
            color: '#ffffff',
          }}
        >
          <Plus className="h-4 w-4" />
          افزودن کامپوننت
        </button>
      </div>

      <DragDropContext onDragEnd={(result) => {
        if (!result.destination) return;
        handleReorder(result.source.index, result.destination.index);
      }}>
        <Droppable droppableId="components">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-3"
            >
              {components.map((item, index) => (
                <Draggable
                  key={item.XID}
                  draggableId={String(item.XID)}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      style={{
                        ...provided.draggableProps.style,
                        opacity: snapshot.isDragging ? 0.7 : 1,
                      }}
                    >
                      <ComponentCard
                        component={item}
                        onEdit={() => handleEdit(item)}
                        onToggleActive={(isActive) => handleToggleActive(item.XID, isActive)}
                        onDelete={() => handleDelete(item.XID)}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {isEditorOpen && (
        <ComponentEditor
          component={editingComponent}
          onSave={handleSaveComponent}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingComponent(null);
          }}
        />
      )}
    </div>
  );
}