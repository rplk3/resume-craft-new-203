// src/components/admin/UserTable.tsx

"use client";

import { useState, useTransition } from 'react'; // Import useTransition for Server Actions
import { Trash2, User, UserCheck, Settings, Loader2 } from 'lucide-react';
import { changeUserRole, deleteUser } from '@/app/admin/actions'; // Import Server Actions

// Assuming simplified user type from your fetchAllUsers function
interface UserData {
    id: string;
    email: string;
    joined: string;
    role: 'admin' | 'user';
}

interface UserTableProps {
    users: UserData[];
}

export default function UserTable({ users }: UserTableProps) {
    // useTransition allows the UI to stay responsive while the Server Action runs
    const [isPending, startTransition] = useTransition();
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    // --- Action Handler: Change Role ---
    const handleRoleChange = (userId: string, currentRole: 'admin' | 'user') => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        setMessage(null); // Clear previous message
        startTransition(async () => {
            const result = await changeUserRole(userId, newRole);
            if (result.success) {
                setMessage({ text: result.message, type: 'success' });
            } else {
                setMessage({ text: result.message || 'Failed to update role.', type: 'error' });
            }
        });
    };

    // --- Action Handler: Delete User ---
    const handleDelete = (userId: string, email: string) => {
        if (!window.confirm(`Are you sure you want to permanently delete user: ${email}?`)) {
            return;
        }
        setMessage(null); // Clear previous message
        startTransition(async () => {
            const result = await deleteUser(userId);
            if (result.success) {
                setMessage({ text: result.message, type: 'success' });
            } else {
                setMessage({ text: result.message || 'Failed to delete user.', type: 'error' });
            }
        });
    };

    // ... (rest of the component remains the same)

    return (
        <div className="space-y-4">
            {/* Notification/Feedback Message */}
            {message && (
                <div
                    className={`p-3 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                    role="alert"
                >
                    {message.text}
                </div>
            )}

            <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                        {/* ... (Table Headers - NO CHANGE) ... */}
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-blue-50/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                                    <User className="w-4 h-4 mr-2 text-blue-500" />
                                    {user.email}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                            ${user.role === 'admin' ? 'bg-indigo-100 text-indigo-800' : 'bg-green-100 text-green-800'}`}>
                                            {user.role}
                                        </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {user.joined}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex space-x-2">
                                    <button
                                        onClick={() => handleRoleChange(user.id, user.role)}
                                        disabled={isPending} // Disable button while action is running
                                        className="text-blue-600 hover:text-blue-800 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                        title={`Change role to ${user.role === 'admin' ? 'user' : 'admin'}`}
                                    >
                                        {isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <UserCheck className="w-4 h-4 mr-1" />}
                                        {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(user.id, user.email)}
                                        disabled={isPending} // Disable button while action is running
                                        className="text-red-600 hover:text-red-800 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                        title="Delete User"
                                    >
                                        {isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Trash2 className="w-4 h-4 mr-1" />}
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t text-sm text-gray-600 flex justify-end">
                    {users.length} users displayed.
                </div>
            </div>
        </div>
    );
}