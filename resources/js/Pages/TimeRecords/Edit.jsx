import { useForm, Link } from '@inertiajs/react';

export default function Edit({ timeRecord }) {
    const userId = timeRecord.user_id || 1;
    // Format time to HH:MM (remove seconds from HH:MM:SS)
    const formatTime = (time) => {
        if (!time) return '';
        return time.substring(0, 5); // Takes only HH:MM from HH:MM:SS
    };

    // Format date to YYYY-MM-DD for HTML date input
    const formatDate = (date) => {
        if (!date) return '';
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const { data, setData, put, processing, errors } = useForm({
        record_date: formatDate(timeRecord.record_date),
        morning_time_in: formatTime(timeRecord.morning_time_in),
        morning_time_out: formatTime(timeRecord.morning_time_out),
        afternoon_time_in: formatTime(timeRecord.afternoon_time_in),
        afternoon_time_out: formatTime(timeRecord.afternoon_time_out),
        target_hours: timeRecord.target_hours || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/time-records/${timeRecord.id}`);
    };

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <Link href={userId === 2 ? '/time-records/other-user' : '/time-records'} className="text-gray-600 hover:text-gray-900">
                    &larr; Back
                </Link>
                <h1 className="text-2xl font-bold">Edit Time Record</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Record Date</label>
                    <input
                        type="date"
                        value={data.record_date}
                        onChange={(e) => setData('record_date', e.target.value)}
                        className="w-full border rounded px-3 py-2"
                    />
                    {errors.record_date && <p className="text-red-500 text-sm mt-1">{errors.record_date}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Morning Time In</label>
                        <input
                            type="time"
                            value={data.morning_time_in}
                            onChange={(e) => setData('morning_time_in', e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Morning Time Out</label>
                        <input
                            type="time"
                            value={data.morning_time_out}
                            onChange={(e) => setData('morning_time_out', e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Afternoon Time In</label>
                        <input
                            type="time"
                            value={data.afternoon_time_in}
                            onChange={(e) => setData('afternoon_time_in', e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Afternoon Time Out</label>
                        <input
                            type="time"
                            value={data.afternoon_time_out}
                            onChange={(e) => setData('afternoon_time_out', e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>
                </div>

                {/* Auto-calculated Total Display */}
                <div className="bg-blue-50 rounded p-4">
                    <p className="text-sm text-blue-800">
                        <span className="font-medium">Total Time:</span> {' '}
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
                    <p className="text-xs text-blue-600 mt-1">
                        (Auto-calculated when you save)
                    </p>
                </div>

                <div className="flex gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        Update
                    </button>
                    <Link
                        href={userId === 2 ? '/time-records/other-user' : '/time-records'}
                        className="bg-gray-300 text-gray-700 px-6 py-2 rounded hover:bg-gray-400"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}
