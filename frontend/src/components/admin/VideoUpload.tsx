import React, { useState } from 'react';
import axios from 'axios';
import { FaVideo, FaTrash, FaPlay } from 'react-icons/fa';

interface VideoUploadProps {
  onUploadComplete: (url: string) => void;
  currentUrl?: string;
}

export const VideoUpload: React.FC<VideoUploadProps> = ({ onUploadComplete, currentUrl }) => {
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>(currentUrl || '');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      alert('Please select a video file');
      return;
    }

    // Validate file size (max 100MB)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      alert(`Video file must be less than ${maxSize / (1024 * 1024)}MB`);
      return;
    }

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

      const url = response.data.url;
      setVideoUrl(url);
      onUploadComplete(url);
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : 'Failed to upload video. Please try again.';
      alert('Failed to upload video: ' + errorMessage);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveVideo = () => {
    setVideoUrl('');
    onUploadComplete('');
  };

  return (
    <div className="space-y-3">
      {videoUrl ? (
        <div className="relative group">
          <div className="bg-gray-100 rounded-lg p-2 border-2 border-purple-300 shadow-md">
            <video
              src={videoUrl}
              controls
              className="w-full max-h-48 rounded-lg"
            >
              Your browser does not support the video tag.
            </video>
          </div>
          <button
            type="button"
            onClick={handleRemoveVideo}
            className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-all shadow-lg hover:scale-110 z-10"
            title="Remove video"
          >
            <FaTrash />
          </button>
          <div className="absolute bottom-3 left-3 bg-green-500 text-white px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg z-20 pointer-events-none">
            <FaPlay className="text-xs" />
            Video Ready
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {uploading ? (
            <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-6 text-center">
              <FaVideo className="mx-auto text-4xl text-purple-500 animate-pulse mb-2" />
              <p className="text-purple-600 font-semibold mb-2">Uploading... {uploadProgress}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          ) : (
            <>
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
                id="video-upload"
              />
              <label
                htmlFor="video-upload"
                className="block w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-4 px-6 rounded-lg cursor-pointer transition-all shadow-md hover:shadow-lg hover:scale-105 font-semibold text-center"
              >
                <div className="flex items-center justify-center gap-2">
                  <FaVideo className="text-2xl" />
                  <span className="text-lg">Upload Video from Device</span>
                </div>
                <p className="text-xs mt-1 text-purple-100">MP4, MOV, AVI (Max 100MB)</p>
              </label>

              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="w-full bg-white border-2 border-purple-300 text-purple-600 hover:bg-purple-50 py-3 px-6 rounded-lg transition-all font-semibold"
              >
                {showUrlInput ? '✕ Hide URL Input' : '🎬 Or Use Video URL'}
              </button>

              {showUrlInput && (
                <div className="space-y-2">
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => {
                      setVideoUrl(e.target.value);
                      onUploadComplete(e.target.value);
                    }}
                    placeholder="Paste YouTube, Vimeo, or direct video URL"
                    className="w-full border-2 border-purple-300 rounded-lg px-4 py-3 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-colors"
                  />
                  <p className="text-xs text-gray-500">
                    💡 Supports YouTube, Vimeo, and direct video links
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

