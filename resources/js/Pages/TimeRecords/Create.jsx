import { useForm, Link, router } from '@inertiajs/react';
import { useState } from 'react';

// Branded Spinner Component
function BrandedSpinner() {
    return (
        <div className="bg-white rounded-lg shadow p-12 flex flex-col items-center justify-center space-y-6">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
                <div className="w-16 h-16 border-4 border-gray-900 rounded-full absolute top-0 left-0 animate-spin border-t-transparent"></div>
            </div>
            <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-gray-900">Time Tracker</h3>
                <p className="text-sm text-gray-500">Saving your time records...</p>
            </div>
        </div>
    );
}

export default function Create({ userId: queryUserId }) {
    const userId = queryUserId || 1;
    const [isBulkMode, setIsBulkMode] = useState(false);
    const [isBulkSaving, setIsBulkSaving] = useState(false);
    const [bulkRecords, setBulkRecords] = useState([
        { record_date: '', morning_time_in: '', morning_time_out: '', afternoon_time_in: '', afternoon_time_out: '' }
    ]);

    const { data, setData, post, processing, errors } = useForm({
        record_date: '',
        morning_time_in: '',
        morning_time_out: '',
        afternoon_time_in: '',
        afternoon_time_out: '',
        target_hours: '',
        user_id: userId,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/time-records');
    };

    const handleBulkSubmit = (e) => {
        e.preventDefault();
        setIsBulkSaving(true);
        router.post('/time-records/bulk', { records: bulkRecords, user_id: userId }, {
            onSuccess: () => {
                console.log('Bulk records saved successfully');
                setIsBulkSaving(false);
            },
            onError: (errors) => {
                console.error('Bulk save failed:', errors);
                setIsBulkSaving(false);
            },
        });
    };

    const addBulkRow = () => {
        setBulkRecords([...bulkRecords, { record_date: '', morning_time_in: '', morning_time_out: '', afternoon_time_in: '', afternoon_time_out: '' }]);
    };

    const removeBulkRow = (index) => {
        if (bulkRecords.length > 1) {
            setBulkRecords(bulkRecords.filter((_, i) => i !== index));
        }
    };

    const updateBulkRecord = (index, field, value) => {
        const updated = [...bulkRecords];
        updated[index][field] = value;
        setBulkRecords(updated);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <Link
                            href={userId === 2 ? '/time-records/other-user' : '/time-records'}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900">Add Time Record</h1>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsBulkMode(!isBulkMode)}
                        className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition flex items-center gap-2 text-sm"
                    >
                        {isBulkMode ? (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                                </svg>
                                Switch to Single
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                                </svg>
                                Switch to Bulk
                            </>
                        )}
                    </button>
                </div>

            {!isBulkMode ? (
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 space-y-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">Record Date</label>
                    <input
                        type="date"
                        value={data.record_date}
                        onChange={(e) => setData('record_date', e.target.value)}
                        className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-gray-900 focus:ring-0 transition"
                    />
                    {errors.record_date && <p className="text-red-500 text-sm mt-1">{errors.record_date}</p>}
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Morning Time In</label>
                        <input
                            type="time"
                            value={data.morning_time_in}
                            onChange={(e) => setData('morning_time_in', e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-gray-900 focus:ring-0 transition"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Morning Time Out</label>
                        <input
                            type="time"
                            value={data.morning_time_out}
                            onChange={(e) => setData('morning_time_out', e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-gray-900 focus:ring-0 transition"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Afternoon Time In</label>
                        <input
                            type="time"
                            value={data.afternoon_time_in}
                            onChange={(e) => setData('afternoon_time_in', e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-gray-900 focus:ring-0 transition"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Afternoon Time Out</label>
                        <input
                            type="time"
                            value={data.afternoon_time_out}
                            onChange={(e) => setData('afternoon_time_out', e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-gray-900 focus:ring-0 transition"
                        />
                    </div>
                </div>

                {/* Auto-calculated Total Display */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                    <p className="text-base text-blue-900">
                        <span className="font-semibold">Total Time:</span> {' '}
                        {(() => {
                            let total = 0;
                            if (data.morning_time_in && data.morning_time_out) {
                                const morningIn = new Date(`2000-01-01T${data.morning_time_in}`);
                                const morningOut = new Date(`2000-01-01T${data.morning_time_out}`);
                                total += (morningOut - morningIn) / 60000;
                            }
                            if (data.afternoon_time_in && data.afternoon_time_out) {
                                const afternoonIn = new Date(`2000-01-01T${data.afternoon_time_in}`);
                                const afternoonOut = new Date(`2000-01-01T${data.afternoon_time_out}`);
                                total += (afternoonOut - afternoonIn) / 60000;
                            }
                            const hours = Math.floor(total / 60);
                            const minutes = total % 60;
                            return total > 0 ? `${hours}h ${minutes}m (${total} minutes)` : 'Enter time in/out to calculate';
                        })()}
                    </p>
                </div>

                <div className="flex gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={processing}
                        className="flex-1 bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition font-medium"
                    >
                        {processing ? 'Saving...' : 'Save'}
                    </button>
                    <Link
                        href={userId === 2 ? '/time-records/other-user' : '/time-records'}
                        className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium text-center"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
            ) : isBulkSaving ? (
                <BrandedSpinner />
            ) : (
                <form onSubmit={handleBulkSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 space-y-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Bulk Time Records</h2>
                        <button
                            type="button"
                            onClick={addBulkRow}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2 text-sm font-medium"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Row
                        </button>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-gray-200">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Morning In</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Morning Out</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Afternoon In</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Afternoon Out</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {bulkRecords.map((record, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <input
                                                type="date"
                                                value={record.record_date}
                                                onChange={(e) => updateBulkRecord(index, 'record_date', e.target.value)}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-gray-900 focus:ring-0 transition"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="time"
                                                value={record.morning_time_in}
                                                onChange={(e) => updateBulkRecord(index, 'morning_time_in', e.target.value)}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-gray-900 focus:ring-0 transition"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="time"
                                                value={record.morning_time_out}
                                                onChange={(e) => updateBulkRecord(index, 'morning_time_out', e.target.value)}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-gray-900 focus:ring-0 transition"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="time"
                                                value={record.afternoon_time_in}
                                                onChange={(e) => updateBulkRecord(index, 'afternoon_time_in', e.target.value)}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-gray-900 focus:ring-0 transition"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="time"
                                                value={record.afternoon_time_out}
                                                onChange={(e) => updateBulkRecord(index, 'afternoon_time_out', e.target.value)}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-gray-900 focus:ring-0 transition"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                type="button"
                                                onClick={() => removeBulkRow(index)}
                                                disabled={bulkRecords.length === 1}
                                                className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50 transition"
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="submit"
                            disabled={isBulkSaving}
                            className="flex-1 bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition font-medium"
                        >
                            {isBulkSaving ? 'Saving...' : 'Save All'}
                        </button>
                        <Link
                            href={userId === 2 ? '/time-records/other-user' : '/time-records'}
                            className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium text-center"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            )}
            </div>
        </div>
    );
}
