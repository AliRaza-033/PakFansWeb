'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import Image from 'next/image';
import { useUser } from '@clerk/nextjs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';

const installationSchema = z.object({
  oldFanImages: z.array(z.instanceof(File)).min(1, 'At least one old fan image is required'),
  newFanImages: z.array(z.instanceof(File)).min(1, 'At least one new fan image is required'),
});

export default function InstallationDialog({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [oldFanPreviews, setOldFanPreviews] = useState([]);
  const [newFanPreviews, setNewFanPreviews] = useState([]);
  const [oldFanFiles, setOldFanFiles] = useState([]);
  const [newFanFiles, setNewFanFiles] = useState([]);
  const { user } = useUser();

  // Load existing images when editing
  useEffect(() => {
    if (order && open) {
      console.log('Installation Dialog - Order data:', {
        hasInstallation: order.workflow?.installation,
        installationImages: order.installationImages,
        oldFanCount: order.installationImages?.oldFan?.length || 0,
        newFanCount: order.installationImages?.newFan?.length || 0
      });

      if (order.workflow?.installation) {
        // Show existing images if available
        const oldImages = order.installationImages?.oldFan || [];
        const newImages = order.installationImages?.newFan || [];
        
        console.log('Loading existing images:', { oldImages, newImages });
        
        if (oldImages.length > 0) {
          setOldFanPreviews(oldImages);
        } else {
          setOldFanPreviews([]);
        }
        if (newImages.length > 0) {
          setNewFanPreviews(newImages);
        } else {
          setNewFanPreviews([]);
        }
      } else {
        // Reset when opening for new installation
        setOldFanPreviews([]);
        setNewFanPreviews([]);
      }
      setOldFanFiles([]);
      setNewFanFiles([]);
    }
  }, [order, open]);

  const handleOldFanFiles = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setOldFanFiles(files);
      
      // Create blob URLs for new files
      const previews = files.map(file => URL.createObjectURL(file));
      setOldFanPreviews(previews);
    }
  };

  const handleNewFanFiles = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setNewFanFiles(files);
      
      // Create blob URLs for new files
      const previews = files.map(file => URL.createObjectURL(file));
      setNewFanPreviews(previews);
    }
  };

  const removeOldFanImage = (index) => {
    const preview = oldFanPreviews[index];
    // Only revoke blob URLs (not Cloudinary URLs)
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    const newFiles = oldFanFiles.filter((_, i) => i !== index);
    const newPreviews = oldFanPreviews.filter((_, i) => i !== index);
    setOldFanFiles(newFiles);
    setOldFanPreviews(newPreviews);
  };

  const removeNewFanImage = (index) => {
    const preview = newFanPreviews[index];
    // Only revoke blob URLs (not Cloudinary URLs)
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    const newFiles = newFanFiles.filter((_, i) => i !== index);
    const newPreviews = newFanPreviews.filter((_, i) => i !== index);
    setNewFanFiles(newFiles);
    setNewFanPreviews(newPreviews);
  };

  const onSubmit = async () => {
    try {
      // When editing, allow keeping existing images
      const hasExistingOld = order.installationImages?.oldFan?.length > 0;
      const hasExistingNew = order.installationImages?.newFan?.length > 0;
      
      if (!hasExistingOld && oldFanFiles.length === 0) {
        toast.error('Please upload old fan images');
        return;
      }
      if (!hasExistingNew && newFanFiles.length === 0) {
        toast.error('Please upload new fan images');
        return;
      }

      setIsLoading(true);

      let oldFanImages = order.installationImages?.oldFan || [];
      let newFanImages = order.installationImages?.newFan || [];

      // Only upload if new files are selected
      if (oldFanFiles.length > 0 || newFanFiles.length > 0) {
        const formData = new FormData();
        oldFanFiles.forEach(file => formData.append('oldFanImages', file));
        newFanFiles.forEach(file => formData.append('newFanImages', file));

        const uploadResponse = await axios.post(
          `/api/orders/upload-installation-images`,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          }
        );

        // Use new images if uploaded, otherwise keep existing
        if (oldFanFiles.length > 0) {
          oldFanImages = uploadResponse.data.oldFansImages;
        }
        if (newFanFiles.length > 0) {
          newFanImages = uploadResponse.data.newFansImages;
        }
      }

      await axios.put(`/api/orders/${order._id}`, {
        'installationImages.oldFan': oldFanImages,
        'installationImages.newFan': newFanImages,
        'workflow.installation': true,
        'installedBy.email': user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
        'installedBy.role': user?.publicMetadata?.role || 'admin',
        'installedBy.installedAt': new Date(),
      });

      toast.success('Installation completed successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to complete installation:', error);
      toast.error(error.response?.data?.error || 'Failed to complete installation');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    // Only revoke blob URLs (not Cloudinary URLs)
    oldFanPreviews.forEach(url => {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    newFanPreviews.forEach(url => {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    setOldFanPreviews([]);
    setNewFanPreviews([]);
    setOldFanFiles([]);
    setNewFanFiles([]);
    onClose();
  };

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {order?.workflow?.installation ? 'Edit Installation Details' : 'Record Installation'}
          </DialogTitle>
          <DialogDescription>
            {order?.workflow?.installation ? (
              <span>
                Editing installation for Order #{order.orderInfo.orderId}
                {order.installationImages?.oldFan?.length > 0 && order.installationImages?.newFan?.length > 0 && (
                  <span className="ml-2 text-green-600 font-medium">
                    • Existing images loaded ({order.installationImages.oldFan.length} old + {order.installationImages.newFan.length} new)
                  </span>
                )}
              </span>
            ) : (
              <span>Upload old and new fan images for Order #{order.orderInfo.orderId}</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Old Fan Images */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="oldFanImages">Old Fan Images *</Label>
              {order?.workflow?.installation && oldFanPreviews.length > 0 && oldFanFiles.length === 0 && (
                <span className="text-xs text-green-600 font-medium">
                  ✓ {oldFanPreviews.length} existing images loaded
                </span>
              )}
            </div>
            <div className="mt-2">
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <input
                  id="oldFanImages"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleOldFanFiles}
                  className="hidden"
                />
                <label
                  htmlFor="oldFanImages"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload old fan images
                  </span>
                </label>
              </div>
              
              {oldFanPreviews.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">
                    {oldFanFiles.length > 0 ? 'New Images Selected' : 'Current Images'} ({oldFanPreviews.length})
                  </p>
                  <div className="grid grid-cols-3 gap-4">
                    {oldFanPreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <Image
                          src={preview}
                          alt={`Old fan ${index + 1}`}
                          width={200}
                          height={200}
                          className="rounded-lg object-cover w-full h-40 border-2"
                        />
                        <button
                          type="button"
                          onClick={() => removeOldFanImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* New Fan Images */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="newFanImages">New Fan Images *</Label>
              {order?.workflow?.installation && newFanPreviews.length > 0 && newFanFiles.length === 0 && (
                <span className="text-xs text-green-600 font-medium">
                  ✓ {newFanPreviews.length} existing images loaded
                </span>
              )}
            </div>
            <div className="mt-2">
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <input
                  id="newFanImages"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleNewFanFiles}
                  className="hidden"
                />
                <label
                  htmlFor="newFanImages"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload new fan images
                  </span>
                </label>
              </div>
              
              {newFanPreviews.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">
                    {newFanFiles.length > 0 ? 'New Images Selected' : 'Current Images'} ({newFanPreviews.length})
                  </p>
                  <div className="grid grid-cols-3 gap-4">
                    {newFanPreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <Image
                          src={preview}
                          alt={`New fan ${index + 1}`}
                          width={200}
                          height={200}
                          className="rounded-lg object-cover w-full h-40 border-2"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewFanImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-semibold">Order Details</h4>
            <div className="text-sm space-y-1">
              <p><span className="text-muted-foreground">Customer:</span> {order.applicant.name}</p>
              <p><span className="text-muted-foreground">Consumer No:</span> {order.orderInfo.consumerNo}</p>
              <p><span className="text-muted-foreground">Quantity:</span> {order.orderInfo.qty} fans</p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            onClick={onSubmit} 
            disabled={isLoading || (oldFanPreviews.length === 0 || newFanPreviews.length === 0)}
          >
            {isLoading ? 'Uploading...' : order?.workflow?.installation ? 'Update Installation' : 'Complete Installation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
