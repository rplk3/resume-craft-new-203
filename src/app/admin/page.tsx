// src/app/admin/users/page.tsx - User Management (Server Component)

import { createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import UserTable from '@/components/admin/UserTable'; // NEW: Import the table component

// --- Function to fetch the list of all users (No change, remains a Server function) ---
async function fetchAllUsers() {
    const cookieStore = cookies();
    const supabase = await createClient(cookieStore);

    // Fetch user profiles from the 'users' table
    const { data: users, error } = await supabase
        .from('users')
        .select(`
            id, 
            email, 
            created_at, 
            user_metadata->>user_role 
        `)
        .limit(100);

    if (error) {
        console.error("Error fetching users:", error);
        return [];
    }

    return users.map(user => ({
        id: user.id,
        email: user.email,
        joined: new Date(user.created_at).toLocaleDateString(),
        // Ensure role type matches component interface
        role: (user.user_metadata_user_role as 'admin' | 'user') || 'user'
    }));
}

export default async function UserManagementPage() {
    const userList = await fetchAllUsers();

    return (
        <div className="space-y-6 p-8">
            <h1 className="text-3xl font-bold text-gray-800">User Management ({userList.length} Total)</h1>

            {/* NEW: Render the interactive table component, passing server-fetched data */}
            <UserTable users={userList} />

            <p className="text-sm text-gray-600">
                Note: Interactive buttons (Switch Role, Delete) are placeholders. They currently log actions to the console.
            </p>
        </div>
    );
}