import React, { useState } from 'react';
import { Add, Trash } from 'iconsax-reactjs';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Swal from 'sweetalert2';

interface LeadSource {
    id: string;
    name: string;
    color: string;
}

interface LeadStage {
    id: string;
    name: string;
    color: string;
    order: number;
}

const SortableStageItem: React.FC<{ stage: LeadStage }> = ({ stage }) => {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: stage.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="flex items-center justify-between p-4 bg-white border-2 border-gray-200 rounded-lg cursor-move hover:border-teal-300 transition"
        >
            <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className={`w-3 h-3 rounded-full ${stage.color}`}></div>
                <span className="font-medium">{stage.name}</span>
            </div>
        </div>
    );
};

const LeadSettings: React.FC = () => {
    const [sources, setSources] = useState<LeadSource[]>([
        { id: '1', name: 'Website', color: 'bg-teal-500' },
        { id: '2', name: 'Social Media', color: 'bg-purple-500' },
        { id: '3', name: 'Referral', color: 'bg-green-500' },
        { id: '4', name: 'Cold Call', color: 'bg-orange-500' },
    ]);

    const [stages, setStages] = useState<LeadStage[]>([
        { id: '1', name: 'New Lead', color: 'bg-gray-400', order: 1 },
        { id: '2', name: 'Contacted', color: 'bg-teal-400', order: 2 },
        { id: '3', name: 'Qualified', color: 'bg-yellow-400', order: 3 },
        { id: '4', name: 'Proposal Sent', color: 'bg-orange-400', order: 4 },
        { id: '5', name: 'Negotiation', color: 'bg-purple-400', order: 5 },
        { id: '6', name: 'Won', color: 'bg-green-500', order: 6 },
        { id: '7', name: 'Lost', color: 'bg-red-500', order: 7 },
    ]);

    const [assignmentRule, setAssignmentRule] = useState('round-robin');

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: any) => {
        const { active, over } = event;

        if (active.id !== over.id) {
            setStages(items => {
                const oldIndex = items.findIndex(item => item.id === active.id);
                const newIndex = items.findIndex(item => item.id === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const handleAddSource = async () => {
        const { value: sourceName } = await Swal.fire({
            title: 'Add Lead Source',
            input: 'text',
            inputPlaceholder: 'Enter source name',
            showCancelButton: true,
            confirmButtonColor: '#14B8A6',
            inputValidator: value => {
                if (!value) {
                    return 'You need to write something!';
                }
                return null;
            },
        });

        if (sourceName) {
            const colors = ['bg-teal-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500', 'bg-pink-500'];
            const newSource: LeadSource = {
                id: Date.now().toString(),
                name: sourceName,
                color: colors[Math.floor(Math.random() * colors.length)],
            };
            setSources([...sources, newSource]);
        }
    };

    const handleDeleteSource = (id: string) => {
        setSources(sources.filter(s => s.id !== id));
    };

    const handleSaveSettings = () => {
        Swal.fire({
            icon: 'success',
            title: 'Settings Saved!',
            text: 'Lead settings updated successfully',
            timer: 2000,
            showConfirmButton: false,
        });
    };

    return (
        <div className="space-y-8">
            <h2 className="text-xl font-bold text-gray-900">Lead Settings</h2>

            {/* Lead Sources */}
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-900">Lead Sources</h3>
                    <button
                        onClick={handleAddSource}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition text-sm font-medium"
                    >
                        <Add size={16} />
                        Add Source
                    </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {sources.map(source => (
                        <div
                            key={source.id}
                            className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg"
                        >
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${source.color}`}></div>
                                <span className="text-sm font-medium">{source.name}</span>
                            </div>
                            <button
                                onClick={() => handleDeleteSource(source.id)}
                                className="text-gray-400 hover:text-red-600 transition"
                            >
                                <Trash size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Lead Stages */}
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Lead Stages</h3>
                        <p className="text-sm text-gray-600">Drag to reorder stages</p>
                    </div>
                </div>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={stages.map(s => s.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-2">
                            {stages.map(stage => (
                                <SortableStageItem key={stage.id} stage={stage} />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            </div>

            {/* Assignment Rules */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900">Lead Assignment Rules</h3>
                <div className="space-y-3">
                    <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-teal-500 transition">
                        <input
                            type="radio"
                            name="assignment"
                            value="round-robin"
                            checked={assignmentRule === 'round-robin'}
                            onChange={e => setAssignmentRule(e.target.value)}
                            className="w-4 h-4 text-teal-600"
                        />
                        <div>
                            <p className="font-medium">Round Robin</p>
                            <p className="text-sm text-gray-600">Distribute leads evenly among team members</p>
                        </div>
                    </label>
                    <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-teal-500 transition">
                        <input
                            type="radio"
                            name="assignment"
                            value="team-based"
                            checked={assignmentRule === 'team-based'}
                            onChange={e => setAssignmentRule(e.target.value)}
                            className="w-4 h-4 text-teal-600"
                        />
                        <div>
                            <p className="font-medium">Team Based</p>
                            <p className="text-sm text-gray-600">Assign leads to specific teams automatically</p>
                        </div>
                    </label>
                    <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-teal-500 transition">
                        <input
                            type="radio"
                            name="assignment"
                            value="manual"
                            checked={assignmentRule === 'manual'}
                            onChange={e => setAssignmentRule(e.target.value)}
                            className="w-4 h-4 text-teal-600"
                        />
                        <div>
                            <p className="font-medium">Manual Assignment</p>
                            <p className="text-sm text-gray-600">Manually assign leads to users</p>
                        </div>
                    </label>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                    onClick={handleSaveSettings}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                >
                    Save Changes
                </button>
            </div>
        </div>
    );
};

export default LeadSettings;