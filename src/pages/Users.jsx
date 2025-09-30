
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { useSubscription } from '../components/subscription/SubscriptionProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ShieldAlert, UserCog } from 'lucide-react';
import UserManagementTable from '../components/users/UserManagementTable';
import DeleteConfirmationDialog from '../components/users/DeleteConfirmationDialog';

export default function UsersPage() {
  const { user: currentUser, loading: userLoading } = useSubscription();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [userToDelete, setUserToDelete] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const allUsers = await User.list();
      // Filter out the current admin so they can't delete themselves
      if (currentUser) {
        setUsers(allUsers.filter(u => u.id !== currentUser.id));
      } else {
        setUsers(allUsers);
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError('Could not load user data. Please try again later.');
    }
    setIsLoading(false);
  }, [currentUser]); // currentUser is a dependency for filtering

  useEffect(() => {
    if (!userLoading && currentUser?.role === 'admin') {
      fetchUsers();
    }
  }, [currentUser, userLoading, fetchUsers]); // fetchUsers is now a stable function reference

  const openDeleteDialog = (user) => {
    setUserToDelete(user);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await User.delete(userToDelete.id);
      setIsConfirmOpen(false);
      setUserToDelete(null);
      // Refresh the user list
      fetchUsers(); 
    } catch (err) {
      console.error("Failed to delete user:", err);
      setError(`Failed to delete ${userToDelete.display_name || userToDelete.email}.`);
      setIsConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  if (userLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--brand-primary)]" />
      </div>
    );
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex justify-center items-center h-screen p-8">
        <Card className="max-w-md w-full text-center border-red-200 shadow-lg">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <ShieldAlert className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl text-red-800">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              You do not have the required permissions to view this page. Please contact an administrator if you believe this is an error.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex items-center gap-3">
          <UserCog className="w-8 h-8 text-[var(--text-brand)]" />
          User Management
        </h1>
        <p className="text-gray-600 text-lg mt-1">
          View and manage all user accounts in the system.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            A list of all registered users. Administrators can remove accounts here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            <UserManagementTable users={users} onRemoveUser={openDeleteDialog} />
          )}
        </CardContent>
      </Card>

      {userToDelete && (
        <DeleteConfirmationDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmDelete}
          userName={userToDelete.display_name || userToDelete.email}
        />
      )}
    </div>
  );
}
