'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Upload, FileText, X, Loader2, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

export default function PDFOrderUpload({ onOrderDataExtracted }) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [extractedData, setExtractedData] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
        setPreview(file.name);
      } else {
        toast.error('Please upload a PDF file');
      }
    }
  };

  const handleUploadAndExtract = async () => {
    if (!selectedFile) {
      toast.error('Please select a PDF file first');
      return;
    }

    try {
      setIsUploading(true);
      
      const formData = new FormData();
      formData.append('pdf', selectedFile);

      const response = await axios.post('/api/orders/extract-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('PDF data extracted successfully!');
      
      // Store extracted data to show preview
      setExtractedData(response.data);
      
      // Pass the extracted data back to parent component
      if (onOrderDataExtracted) {
        onOrderDataExtracted(response.data);
      }

      // Don't reset file - keep it to show success state
    } catch (error) {
      console.error('Failed to extract PDF data:', error);
      toast.error(error.response?.data?.error || 'Failed to extract data from PDF');
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setExtractedData(null);
  };

  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Quick Upload from PDF
        </CardTitle>
        <CardDescription>
          Upload a delivery note or order PDF to auto-fill the form
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="pdf-upload">Upload PDF Document</Label>
          <div className="mt-2">
            {!preview ? (
              <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 hover:bg-muted/50 transition-colors cursor-pointer">
                <input
                  id="pdf-upload"
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="pdf-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <FileText className="h-12 w-12 text-muted-foreground mb-2" />
                  <span className="text-sm text-muted-foreground text-center">
                    Click to upload PDF file
                  </span>
                  <span className="text-xs text-muted-foreground mt-1">
                    Supports delivery notes, invoices, and order forms
                  </span>
                </label>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
                <FileText className="h-8 w-8 text-blue-600" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{preview}</p>
                  <p className="text-xs text-muted-foreground">PDF document</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={removeFile}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {preview && (
          <Button 
            onClick={handleUploadAndExtract} 
            disabled={isUploading}
            className="w-full"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Extracting Data...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Extract Data from PDF
              </>
            )}
          </Button>
        )}

        {extractedData && (
          <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
              <h4 className="font-semibold text-green-900 dark:text-green-100">
                Data Extracted Successfully
              </h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              {extractedData.applicant?.name && (
                <div className="break-words">
                  <span className="text-muted-foreground">Name:</span>{' '}
                  <span className="font-medium">{extractedData.applicant.name}</span>
                </div>
              )}
              {extractedData.applicant?.mobile && (
                <div className="break-words">
                  <span className="text-muted-foreground">Mobile:</span>{' '}
                  <span className="font-medium">{extractedData.applicant.mobile}</span>
                </div>
              )}
              {extractedData.applicant?.cnic && (
                <div className="break-words">
                  <span className="text-muted-foreground">CNIC:</span>{' '}
                  <span className="font-medium">{extractedData.applicant.cnic}</span>
                </div>
              )}
              {extractedData.orderInfo?.consumerNo && (
                <div className="break-words">
                  <span className="text-muted-foreground">Consumer No:</span>{' '}
                  <span className="font-medium">{extractedData.orderInfo.consumerNo}</span>
                </div>
              )}
              {extractedData.orderInfo?.model && (
                <div className="break-words">
                  <span className="text-muted-foreground">Model:</span>{' '}
                  <span className="font-medium">{extractedData.orderInfo.model}</span>
                </div>
              )}
            </div>
            <p className="text-xs text-green-700 dark:text-green-300 mt-3">
              ✓ Form has been auto-filled. Switch to "Manual Entry" tab to review and edit.
            </p>
          </div>
        )}

        <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
          <p className="font-semibold mb-1">💡 Tips:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Upload clear, readable PDF documents</li>
            <li>System will automatically extract applicant details, order info, and more</li>
            <li>Review and edit extracted data before saving</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
