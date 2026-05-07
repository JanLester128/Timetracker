import XLSX from 'xlsx';

// Create sample data
const data = [
    {
        'Date': '2024-01-15',
        'Morning Time In': '08:00',
        'Morning Time Out': '12:00',
        'Afternoon Time In': '13:00',
        'Afternoon Time Out': '17:00'
    },
    {
        'Date': '2024-01-16',
        'Morning Time In': '08:30',
        'Morning Time Out': '12:30',
        'Afternoon Time In': '13:30',
        'Afternoon Time Out': '17:30'
    },
    {
        'Date': '2024-01-17',
        'Morning Time In': '09:00',
        'Morning Time Out': '12:00',
        'Afternoon Time In': '13:00',
        'Afternoon Time Out': '17:00'
    }
];

// Create workbook
const worksheet = XLSX.utils.json_to_sheet(data);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Time Records');

// Write file
XLSX.writeFile(workbook, 'time_records_template.xlsx');

console.log('Template created: time_records_template.xlsx');
