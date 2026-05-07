import { Link } from '@inertiajs/react';

export default function Welcome() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center px-4 py-8">
            <div className="bg-white/20 backdrop-blur-md border border-white/30 shadow-2xl rounded-2xl p-6 max-w-xl w-full text-center">
                <h1 className="text-3xl font-bold text-white mb-4 drop-shadow-lg">
                    Intern Management System
                </h1>

                <div className="flex flex-wrap gap-3 justify-center">
                    <Link
                        href="/time-records"
                        className="px-6 py-3 bg-white text-indigo-700 font-bold rounded-lg shadow-md hover:bg-indigo-50 transition-all duration-200"
                    >
                        Manage Time Records
                    </Link>
                </div>
            </div>
        </div>
    );
}