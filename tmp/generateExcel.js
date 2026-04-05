const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)){
    fs.mkdirSync(dataDir, { recursive: true });
}

const data = [
    {
        "testName": "EXCEL - Create valid Rubber Chicken",
        "id": 201,
        "productName": "Fantastic Rubber Chicken",
        "description": "Handmade Rubber Chicken",
        "category": "Licensed Frozen Towels"
    },
    {
        "testName": "EXCEL - Create valid Granite Soap",
        "id": 202,
        "productName": "Sleek Granite Soap",
        "description": "Refined Granite Soap",
        "category": "Sleek Steel Computer"
    },
    {
        "testName": "EXCEL - Create valid Plastic Keyboard",
        "id": 203,
        "productName": "Gorgeous Plastic Keyboard",
        "description": "Unbranded Plastic Keyboard",
        "category": "Rustic Soft Sausages"
    }
];

const worksheet = xlsx.utils.json_to_sheet(data);
const workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, worksheet, "Products");

const excelPath = path.join(dataDir, 'productData.xlsx');
xlsx.writeFile(workbook, excelPath);
console.log('Successfully created Excel file: ' + excelPath);
