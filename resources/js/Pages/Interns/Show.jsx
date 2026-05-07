import { Link } from '@inertiajs/react';

export default function Show({ intern }) {
    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <Link href="/interns" className="text-gray-600 hover:text-gray-900">
                    &larr; Back
                </Link>
                <h1 className="text-2xl font-bold">Intern Details</h1>
            </div>

            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="text-sm text-gray-500">Name</label>
                        <p className="font-medium">{intern.first_name} {intern.last_name}</p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-500">Email</label>
                        <p className="font-medium">{intern.email}</p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-500">Phone</label>
                        <p className="font-medium">{intern.phone || '-'}</p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-500">Department</label>
                        <p className="font-medium">{intern.department || '-'}</p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-500">Start Date</label>
                        <p className="font-medium">{intern.start_date}</p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-500">End Date</label>
                        <p className="font-medium">{intern.end_date || '-'}</p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-500">Status</label>
                        <p>
                            <span className={`px-2 py-1 text-xs rounded ${intern.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {intern.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {/* OJT Progress Card */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-bold mb-4">OJT Progress</h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{intern.total_rendered_hours || 0}</p>
                        <p className="text-sm text-gray-500">Hours Rendered</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-bold text-gray-600">{intern.target_hours || 200}</p>
                        <p className="text-sm text-gray-500">Target Hours</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">{intern.remaining_hours || 0}</p>
                        <p className="text-sm text-gray-500">Remaining</p>
                    </div>
                </div>
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                        className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(intern.completion_percentage || 0, 100)}%` }}
                    ></div>
                </div>
                <p className="text-center text-sm text-gray-600 mt-2">
                    {intern.completion_percentage || 0}% Complete
                </p>
            </div>

            <h2 className="text-xl font-bold mb-4">Time Records</h2>
            {intern.time_records.length === 0 ? (
                <p className="text-gray-500">No time records found.</p>
            ) : (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Morning</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Afternoon</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Total (min)</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {intern.time_records.map((record) => (
                                <tr key={record.id}>
                                    <td className="px-6 py-4 text-sm">{record.record_date}</td>
                                    <td className="px-6 py-4 text-sm">
                                        {record.morning_time_in || '-'} / {record.morning_time_out || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {record.afternoon_time_in || '-'} / {record.afternoon_time_out || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm">{record.total_minutes || '-'}</td>
                                    <td className="px-6 py-4 text-sm">{record.remarks || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
