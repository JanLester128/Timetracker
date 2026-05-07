import { Link, useForm } from '@inertiajs/react';

export default function Index({ interns }) {
    const { delete: destroy } = useForm();

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this intern?')) {
            destroy(`/interns/${id}`);
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Interns</h1>
                <Link
                    href="/interns/create"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Add Intern
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Name</th>
                            <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                            <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Department</th>
                            <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                            <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {interns.map((intern) => (
                            <tr key={intern.id}>
                                <td className="px-6 py-4 text-sm text-gray-900">
                                    {intern.first_name} {intern.last_name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">{intern.email}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{intern.department || '-'}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs rounded ${intern.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {intern.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm space-x-2">
                                    <Link
                                        href={`/interns/${intern.id}`}
                                        className="text-blue-600 hover:text-blue-800"
                                    >
                                        View
                                    </Link>
                                    <Link
                                        href={`/interns/${intern.id}/edit`}
                                        className="text-yellow-600 hover:text-yellow-800"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(intern.id)}
                                        className="text-red-600 hover:text-red-800"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
