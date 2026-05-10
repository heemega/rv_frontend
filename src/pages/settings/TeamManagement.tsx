
import React, { useState } from 'react';
import { Add, SearchNormal, Trash, Edit, People } from 'iconsax-reactjs';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';

interface Team {
    id: string;
    name: string;
    description: string;
    leadName: string;
    memberCount: number;
    leadsAssigned: number;
    color: string;
}

const TeamManagement: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [teams, setTeams] = useState<Team[]>([
        {
            id: '1',
            name: 'Sales Team Alpha',
            description: 'Primary sales team for enterprise clients',
            leadName: 'John Doe',
            memberCount: 8,
            leadsAssigned: 234,
            color: 'teal',
        },
        {
            id: '2',
            name: 'Marketing Squad',
            description: 'Content and campaign management',
            leadName: 'Jane Smith',
            memberCount: 5,
            leadsAssigned: 156,
            color: 'purple',
        },
        {
            id: '3',
            name: 'Support Champions',
            description: 'Customer success and support',
            leadName: 'Bob Johnson',
            memberCount: 6,
            leadsAssigned: 89,
            color: 'green',
        },
    ]);

    const colorOptions = [
        { name: 'teal', class: 'bg-teal-100 text-teal-700 border-teal-200' },
        { name: 'purple', class: 'bg-purple-100 text-purple-700 border-purple-200' },
        { name: 'green', class: 'bg-green-100 text-green-700 border-green-200' },
        { name: 'orange', class: 'bg-orange-100 text-orange-700 border-orange-200' },
        { name: 'blue', class: 'bg-blue-100 text-blue-700 border-blue-200' },
    ];

    const getColorClass = (color: string) => {
        return colorOptions.find(c => c.name === color)?.class || colorOptions[0].class;
    };

    const handleCreateTeam = async () => {
        const { value: formValues } = await Swal.fire({
            title: 'Create New Team',
            html: `
                <input id="team-name" class="swal2-input" placeholder="Team Name">
                <textarea id="team-desc" class="swal2-textarea" placeholder="Team Description"></textarea>
                <select id="team-lead" class="swal2-select">
                    <option value="">Select Team Lead</option>
                    <option value="John Doe">John Doe</option>
                    <option value="Jane Smith">Jane Smith</option>
                    <option value="Bob Johnson">Bob Johnson</option>
                </select>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Create Team',
            confirmButtonColor: '#14B8A6',
            preConfirm: () => {
                return {
                    name: (document.getElementById('team-name') as HTMLInputElement)?.value,
                    description: (document.getElementById('team-desc') as HTMLTextAreaElement)?.value,
                    lead: (document.getElementById('team-lead') as HTMLSelectElement)?.value,
                };
            },
        });

        if (formValues && formValues.name) {
            const newTeam: Team = {
                id: Date.now().toString(),
                name: formValues.name,
                description: formValues.description,
                leadName: formValues.lead || 'Unassigned',
                memberCount: 0,
                leadsAssigned: 0,
                color: colorOptions[Math.floor(Math.random() * colorOptions.length)].name,
            };
            setTeams([...teams, newTeam]);
            Swal.fire({
                icon: 'success',
                title: 'Team Created!',
                timer: 2000,
                showConfirmButton: false,
            });
        }
    };

    const handleDeleteTeam = (teamId: string, teamName: string) => {
        Swal.fire({
            title: 'Delete Team?',
            text: `Are you sure you want to delete "${teamName}"? All team members will be unassigned.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete',
        }).then(result => {
            if (result.isConfirmed) {
                setTeams(teams.filter(t => t.id !== teamId));
                Swal.fire({
                    icon: 'success',
                    title: 'Team Deleted',
                    timer: 2000,
                    showConfirmButton: false,
                });
            }
        });
    };

    const filteredTeams = teams.filter(team =>
        team.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Team Management</h2>

            {/* Actions Bar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                    <SearchNormal
                        size={20}
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder="Search teams..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                </div>
                <button
                    onClick={handleCreateTeam}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg hover:bg-teal-700 transition font-medium"
                >
                    <Add size={20} />
                    Create Team
                </button>
            </div>

            {/* Teams Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTeams.map(team => (
                    <motion.div
                        key={team.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`border-2 rounded-xl p-6 ${getColorClass(team.color)}`}
                    >
                        {/* Team Header */}
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                                <h3 className="text-lg font-bold mb-1">{team.name}</h3>
                                <p className="text-sm opacity-80">{team.description}</p>
                            </div>
                            <div className="flex gap-1">
                                <button className="p-2 hover:bg-white/50 rounded-lg transition">
                                    <Edit size={16} />
                                </button>
                                <button
                                    onClick={() => handleDeleteTeam(team.id, team.name)}
                                    className="p-2 hover:bg-white/50 rounded-lg transition"
                                >
                                    <Trash size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Team Stats */}
                        <div className="space-y-3 mb-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Team Lead:</span>
                                <span className="text-sm">{team.leadName}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Members:</span>
                                <span className="text-sm font-bold">{team.memberCount}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Leads Assigned:</span>
                                <span className="text-sm font-bold">{team.leadsAssigned}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <button className="w-full py-2 bg-white/80 hover:bg-white rounded-lg font-medium text-sm transition flex items-center justify-center gap-2">
                            <People size={16} />
                            Manage Members
                        </button>
                    </motion.div>
                ))}
            </div>

            {filteredTeams.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-600">No teams found</p>
                </div>
            )}
        </div>
    );
};

export default TeamManagement;