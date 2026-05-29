import React, { useState, useEffect } from "react";
import { PlusIcon, MagnifyingGlassIcon, TrashIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import AddVendorCard from "./AddVendorCard";
import { apiGetAllNavigationServices } from '../../service/api';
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

// Sortable Vendor Card Component
// Sortable Vendor Card Component
const SortableVendorCard = ({ vendor, selected, onDelete, onEdit, index, id }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
    zIndex: isDragging ? 999 : 'auto',
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    onDelete();
    setShowDeleteConfirm(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div 
        ref={setNodeRef} 
        style={style} 
        className="relative border rounded-md p-3 text-sm bg-white hover:shadow transition group flex flex-col h-full"
        {...attributes}
        {...listeners}
      >
        {/* Top section with studio name and drag handle */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-1 flex-1 min-w-0">
            {vendor.isPremium && (
              <span className="text-yellow-500 flex-shrink-0">
                ⭐
              </span>
            )}
            <p className="font-medium text-gray-800 truncate">{vendor.studioName || "Unnamed Studio"}</p>
          </div>
          
          {/* Drag handle indicator - moved from absolute positioning */}
          <div className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-1">
            ⋮⋮
          </div>
        </div>
        
        {/* Description - with line clamp and flex-grow */}
        <p className="text-xs text-gray-500 line-clamp-2 mb-2 flex-grow">
          {vendor.studioDescription || "No description provided"}
        </p>
        
        {/* Additional details - fixed height section */}
        <div className="mb-3">
          {vendor.rating && (
            <div className="flex items-center mb-1">
              <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">
                ⭐ {vendor.rating}
              </span>
            </div>
          )}

          {/* Show registered vendor ID if exists - commented out but kept for reference */}
          {/* {vendor.registeredVendor && (
            <p className="text-xs text-gray-400 truncate" title={vendor.registeredVendor}>
              ID: {vendor.registeredVendor}
            </p>
          )} */}
        </div>

        {selected && (
          <span className="absolute top-2 left-2 text-blue-600 font-bold">
            ✓
          </span>
        )}
        
        {/* Action Buttons - Now at the bottom with consistent position */}
        <div 
          className="flex justify-end gap-1 pt-2 border-t border-gray-100 mt-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onEdit}
            className="text-gray-400 hover:text-blue-600 p-1"
            title="Edit"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </button>
          
          <button
            onClick={handleDeleteClick}
            className="text-gray-400 hover:text-red-600 p-1"
            title="Delete"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <span className="font-semibold">"{vendor.studioName || "this vendor"}"</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const VendorBlock = ({ 
  block, 
  onUpdateBlock, 
  onAddCard, 
  onEditCard,
  onDeleteBlock,
  onDeleteCard,
  onReorderCards
}) => {
  const [showAddVendorCard, setShowAddVendorCard] = useState(false);
  const [editingCardIndex, setEditingCardIndex] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [showDeleteBlockConfirm, setShowDeleteBlockConfirm] = useState(false);

  // Configure sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Minimum drag distance before activation
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch services when component mounts
  useEffect(() => {
    const fetchServices = async () => {
      setLoadingServices(true);
      try {
        const response = await apiGetAllNavigationServices();
        
        let servicesList = [];
        
        if (response.data && Array.isArray(response.data)) {
          servicesList = response.data.map(service => service.title);
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          servicesList = response.data.data.map(service => service.title);
        }
        
        setServices(servicesList);
      } catch (error) {
        console.error('Error fetching services:', error);
        setServices([]);
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  const handleAddCard = (cardData) => {
    if (editMode && editingCardIndex !== null) {
      // Edit existing card
      onEditCard(block.id, editingCardIndex, cardData);
      setEditMode(false);
      setEditingCardIndex(null);
    } else {
      // Add new card
      onAddCard(block.id, cardData);
    }
    setShowAddVendorCard(false);
  };

  const handleEditCard = (index) => {
    setEditMode(true);
    setEditingCardIndex(index);
    setShowAddVendorCard(true);
  };

  const handleCardDelete = (cardIndex) => {
    onDeleteCard(block.id, cardIndex);
  };

  const handleCloseModal = () => {
    setShowAddVendorCard(false);
    setEditMode(false);
    setEditingCardIndex(null);
  };

  const handleDeleteBlockClick = () => {
    setShowDeleteBlockConfirm(true);
  };

  const handleConfirmDeleteBlock = () => {
    onDeleteBlock();
    setShowDeleteBlockConfirm(false);
  };

  const handleCancelDeleteBlock = () => {
    setShowDeleteBlockConfirm(false);
  };

  // Handle drag end event
  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (active.id !== over.id) {
      const oldIndex = block.cards.findIndex(card => card.id === active.id);
      const newIndex = block.cards.findIndex(card => card.id === over.id);
      
      onReorderCards(block.id, oldIndex, newIndex);
    }
  };

  return (
    <div className="space-y-6 border rounded-lg p-6 bg-gray-50">
      {/* Block Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">
          Section {block.id}
        </h3>
        {onDeleteBlock && (
          <button
            onClick={handleDeleteBlockClick}
            className="text-gray-400 hover:text-red-600"
            title="Delete Section"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Heading + Sub Service */}
      <div className="grid grid-cols-2 gap-10">
        {/* Left */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Heading for sub vendor category
          </label>
          <input
            type="text"
            value={block.heading || ""}
            onChange={(e) => onUpdateBlock(block.id, 'heading', e.target.value)}
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Enter heading"
          />
        </div>

        {/* Right */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Sub Service
          </label>
          <select 
            value={block.service || ""}
            onChange={(e) => onUpdateBlock(block.id, 'service', e.target.value)}
            className="w-full border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={loadingServices}
          >
            <option value="">Select a service</option>
            {loadingServices ? (
              <option disabled>Loading services...</option>
            ) : (
              services.map((service, index) => (
                <option key={index} value={service}>
                  {service}
                </option>
              ))
            )}
          </select>
          {loadingServices && (
            <p className="text-xs text-gray-500 mt-1">Loading services...</p>
          )}
          {!loadingServices && services.length === 0 && (
            <p className="text-xs text-red-500 mt-1">No services available</p>
          )}
        </div>
      </div>

      {/* Vendor Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-medium text-gray-700">Vendors ({block.cards.length})</h4>
          <button
            onClick={() => {
              setEditMode(false);
              setEditingCardIndex(null);
              setShowAddVendorCard(true);
            }}
            className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add Vendor Card</span>
          </button>
        </div>
        
        {block.cards.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={block.cards.map(card => card.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid grid-cols-3 gap-4">
                {block.cards.map((card, index) => (
                  <SortableVendorCard
                    key={card.id}
                    id={card.id}
                    vendor={card}
                    selected={card.selected}
                    index={index}
                    onDelete={() => handleCardDelete(index)}
                    onEdit={() => handleEditCard(index)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <p className="text-gray-500">No vendors added yet</p>
            <button
              onClick={() => {
                setEditMode(false);
                setEditingCardIndex(null);
                setShowAddVendorCard(true);
              }}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700"
            >
              Click here to add your first vendor
            </button>
          </div>
        )}
      </div>

      {/* AddVendorCard Modal */}
      {showAddVendorCard && (
        <AddVendorCard
          onAdd={handleAddCard}
          onClose={handleCloseModal}
          editMode={editMode}
          initialData={editMode && editingCardIndex !== null ? block.cards[editingCardIndex] : null}
          selectedService={block.service} // Pass the selected service to AddVendorCard
        />
      )}

      {/* Delete Block Confirmation Modal */}
      {showDeleteBlockConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete Section</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <span className="font-semibold">Section {block.id}</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelDeleteBlock}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteBlock}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                Delete Section
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const OtherVendorsTab = ({ otherVendorsData, onUpdate, disabled }) => {
  const [blocks, setBlocks] = useState(() => {
    if (otherVendorsData && otherVendorsData.length > 0) {
      return otherVendorsData.map((section, index) => ({
        id: index + 1,
        heading: section.title || "",
        service: section.selectedService || "",
        cards: (section.vendors || []).map((vendor, vIndex) => ({
          ...vendor,
          id: `card-${index + 1}-${vIndex}-${Date.now()}-${Math.random()}`
        }))
      }));
    }
    return [{
      id: 1,
      heading: "",
      service: "",
      cards: []
    }];
  });
  
  const [nextBlockId, setNextBlockId] = useState(blocks.length + 1);

  useEffect(() => {
    const formattedData = blocks.map(block => ({
      title: block.heading,
      selectedService: block.service,
      searchQuery: "",
      vendors: block.cards.map(card => ({
        studioName: card.studioName || "",
        studioDescription: card.studioDescription || "",
        eventLocation: card.eventLocation || "",
        rating: card.rating || "",
        pricing: card.pricing || "",
        area: card.area || "",
        vendorSlug: card.vendorSlug || "",
        services: card.services || ["", "", "", ""],
        portfolioImages: card.portfolioImages || [],
        selected: card.selected || false,
        isPremium: card.isPremium || false,
        registeredVendor: card.registeredVendor || ""
      }))
    }));
    
    onUpdate(formattedData);
  }, [blocks, onUpdate]);

  const addNewBlock = () => {
    const newBlock = {
      id: nextBlockId,
      heading: "",
      service: "",
      cards: []
    };
    setBlocks([...blocks, newBlock]);
    setNextBlockId(nextBlockId + 1);
  };

  const deleteBlock = (blockId) => {
    if (blocks.length > 1) {
      setBlocks(blocks.filter(block => block.id !== blockId));
    }
  };

  const updateBlock = (blockId, field, value) => {
    setBlocks(blocks.map(block => 
      block.id === blockId ? { ...block, [field]: value } : block
    ));
  };

  const addCardToBlock = (blockId, cardData) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { 
            ...block, 
            cards: [...block.cards, { 
              ...cardData, 
              selected: false,
              id: `card-${blockId}-${block.cards.length}-${Date.now()}-${Math.random()}`
            }] 
          }
        : block
    ));
  };

  const editCardInBlock = (blockId, cardIndex, cardData) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { 
            ...block, 
            cards: block.cards.map((card, index) => 
              index === cardIndex ? { ...card, ...cardData } : card
            )
          }
        : block
    ));
  };

  const deleteCardFromBlock = (blockId, cardIndex) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { 
            ...block, 
            cards: block.cards.filter((_, index) => index !== cardIndex) 
          }
        : block
    ));
  };

  const reorderCardsInBlock = (blockId, oldIndex, newIndex) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { 
            ...block, 
            cards: arrayMove(block.cards, oldIndex, newIndex) 
          }
        : block
    ));
  };

  return (
    <div className="bg-white p-6 rounded-lg space-y-8 max-w-6xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Other Vendors</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage sections and vendor cards dynamically. Drag cards to reorder them.
          </p>
        </div>
        <button
          onClick={addNewBlock}
          disabled={disabled}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Add New Section</span>
        </button>
      </div>

      <div className="space-y-6">
        {blocks.map((block) => (
          <VendorBlock
            key={block.id}
            block={block}
            onUpdateBlock={updateBlock}
            onAddCard={addCardToBlock}
            onEditCard={editCardInBlock}
            onDeleteBlock={() => deleteBlock(block.id)}
            onDeleteCard={deleteCardFromBlock}
            onReorderCards={reorderCardsInBlock}
          />
        ))}
      </div>

      <div className="pt-4 border-t">
        <button
          onClick={addNewBlock}
          disabled={disabled}
          className="flex items-center justify-center w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 hover:border-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          <span>Add Another Section</span>
        </button>
      </div>
    </div>
  );
};

export default OtherVendorsTab;