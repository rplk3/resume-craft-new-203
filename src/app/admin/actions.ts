// src/app/admin/actions.ts - Next.js Server Actions for Admin Privileges

"use server";

import { createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

// NOTE: This assumes 'createClient' is the async function exported from
// '@/lib/supabase/server' that creates a cookie-aware client.

const ADMIN_ROLE = 'admin';

// --- Helper to verify admin role before any action ---
// In a production app, this check prevents non-admins from calling these functions.
// Since we have the middleware disabled, this is the final layer of defense.
async function verifyAdmin() {
    const supabase = await createClient(cookies());
    const { data: { user } } = await supabase.auth.getUser();

    // The user must be authenticated AND have the 'admin' role claim.
    const userRole = user?.user_metadata?.user_role;

    if (!user || userRole !== ADMIN_ROLE) {
        // Log the denial for security monitoring
        console.error('SECURITY VIOLATION: Non-admin attempted privileged action.');
        throw new Error('Unauthorized: Admin access required.');
    }

    return supabase;
}

// ------------------------------------------------------------------
// 1. ACTION: Change User Role (Requires Supabase RPC function for claims)
// ------------------------------------------------------------------
export async function changeUserRole(userId: string, newRole: 'admin' | 'user') {
    try {
        const supabase = await verifyAdmin();

        // This RPC call requires the 'set_claim' function to be set up in your Supabase database
        // to manage custom claims (user_role).
        const { error } = await supabase.rpc('set_claim', {
            uid: userId,
            claim: 'user_role',
            value: newRole,
        });

        if (error) {
            throw new Error(`Failed to update role in claims: ${error.message}`);
        }

        // Invalidate the path to force the UserTable to re-fetch and display the new role
        revalidatePath('/admin/users');

        return { success: true, message: `Successfully changed user ${userId} role to ${newRole}.` };

    } catch (error) {
        console.error('Role Change Error:', error);
        // Safely return a client-friendly message
        return { success: false, message: error instanceof Error ? error.message : 'An unknown error occurred.' };
    }
}

// ------------------------------------------------------------------
// 2. ACTION: Delete User Profile
// ------------------------------------------------------------------
export async function deleteUser(userId: string) {
    try {
        const supabase = await verifyAdmin();

        // This deletes the user's profile data from the public.users table.
        // NOTE: Deleting the profile requires RLS to be configured to allow Admins
        // (or the Service Role Key) to delete rows in this table.
        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', userId);

        if (error) {
            throw new Error(`Failed to delete user profile: ${error.message}`);
        }

        // Re-fetch data for the table
        revalidatePath('/admin/users');

        return { success: true, message: `Successfully deleted user profile for ${userId}.` };

    } catch (error) {
        console.error('User Deletion Error:', error);
        return { success: false, message: error instanceof Error ? error.message : 'An unknown error occurred.' };
    }
}