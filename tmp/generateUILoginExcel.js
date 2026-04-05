const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)){
    fs.mkdirSync(dataDir, { recursive: true });
}

const data = [
    {
        "testName": "EXCEL - Should login successfully with valid credentials",
        "username": "Admin",
        "password": "admin123",
        "isValid": true,
        "expectedMessage": "Dashboard"
    },
    {
        "testName": "EXCEL - Should reject login with completely blank fields",
        "username": "",
        "password": "",
        "isValid": false,
        "expectedMessage": "Required" // OrangeHRM's inline text for empty fields usually triggers Required banners
    }
];

const worksheet = xlsx.utils.json_to_sheet(data);
const workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, worksheet, "LoginCases");

const excelPath = path.join(dataDir, 'uiLoginData.xlsx');
xlsx.writeFile(workbook, excelPath);
console.log('Successfully created Excel UI file: ' + excelPath);
