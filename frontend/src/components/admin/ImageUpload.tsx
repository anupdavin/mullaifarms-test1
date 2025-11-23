import React, { useState } from 'react';
import axios from 'axios';

interface ImageUploadProps {
  onUploadComplete: (url: string) => void;
  currentUrl?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onUploadComplete, currentUrl }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        (window.location.hostname === 'mullaifarms.com' || window.location.hostname.includes('mullaifarms.com'))
          ? 'https://api.mullaifarms.com/api/files/upload'
          : 'http://localhost:8080/api/files/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: token ? `Bearer ${token}` : '',
          },
        }
      );
      onUploadComplete(response.data.url);
    } catch (error: any) {
      alert('Failed to upload image: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-gray-700 mb-2">Image</label>
      {preview && (
        <div className="mb-2">
          <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
        className="w-full border rounded-lg px-3 py-2"
      />
      {uploading && <p className="text-sm text-gray-600">Uploading...</p>}
      <input
        type="url"
        value={currentUrl || ''}
        onChange={(e) => {
          setPreview(e.target.value);
          onUploadComplete(e.target.value);
        }}
        placeholder="Or enter image URL"
        className="w-full border rounded-lg px-3 py-2 mt-2"
      />
    </div>
  );
};

