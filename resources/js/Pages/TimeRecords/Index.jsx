import { Link, useForm, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';

// Print Styles
const printStyles = `
    @media print {
        button, .no-print {
            display: none !important;
        }
        a[href^="/"] {
            display: none !important;
        }
        body {
            background: white !important;
        }
        .min-h-screen {
            min-height: auto !important;
            padding: 0 !important;
        }
        .max-w-4xl {
            max-width: 100% !important;
            margin: 0 !important;
        }
        .text-center {
            text-align: center !important;
        }
        table {
            width: 100% !important;
            margin: 0 auto !important;
        }
        .bg-gradient-to-r {
            background: #374151 !important;
        }
        input[type="file"] {
            display: none !important;
        }
        img {
            display: block !important;
        }
        .w-24 {
            width: 96px !important;
            height: 96px !important;
        }
    }
`;

// Skeleton Loading Component
function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-6 animate-pulse">
            <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-8 bg-gray-200 rounded w-32"></div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
                    <div className="flex gap-4">
                        <div className="h-12 bg-gray-200 rounded w-20"></div>
                        <div className="h-12 bg-gray-200 rounded w-20"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SkeletonTable() {
    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 animate-pulse">
            <div className="flex justify-between items-center mb-6">
                <div className="h-6 bg-gray-200 rounded w-32"></div>
                <div className="h-10 bg-gray-200 rounded w-24"></div>
            </div>
            <div className="space-y-3">
                <div className="h-10 bg-gray-100 rounded"></div>
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-12 bg-gray-50 rounded"></div>
                ))}
            </div>
        </div>
    );
}

// Circular Progress Component
function CircularProgress({ percentage, size = 96, strokeWidth = 8, color = "#93c5fd" }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                <defs>
                    <linearGradient id={`gradient-${percentage}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={color} stopOpacity="1" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.5" />
                    </linearGradient>
                    <filter id={`wave-${percentage}`}>
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.015"
                            numOctaves="3"
                            result="noise"
                        >
                            <animate
                                attributeName="baseFrequency"
                                values="0.015;0.025;0.015"
                                dur="2s"
                                repeatCount="indefinite"
                            />
                        </feTurbulence>
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="noise"
                            scale="6"
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>
                </defs>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#e5e7eb"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={`url(#gradient-${percentage})`}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    filter={`url(#wave-${percentage})`}
                    className="transition-all duration-700 ease-in-out"
                />
            </svg>
            <div className="absolute text-center">
                <span className="text-lg font-bold text-gray-400">{Math.round(percentage)}%</span>
            </div>
        </div>
    );
}

export default function Index({ timeRecords, targetHours, profilePhoto: initialProfilePhoto, userName, userId }) {
    const { delete: destroy, patch } = useForm();
    const { props } = usePage();
    const [isLoading, setIsLoading] = useState(true);
    const [editingTarget, setEditingTarget] = useState(false);
    const [tempTargetHours, setTempTargetHours] = useState(targetHours || 200);
    const [editingName, setEditingName] = useState(false);
    const [tempUserName, setTempUserName] = useState(userName || 'Main User');
    const [isSavingName, setIsSavingName] = useState(false);
    const [profilePhoto, setProfilePhoto] = useState(initialProfilePhoto);
    const [showTimeRecords, setShowTimeRecords] = useState(true);
    const [isImporting, setIsImporting] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState('all');

    const totalMinutes = timeRecords?.reduce((sum, record) => sum + (record.total_minutes || 0), 0) || 0;
    const totalHours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;
    const effectiveTargetHours = targetHours || 200;
    const completionPercentage = effectiveTargetHours > 0 ? Math.min((totalHours / effectiveTargetHours) * 100, 100) : 0;
    const remainingHours = Math.max(0, effectiveTargetHours - totalHours);
    // Calculate days needed excluding weekends (8 hours per working day, 5 working days per week)
    const daysNeeded = remainingHours > 0 ? Math.ceil(remainingHours / 8) : 0;

    // Calculate estimated end date based on 2026 calendar (excluding Friday, Saturday, and Sunday)
    const calculateEstimatedEndDate = (workingDays) => {
        if (workingDays === 0) return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        
        let currentDate = new Date();
        let daysAdded = 0;
        
        while (daysAdded < workingDays) {
            currentDate.setDate(currentDate.getDate() + 1);
            const dayOfWeek = currentDate.getDay();
            // Skip Friday (5), Saturday (6), and Sunday (0)
            if (dayOfWeek !== 0 && dayOfWeek !== 5 && dayOfWeek !== 6) {
                daysAdded++;
            }
        }
        
        return currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    
    const estimatedEndDate = calculateEstimatedEndDate(daysNeeded);

    // Filter records by month
    const filteredRecords = selectedMonth === 'all' 
        ? timeRecords 
        : timeRecords?.filter(record => {
            const recordDate = new Date(record.record_date);
            return recordDate.getMonth() + 1 === parseInt(selectedMonth);
        }) || [];

    // Get unique months from records for dropdown
    const availableMonths = timeRecords?.reduce((months, record) => {
        const date = new Date(record.record_date);
        const monthKey = `${date.getMonth() + 1}`;
        if (!months.includes(monthKey)) {
            months.push(monthKey);
        }
        return months;
    }, []).sort() || [];

    const monthNames = {
        '1': 'January', '2': 'February', '3': 'March', '4': 'April',
        '5': 'May', '6': 'June', '7': 'July', '8': 'August',
        '9': 'September', '10': 'October', '11': 'November', '12': 'December'
    };

    useEffect(() => {
        // Simulate loading for skeleton effect
        const timer = setTimeout(() => setIsLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Are you sure?',
            text: 'You won\'t be able to revert this!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                destroy(`/time-records/${id}`);
            }
        });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        
        console.log('Bulk delete called with IDs:', selectedIds);
        
        Swal.fire({
            title: 'Are you sure?',
            text: `You are about to delete ${selectedIds.length} record(s). You won\'t be able to revert this!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete them!'
        }).then((result) => {
            if (result.isConfirmed) {
                console.log('Sending bulk delete request...');
                router.post('/time-records/bulk-delete', {
                    ids: selectedIds,
                    user_id: userId,
                }, {
                    onSuccess: () => {
                        console.log('Bulk delete successful');
                        setSelectedIds([]);
                        Swal.fire({
                            icon: 'success',
                            title: 'Deleted!',
                            text: 'Selected records have been deleted.',
                            confirmButtonColor: '#10b981'
                        });
                    },
                    onError: (errors) => {
                        console.error('Bulk delete error:', errors);
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Failed to delete records. Please try again.',
                            confirmButtonColor: '#ef4444'
                        });
                    }
                });
            }
        });
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(timeRecords?.map(r => r.id) || []);
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const formatTime12Hour = (time24) => {
        if (!time24) return '-';
        const [hours, minutes] = time24.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    const handleTargetUpdate = () => {
        console.log('handleTargetUpdate called, tempTargetHours:', tempTargetHours);
        if (tempTargetHours >= 1 && tempTargetHours <= 1000) {
            router.patch(`/time-records/update-target`, {
                target_hours: parseInt(tempTargetHours),
            }, {
                onSuccess: (page) => {
                    console.log('onSuccess called, new props:', page.props);
                    setEditingTarget(false);
                    setTempTargetHours(targetHours);
                },
                onError: (errors) => {
                    console.error('onError called:', errors);
                },
            });
        }
    };

    const handleNameUpdate = () => {
        if (tempUserName.trim()) {
            setIsSavingName(true);
            router.post('/time-records/update-user-name', {
                user_name: tempUserName,
                is_main_user: true,
            }, {
                onSuccess: () => {
                    setIsSavingName(false);
                    setEditingName(false);
                },
                onError: (errors) => {
                    setIsSavingName(false);
                    console.error('Name update failed:', errors);
                },
            });
        }
    };

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result;
                setProfilePhoto(base64);
                router.post('/time-records/update-profile-photo', {
                    profile_photo: base64,
                    user_id: userId,
                }, {
                    onSuccess: () => {
                        console.log('Profile photo saved successfully');
                    },
                    onError: (errors) => {
                        console.error('Profile photo save failed:', errors);
                    },
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleExcelUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsImporting(true);

        Swal.fire({
            title: 'Importing...',
            text: 'Please wait while we import your time records',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(sheet);

            // Convert Excel data to the format expected by backend
            const records = jsonData.map(row => {
                // Parse date from Excel (Excel stores dates as numbers)
                let recordDate = row['Date'] || row['date'];
                if (typeof recordDate === 'number') {
                    const excelDate = new Date((recordDate - 25569) * 86400 * 1000);
                    recordDate = excelDate.toISOString().split('T')[0];
                }

                // Parse morning times
                const morningTimeIn = parseExcelTime(row['Morning Time In'] || row['morning_time_in']);
                const morningTimeOut = parseExcelTime(row['Morning Time Out'] || row['morning_time_out']);

                // Parse afternoon times
                const afternoonTimeIn = parseExcelTime(row['Afternoon Time In'] || row['afternoon_time_in']);
                const afternoonTimeOut = parseExcelTime(row['Afternoon Time Out'] || row['afternoon_time_out']);

                return {
                    record_date: recordDate,
                    morning_time_in: morningTimeIn,
                    morning_time_out: morningTimeOut,
                    afternoon_time_in: afternoonTimeIn,
                    afternoon_time_out: afternoonTimeOut,
                };
            }).filter(record => record.record_date);

            // Send to backend
            router.post('/time-records/bulk', {
                records: records,
                user_id: userId,
            }, {
                onSuccess: () => {
                    setIsImporting(false);
                    Swal.fire({
                        icon: 'success',
                        title: 'Success!',
                        text: 'Time records imported successfully!',
                        confirmButtonColor: '#10b981'
                    });
                },
                onError: (errors) => {
                    setIsImporting(false);
                    console.error('Import failed:', errors);
                    Swal.fire({
                        icon: 'error',
                        title: 'Import Failed',
                        text: 'Failed to import time records. Please check the file format.',
                        confirmButtonColor: '#ef4444'
                    });
                },
            });
        };
        reader.readAsBinaryString(file);
    };

    const parseExcelTime = (timeValue) => {
        if (!timeValue) return null;
        
        // If it's already a string in HH:mm format, return it
        if (typeof timeValue === 'string') {
            if (timeValue.includes(':')) {
                return timeValue;
            }
            return null;
        }

        // If it's a number (Excel time format)
        if (typeof timeValue === 'number') {
            const totalSeconds = timeValue * 86400;
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        }

        return null;
    };

    const handleExportToExcel = () => {
        const dataToExport = filteredRecords.map(record => ({
            'Date': new Date(record.record_date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            }),
            'Morning Time In': formatTime12Hour(record.morning_time_in),
            'Morning Time Out': formatTime12Hour(record.morning_time_out),
            'Afternoon Time In': formatTime12Hour(record.afternoon_time_in),
            'Afternoon Time Out': formatTime12Hour(record.afternoon_time_out),
            'Total Hours': record.total_minutes ? `${Math.floor(record.total_minutes / 60)}h ${record.total_minutes % 60}m` : '-'
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        
        // Set column widths
        const colWidths = [
            { wch: 30 }, // Date
            { wch: 15 }, // Morning Time In
            { wch: 15 }, // Morning Time Out
            { wch: 15 }, // Afternoon Time In
            { wch: 15 }, // Afternoon Time Out
            { wch: 12 }, // Total Hours
        ];
        worksheet['!cols'] = colWidths;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Time Records');
        
        const fileName = `time_records_${selectedMonth === 'all' ? 'all' : monthNames[selectedMonth]}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(workbook, fileName);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-4xl mx-auto">
                    {/* Header Skeleton with Gradient */}
                    <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-2xl p-8 mb-8 text-white relative overflow-hidden animate-pulse">
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <div className="h-8 bg-gray-600 rounded w-48 mb-2"></div>
                                <div className="h-4 bg-gray-600 rounded w-64"></div>
                            </div>
                            {/* Profile Photo Circle Skeleton */}
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 border-4 border-white shadow-lg"></div>
                        </div>
                    </div>
                    <SkeletonCard />
                    <SkeletonTable />
                </div>
            </div>
        );
    }

    return (
        <>
            <style>{printStyles}</style>
            <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Back to Home Button */}
                <Link
                    href="/select-user"
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 text-sm font-medium no-print"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Back to Home
                </Link>

                {/* Header with Gradient */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
                    <div className="flex items-center justify-between relative z-10">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Time Tracker</h1>
                            <div className="flex items-center gap-2">
                                {editingName ? (
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={tempUserName}
                                            onChange={(e) => setTempUserName(e.target.value)}
                                            className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-900"
                                            placeholder="Enter your name"
                                            disabled={isSavingName}
                                        />
                                        <button
                                            onClick={handleNameUpdate}
                                            disabled={isSavingName}
                                            className="text-white hover:text-gray-200 text-sm font-bold disabled:opacity-50"
                                        >
                                            {isSavingName ? (
                                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                            ) : (
                                                '✓'
                                            )}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditingName(false);
                                                setTempUserName(userName || 'Main User');
                                            }}
                                            disabled={isSavingName}
                                            className="text-gray-300 hover:text-white text-sm font-bold disabled:opacity-50"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-gray-300">
                                        {userName || 'Main User'}
                                        <button
                                            onClick={() => {
                                                setEditingName(true);
                                                setTempUserName(userName || 'Main User');
                                            }}
                                            className="ml-2 text-gray-400 hover:text-white text-xs underline no-print"
                                        >
                                            Edit
                                        </button>
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Profile Photo Upload Circle */}
                        <div className="relative">
                            <label htmlFor="profile-upload" className="cursor-pointer">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 border-4 border-white shadow-lg overflow-hidden hover:from-gray-500 hover:to-gray-700 transition">
                                    {profilePhoto ? (
                                        <img
                                            src={profilePhoto}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                            </label>
                            <input
                                id="profile-upload"
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                className="hidden no-print"
                            />
                        </div>
                    </div>
                </div>

                {/* Target Hours & Progress Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-6">
                    <div className="flex items-center gap-6">
                        <CircularProgress
                            percentage={completionPercentage}
                            size={96}
                            strokeWidth={8}
                            color={completionPercentage >= 100 ? "#10b981" : "#3b82f6"}
                        />
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900 mb-2">OJT Progress</h3>
                                    <p className="text-xs text-gray-500">Note: Friday, Saturday, and Sunday are not included. Morning: 8am-12pm, Afternoon: 1pm-5pm</p>
                                </div>
                                <button
                                    onClick={() => window.print()}
                                    className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition flex items-center gap-2 text-sm font-medium no-print"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    Print / Save PDF
                                </button>
                            </div>

                            {/* Editable Target Hours */}
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-sm text-gray-500">Target Hours:</span>
                                {editingTarget ? (
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            value={tempTargetHours}
                                            onChange={(e) => setTempTargetHours(e.target.value)}
                                            className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                                            min="1"
                                            max="1000"
                                        />
                                        <button
                                            onClick={handleTargetUpdate}
                                            className="text-gray-900 hover:text-black text-sm font-bold"
                                        >
                                            ✓
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditingTarget(false);
                                                setTempTargetHours(targetHours);
                                            }}
                                            className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-900">{effectiveTargetHours} hrs</span>
                                        <button
                                            onClick={() => {
                                                setEditingTarget(true);
                                                setTempTargetHours(targetHours);
                                            }}
                                            className="text-gray-500 hover:text-gray-900 text-xs underline"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="flex gap-6">
                                <div className="text-center bg-blue-50 rounded-lg px-4 py-2">
                                    <p className="text-xl font-bold text-blue-400">{totalHours}</p>
                                    <p className="text-xs text-gray-500">Rendered</p>
                                </div>
                                <div className="text-center bg-green-50 rounded-lg px-4 py-2">
                                    <p className="text-xl font-bold text-green-400">{remainingHours}</p>
                                    <p className="text-xs text-gray-500">Remaining</p>
                                </div>
                                <div className="text-center bg-purple-50 rounded-lg px-4 py-2">
                                    <p className="text-xl font-bold text-purple-400">{daysNeeded}</p>
                                    <p className="text-xs text-gray-500">Working Days Needed</p>
                                </div>
                                <div className="text-center bg-orange-50 rounded-lg px-4 py-2">
                                    <p className="text-sm font-bold text-orange-400">{estimatedEndDate}</p>
                                    <p className="text-xs text-gray-500">Est. End Date</p>
                                </div>
                                <div className="text-center bg-gray-50 rounded-lg px-4 py-2">
                                    <p className="text-xl font-bold text-gray-400">{Math.round(completionPercentage)}%</p>
                                    <p className="text-xs text-gray-500">Complete</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Time Records Table */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-4">
                            <h2 className="text-xl font-bold text-gray-900">Time Records</h2>
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                            >
                                <option value="all">All Months</option>
                                {availableMonths.map(month => (
                                    <option key={month} value={month}>{monthNames[month]}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            {selectedIds.length > 0 && (
                                <button
                                    onClick={handleBulkDelete}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2 text-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Delete Selected ({selectedIds.length})
                                </button>
                            )}
                            <button
                                onClick={() => setShowTimeRecords(!showTimeRecords)}
                                className="bg-gray-200 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-300 transition flex items-center gap-2 text-sm"
                            >
                                {showTimeRecords ? 'Hide Records' : 'Show Records'}
                            </button>
                            <button
                                onClick={handleExportToExcel}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Export Excel
                            </button>
                            <div className="relative">
                                {isImporting ? (
                                    <button
                                        disabled
                                        className="bg-green-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm cursor-not-allowed"
                                    >
                                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Importing...
                                    </button>
                                ) : (
                                    <label htmlFor="excel-upload" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2 text-sm cursor-pointer">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                        </svg>
                                        Import Excel
                                    </label>
                                )}
                                <input
                                    id="excel-upload"
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={handleExcelUpload}
                                    disabled={isImporting}
                                    className="hidden"
                                />
                            </div>
                            <Link
                                href={`/time-records/create?user_id=${userId}`}
                                className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition flex items-center gap-2 text-sm"
                            >
                                <span>+</span> Add Record
                            </Link>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-gray-200">
                        {showTimeRecords ? (
                            <table className="w-full">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-left no-print">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.length > 0 && selectedIds.length === timeRecords?.length}
                                                onChange={handleSelectAll}
                                                className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Morning</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Afternoon</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Total</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredRecords?.map((record) => (
                                        <tr key={record.id} className={`hover:bg-gray-50 ${selectedIds.includes(record.id) ? 'bg-blue-50' : ''}`}>
                                            <td className="px-4 py-3 no-print">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.includes(record.id)}
                                                    onChange={() => handleSelectOne(record.id)}
                                                    className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {new Date(record.record_date).toLocaleDateString('en-US', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {formatTime12Hour(record.morning_time_in)} / {formatTime12Hour(record.morning_time_out)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {formatTime12Hour(record.afternoon_time_in)} / {formatTime12Hour(record.afternoon_time_out)}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                {record.total_minutes ? (() => {
                                                    const hours = Math.floor(record.total_minutes / 60);
                                                    const minutes = record.total_minutes % 60;
                                                    return `${hours}h ${minutes}m`;
                                                })() : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm space-x-2">
                                                <Link
                                                    href={`/time-records/${record.id}/edit`}
                                                    className="text-gray-600 hover:text-black font-medium text-xs"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(record.id)}
                                                    className="text-gray-400 hover:text-red-600 font-medium text-xs"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                Time records are hidden. Click "Show Records" to view them.
                            </div>
                        )}
                        {(!filteredRecords || filteredRecords.length === 0) && showTimeRecords && (
                            <div className="text-center py-8 text-gray-500">
                                {selectedMonth === 'all' 
                                    ? 'No time records yet. Click "Add Record" to create one.'
                                    : 'No time records for this month.'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            </div>
        </>
    );
}
