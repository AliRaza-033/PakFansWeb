import { NextResponse } from 'next/server';
import { extractText } from 'unpdf';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const pdf = formData.get('pdf');

    if (!pdf) {
      return NextResponse.json(
        { error: 'No PDF file provided' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await pdf.arrayBuffer();
    const uint8Array = new Uint8Array(bytes);

    // Parse PDF to extract text
    const { text } = await extractText(uint8Array);
    
    // Join array of text into single string
    const fullText = Array.isArray(text) ? text.join('\n') : text;

    console.log('Extracted PDF Text:', fullText);

    // Extract data using regex patterns
    const extractedData = {
      applicant: {
        name: extractField(fullText, ['name', 'applicant name', 'customer name']) || '',
        fatherName: extractField(fullText, ['father name', "father's name", 'guardian name']) || '',
        mobile: extractMobile(fullText) || '',
        cnic: extractCNIC(fullText) || '',
        email: extractEmail(fullText) || '',
        address: extractField(fullText, ['address', 'residential address', 'home address']) || '',
        city: extractField(fullText, ['city', 'district']) || '',
      },
      orderInfo: {
        orderId: extractField(fullText, ['order id', 'order no', 'order number', 'reference no']) || `ORD-${Date.now()}`,
        consumerNo: extractField(fullText, ['consumer no', 'consumer number', 'consumer id', 'account no']) || '',
        electricityCompany: extractField(fullText, ['company', 'electricity company', 'power company', 'utility']) || '',
        model: extractField(fullText, ['model', 'fan model', 'product model']) || '',
        color: extractField(fullText, ['color', 'colour', 'fan color', 'fan model color']) || '',
        qty: extractNumber(fullText, ['quantity', 'qty', 'units']) || 1,
      },
    };

    console.log('Extracted Data:', extractedData);

    return NextResponse.json(extractedData);
  } catch (error) {
    console.error('PDF extraction error:', error);
    return NextResponse.json(
      { error: 'Failed to extract data from PDF' },
      { status: 500 }
    );
  }
}

// Helper functions to extract specific data types from text
function extractField(text, keywords) {
  for (const keyword of keywords) {
    // Create regex pattern: keyword followed by : or = or space, then capture the value
    const patterns = [
      new RegExp(`${keyword}\\s*[:\\-=]?\\s*([^\\n\\r]+)`, 'i'),
      new RegExp(`${keyword}\\s+([^\\n\\r:]+)`, 'i'),
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim().replace(/[:\-=]/g, '').trim();
      }
    }
  }
  return null;
}

function extractMobile(text) {
  // Match Pakistani mobile numbers: 03XX-XXXXXXX or 923XXXXXXXXX
  const patterns = [
    /(\+92|92|0)?3[0-9]{2}[\s\-]?[0-9]{7}/g,
    /mobile\s*[:\-=]?\s*(\+92|92|0)?3[0-9]{9}/i,
    /phone\s*[:\-=]?\s*(\+92|92|0)?3[0-9]{9}/i,
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      // Clean and format the number
      let number = match[0].replace(/[^\d]/g, '');
      if (number.startsWith('92')) {
        number = '0' + number.slice(2);
      }
      return number;
    }
  }
  return null;
}

function extractCNIC(text) {
  // Match Pakistani CNIC: XXXXX-XXXXXXX-X
  const patterns = [
    /\b\d{5}[\s\-]?\d{7}[\s\-]?\d{1}\b/g,
    /cnic\s*[:\-=]?\s*(\d{5}[\s\-]?\d{7}[\s\-]?\d{1})/i,
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      // Clean and format: XXXXX-XXXXXXX-X
      const numbers = match[0].replace(/[^\d]/g, '');
      if (numbers.length === 13) {
        return `${numbers.slice(0, 5)}-${numbers.slice(5, 12)}-${numbers.slice(12)}`;
      }
    }
  }
  return null;
}

function extractEmail(text) {
  const pattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const match = text.match(pattern);
  return match ? match[0] : null;
}

function extractNumber(text, keywords) {
  for (const keyword of keywords) {
    const pattern = new RegExp(`${keyword}\\s*[:\\-=]?\\s*(\\d+)`, 'i');
    const match = text.match(pattern);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
  }
  return null;
}
