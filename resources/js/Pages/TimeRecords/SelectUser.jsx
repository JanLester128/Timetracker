import { Link, router } from '@inertiajs/react';
import Swal from 'sweetalert2';

export default function SelectUser({ mainUserName, otherUserName, users }) {
    const usersArray = Array.isArray(users) ? users : [
        { id: 1, name: mainUserName || 'Main User', description: 'Primary time tracker', color: 'from-gray-900 to-gray-700', route: '/time-records' },
        { id: 2, name: otherUserName || 'Other User', description: 'Additional time tracker', color: 'from-blue-900 to-blue-700', route: '/time-records/other-user' },
    ];

    const handleAddUser = () => {
        Swal.fire({
            title: 'Add New User',
            input: 'text',
            inputLabel: 'User Name',
            inputPlaceholder: 'Enter user name',
            showCancelButton: true,
            confirmButtonText: 'Add User',
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                router.post('/time-records/add-user', {
                    name: result.value,
                }, {
                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: 'User Added',
                            text: `${result.value} has been added to the list.`,
                            confirmButtonColor: '#10b981'
                        });
                        router.reload();
                    },
                    onError: (errors) => {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Failed to add user. Please try again.',
                            confirmButtonColor: '#ef4444'
                        });
                    }
                });
            }
        });
    };

    const handleDeleteUser = (userId, userName) => {
        Swal.fire({
            title: 'Delete User?',
            text: `Are you sure you want to remove ${userName}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post('/time-records/delete-user', {
                    id: userId,
                }, {
                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: 'Deleted!',
                            text: `${userName} has been removed.`,
                            confirmButtonColor: '#10b981'
                        });
                        router.reload();
                    },
                    onError: (errors) => {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Failed to delete user. Please try again.',
                            confirmButtonColor: '#ef4444'
                        });
                    }
                });
            }
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-3">Time Tracker</h1>
                    <p className="text-gray-600 text-lg">Select a user to view or manage their time records</p>
                </div>

                {/* Add User Button */}
                <div className="flex justify-center mb-8">
                    <button
                        onClick={handleAddUser}
                        className="bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition flex items-center gap-2 text-sm font-medium"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add New User
                    </button>
                </div>

                {/* User Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {usersArray.map((user) => (
                        <div key={user.id} className="relative group">
                            {user.id !== 1 && (
                                <button
                                    onClick={() => handleDeleteUser(user.id, user.name)}
                                    className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition hover:bg-red-600 z-10"
                                    title="Delete User"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                            <Link href={user.route} className="block">
                                <div className={`bg-gradient-to-r ${user.color} rounded-2xl p-6 text-white h-48 flex flex-col justify-between transition transform hover:scale-105 hover:shadow-xl`}>
                                    <div>
                                        <h2 className="text-2xl font-bold mb-2">{user.name}</h2>
                                        <p className="text-gray-300 text-sm">{user.description}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-300">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                        View Records
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="text-center mt-12 text-gray-500 text-sm">
                    <p>Click on a user card to view their time records</p>
                </div>
            </div>
        </div>
    );
}
