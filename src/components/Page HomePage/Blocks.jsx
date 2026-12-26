import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AddNewCard from '../../components/Page HomePage/AddNewCard';
// Import React Icons jjjj
import { 
  FiEdit2, 
  FiTrash2, 
  FiMove, 
  FiImage,
  FiArrowUp,
  FiArrowDown 
} from 'react-icons/fi';
import { 
  FaImage,
  FaGripVertical 
} from 'react-icons/fa';
import { 
  HiOutlinePhotograph 
} from 'react-icons/hi';

// Sortable Block Card Component
const SortableBlockCard = ({ block, onEdit, onDelete, disabled }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="border border-black bg-white p-4 flex flex-col hover:shadow-md transition-shadow duration-200"
    >
      {/* Drag Handle */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
        <div
          className="cursor-move p-1 hover:bg-gray-100 rounded flex items-center gap-1"
          {...attributes}
          {...listeners}
        >
          <FaGripVertical className="w-4 h-4 opacity-50 hover:opacity-100" />
          <span className="text-xs text-gray-500">Drag to reorder</span>
        </div>
      </div>

      {/* Card Image */}
      <div className="w-full h-48 bg-gray-100 mb-4 flex items-center justify-center overflow-hidden rounded">
        {block.imageUrl ? (
          <img 
            src={resolveImageUrl(block.imageUrl)} 
            alt={block.serviceName} 
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <FaImage className="w-12 h-12 mb-2" />
            <span className="text-sm">No image uploaded</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="flex-1">
        <h3 className="text-base font-semibold text-black mb-2 line-clamp-1">
          {block.serviceName || 'Untitled Service'}
        </h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
          {block.serviceDescription || 'No description provided'}
        </p>
      </div>

      {/* Card Actions */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-200">
        <button
          onClick={() => onEdit(block._id)}
          disabled={disabled}
          className="flex items-center gap-1.5 text-sm border border-gray-300 text-gray-700 hover:text-black hover:border-black px-3 py-1.5 rounded disabled:opacity-50 transition-colors duration-200"
        >
          <FiEdit2 className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to delete this card?')) {
              onDelete(block._id);
            }
          }}
          disabled={disabled}
          className="flex items-center gap-1.5 text-sm border border-gray-300 text-gray-700 hover:text-red-600 hover:border-red-600 px-3 py-1.5 rounded disabled:opacity-50 transition-colors duration-200"
        >
          <FiTrash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
};

// Main Blocks Component
const Blocks = ({ blocksData, onUpdate, disabled = false }) => {
    const [blocks, setBlocks] = useState(blocksData || []);
    const [showAddNew, setShowAddNew] = useState(false);
    const [editingBlock, setEditingBlock] = useState(null);

    useEffect(() => {
        if (blocksData) {
            setBlocks(blocksData);
        }
    }, [blocksData]);

    useEffect(() => {
        onUpdate(blocks);
    }, [blocks, onUpdate]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Minimum distance to start dragging (px)
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (active.id !== over.id) {
            setBlocks((items) => {
                const oldIndex = items.findIndex((item) => item._id === active.id);
                const newIndex = items.findIndex((item) => item._id === over.id);
                
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const handleAddNewCard = (newCard) => {
        const updatedBlocks = [...blocks, { 
            ...newCard,
            _id: Date.now().toString()
        }];
        setBlocks(updatedBlocks);
        setShowAddNew(false);
    };

    const handleEditCard = (id, updatedCard) => {
        const updatedBlocks = blocks.map(block => 
            block._id === id ? { ...block, ...updatedCard } : block
        );
        setBlocks(updatedBlocks);
        setEditingBlock(null);
    };

    const handleDeleteCard = (id) => {
        const updatedBlocks = blocks.filter(block => block._id !== id);
        setBlocks(updatedBlocks);
    };

    // Alternative: Simple reorder buttons (optional)
    const moveCardUp = (index) => {
        if (index === 0) return;
        const newBlocks = [...blocks];
        [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
        setBlocks(newBlocks);
    };

    const moveCardDown = (index) => {
        if (index === blocks.length - 1) return;
        const newBlocks = [...blocks];
        [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
        setBlocks(newBlocks);
    };

    if (showAddNew) {
        return (
            <AddNewCard
                onClose={() => setShowAddNew(false)}
                onSave={handleAddNewCard}
            />
        );
    }

    if (editingBlock) {
        const blockToEdit = blocks.find(b => b._id === editingBlock);
        return (
            <AddNewCard
                onClose={() => setEditingBlock(null)}
                onSave={(updatedCard) => handleEditCard(editingBlock, updatedCard)}
                initialData={blockToEdit}
                editMode={true}
            />
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-base font-semibold text-black mb-1">Service Cards</h3>
                    <p className="text-sm text-black">
                        Create and manage photography service cards. Drag and drop to rearrange the order.
                    </p>
                </div>
                <button
                    onClick={() => setShowAddNew(true)}
                    disabled={disabled}
                    className="flex items-center gap-2 px-4 py-2 border border-black text-black hover:bg-gray-50 text-sm font-medium disabled:opacity-50 transition-colors"
                >
                    <span className="text-lg">+</span>
                    Add New Card
                </button>
            </div>

            {/* Cards Grid with Drag and Drop */}
            {blocks.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                    <HiOutlinePhotograph className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p className="text-gray-500">No service cards added yet.</p>
                    <button
                        onClick={() => setShowAddNew(true)}
                        disabled={disabled}
                        className="mt-4 text-sm text-purple-600 hover:text-purple-800 font-medium transition-colors"
                    >
                        Add your first service card
                    </button>
                </div>
            ) : (
                <>
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={blocks.map(b => b._id)}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {blocks.map((block, index) => (
                                    <div key={block._id} className="relative">
                                        {/* Reorder Buttons (Alternative to Drag & Drop) */}
                                        <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
                                            <button
                                                onClick={() => moveCardUp(index)}
                                                disabled={index === 0 || disabled}
                                                className="p-1 bg-white border border-gray-300 rounded text-gray-500 hover:text-black hover:border-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                                title="Move up"
                                            >
                                                <FiArrowUp className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={() => moveCardDown(index)}
                                                disabled={index === blocks.length - 1 || disabled}
                                                className="p-1 bg-white border border-gray-300 rounded text-gray-500 hover:text-black hover:border-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                                title="Move down"
                                            >
                                                <FiArrowDown className="w-3 h-3" />
                                            </button>
                                        </div>
                                        <SortableBlockCard
                                            block={block}
                                            onEdit={setEditingBlock}
                                            onDelete={handleDeleteCard}
                                            disabled={disabled}
                                        />
                                    </div>
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>

                    {/* Reordering Instructions */}
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
                        <p className="font-medium mb-1">How to reorder cards:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li className="flex items-center gap-1">
                                Drag the handle 
                                <FaGripVertical className="w-3 h-3 mx-1" /> 
                                to reorder cards
                            </li>
                            <li className="flex items-center gap-1">
                                Or use the 
                                <FiArrowUp className="w-3 h-3 mx-1" />
                                <FiArrowDown className="w-3 h-3" />
                                buttons in the top-right corner
                            </li>
                            <li>Cards will appear in the same order on the homepage</li>
                            <li>Changes are saved automatically</li>
                        </ul>
                    </div>
                </>
            )}
        </div>
    );
};

export default Blocks;