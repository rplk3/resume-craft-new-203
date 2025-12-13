// src/app/admin/users/page.tsx - User Management (Server Component)

import { createClient } from '@/lib/supabase/server'; // Assumes this function is now corrected to accept the cookieStore
import { cookies } from 'next/headers';
import UserTable from '@/components/admin/UserTable';

// --- Function to fetch the list of all users ---
async function fetchAllUsers() {
    // 1. Define cookieStore (synchronous call)
    const cookieStore = cookies();

    // 2. Create the Supabase client (asynchronous call)
    const supabase = await createClient(cookieStore);

    // Fetch user profiles from the 'users' table
    const { data: users, error } = await supabase
        .from('users')
        .select('id, email, created_at, user_metadata->>user_role AS role')
        .limit(100);

    if (error) {
        // Log the error for terminal debugging
        console.error("Supabase Error fetching users:", error);
        return [];
    }

    if (!users) {
        return [];
    }

    // Map the raw data to the clean UserData interface for the client component
    return users.map(user => ({
        id: user.id,
        email: user.email,
        joined: new Date(user.created_at).toLocaleDateString(),
        role: (user.role as 'admin' | 'user') || 'user'
    }));
}

// --- Main Page Component ---
export default async function UserManagementPage() {

    // Call the data fetching function
    const userList = await fetchAllUsers();

    return (
        <div className="space-y-6 p-8">
            <h1 className="text-3xl font-bold text-gray-800">User Management ({userList.length} Total)</h1>

            <UserTable users={userList} />

            <p className="text-sm text-gray-600">
                Note: The current session bypasses the admin security check for UI development.
            </p>
        </div>
    );
}