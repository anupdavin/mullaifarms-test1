import React, { useState } from 'react';
import axios from 'axios';
import { FaImage, FaTrash, FaCloudUploadAlt } from 'react-icons/fa';

interface ImageUploadProps {
  onUploadComplete: (url: string) => void;
  currentUrl?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onUploadComplete, currentUrl }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image file must be less than 10MB');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const baseUrl = (window.location.hostname === 'mullaifarms.com' || window.location.hostname.includes('mullaifarms.com'))
        ? 'https://api.mullaifarms.com'
        : 'http://localhost:8080';

      const response = await axios.post(
        `${baseUrl}/api/files/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: token ? `Bearer ${token}` : '',
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
            setUploadProgress(percentCompleted);
          }
        }
      );
      onUploadComplete(response.data.url);
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to upload image. Please try again.';
      alert('Failed to upload image: ' + errorMessage);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    onUploadComplete('');
  };

  return (
    <div className="space-y-3">
      {preview ? (
        <div className="relative group">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-48 object-cover rounded-lg border-2 border-blue-300 shadow-md"
          />
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-all shadow-lg hover:scale-110"
            title="Remove image"
          >
            <FaTrash />
          </button>
          <div className="absolute bottom-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg">
            <FaImage />
            Image Ready
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {uploading ? (
            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 text-center">
              <FaCloudUploadAlt className="mx-auto text-4xl text-blue-500 animate-bounce mb-2" />
              <p className="text-blue-600 font-semibold mb-2">Uploading... {uploadProgress}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          ) : (
            <>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="block w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-4 px-6 rounded-lg cursor-pointer transition-all shadow-md hover:shadow-lg hover:scale-105 font-semibold text-center"
              >
                <div className="flex items-center justify-center gap-2">
                  <FaCloudUploadAlt className="text-2xl" />
                  <span className="text-lg">Upload Image from Device</span>
                </div>
                <p className="text-xs mt-1 text-blue-100">PNG, JPG, JPEG, GIF (Max 10MB)</p>
              </label>

              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="w-full bg-white border-2 border-blue-300 text-blue-600 hover:bg-blue-50 py-3 px-6 rounded-lg transition-all font-semibold"
              >
                {showUrlInput ? '✕ Hide URL Input' : '🔗 Or Use Image URL'}
              </button>

              {showUrlInput && (
                <input
                  type="url"
                  value={currentUrl || ''}
                  onChange={(e) => {
                    setPreview(e.target.value);
                    onUploadComplete(e.target.value);
                  }}
                  placeholder="Paste image URL here (e.g., https://...)"
                  className="w-full border-2 border-blue-300 rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors"
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
