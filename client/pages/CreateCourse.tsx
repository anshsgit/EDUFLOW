
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { instructorApi } from '../services/api';
import { Loader2, Upload, ChevronRight, Plus } from 'lucide-react';

const CreateCourse: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Development',
    price: 0
  });
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('price', formData.price.toString());
      if (coverImage) data.append('coverImage', coverImage);

      const res = await instructorApi.createCourse(data);
      
      // Robust ID extraction
      const courseId = res.data.course?._id || res.data._id || res.data.id;
      
      if (courseId) {
        navigate(`/instructor/manage/${courseId}`);
      } else {
        console.error("Response data:", res.data);
        throw new Error("Course created but no ID was returned in response");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || err.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-gray-100 p-8 md:p-12 shadow-xl shadow-gray-100">
        <div className="flex items-center space-x-4 mb-10">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Create New Course</h1>
            <p className="text-gray-500">Launch your next masterpiece</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Course Title</label>
              <input 
                type="text"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Master React in 30 Days"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Category</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option>Development</option>
                  <option>Design</option>
                  <option>Business</option>
                  <option>Marketing</option>
                  <option>Lifestyle</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Price (Points)</label>
                <input 
                  type="number"
                  required
                  min="0"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: parseInt(e.target.value) || 0})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Description</label>
              <textarea 
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-32"
                placeholder="Describe your course in detail..."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Cover Image</label>
              <div className="relative group border-2 border-dashed border-gray-200 rounded-2xl p-8 transition-colors hover:border-indigo-400 flex flex-col items-center justify-center text-gray-400 hover:text-indigo-600 bg-gray-50">
                <input 
                  type="file"
                  accept="image/*"
                  required
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
                />
                <Upload className="w-10 h-10 mb-2" />
                <span className="font-bold text-center">{coverImage ? coverImage.name : 'Upload cover image (JPEG, PNG)'}</span>
                <span className="text-xs mt-1">Maximum file size: 10MB</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6">
            <button 
              type="submit"
              disabled={loading}
              className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : (
                <>Next Step: Content Creation <ChevronRight className="ml-2 w-5 h-5" /></>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;
