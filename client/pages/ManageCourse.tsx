
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { instructorApi, userApi } from '../services/api';
import { Course } from '../types';
import { Plus, Video, Trash2, ChevronDown, Loader2, ArrowLeft, Info } from 'lucide-react';

const ManageCourse: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [addingSection, setAddingSection] = useState(false);
  
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [newLesson, setNewLesson] = useState({ title: '', video: null as File | null, isFree: false });
  const [addingLesson, setAddingLesson] = useState(false);

  const fetchCourse = async () => {
    try {
      const res = await userApi.getCourse(id!);
      // Robust data parsing
      const courseData = res.data.course || res.data;
      setCourse(courseData);
    } catch (err) {
      console.error("Failed to fetch course details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchCourse();
  }, [id]);

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    setAddingSection(true);
    try {
      await instructorApi.createSection(id!, { title: newSectionTitle });
      setNewSectionTitle('');
      await fetchCourse();
    } catch (err) {
      alert('Failed to add section. The API endpoint might be missing.');
    } finally {
      setAddingSection(false);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSectionId || !newLesson.video) return;
    setAddingLesson(true);
    try {
      const formData = new FormData();
      formData.append('title', newLesson.title);
      formData.append('video', newLesson.video);
      formData.append('isFreePreview', String(newLesson.isFree));
      
      await instructorApi.createLesson(selectedSectionId, formData);
      setNewLesson({ title: '', video: null, isFree: false });
      setSelectedSectionId(null);
      await fetchCourse();
    } catch (err) {
      alert('Failed to upload lesson. Check video size or API availability.');
    } finally {
      setAddingLesson(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 space-y-4">
      <Loader2 className="animate-spin text-indigo-600 w-12 h-12" />
      <p className="text-gray-500 animate-pulse">Loading course management...</p>
    </div>
  );

  if (!course) return (
    <div className="max-w-2xl mx-auto py-32 text-center">
      <div className="bg-white p-12 rounded-3xl border border-gray-100 shadow-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Not Found</h2>
        <p className="text-gray-500 mb-8">We couldn't retrieve the curriculum for this course. This usually happens if the course ID is invalid or the API is unreachable.</p>
        <button onClick={() => navigate('/instructor/dashboard')} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl">
          Return to Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center mb-8">
        <button onClick={() => navigate('/instructor/dashboard')} className="p-2 hover:bg-gray-100 rounded-full mr-4 transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Curriculum</h1>
          <p className="text-gray-500">Course: {course.title}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {course.sections && course.sections.map((section, sIdx) => (
            <div key={section._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center">
                  <span className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
                    {sIdx + 1}
                  </span>
                  <h3 className="font-bold text-gray-900">{section.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedSectionId(selectedSectionId === section._id ? null : section._id)}
                  className="flex items-center text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Lesson
                </button>
              </div>

              <div className="divide-y divide-gray-50">
                {section.lessons && section.lessons.map((lesson, lIdx) => (
                  <div key={lesson._id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Video className="w-4 h-4 text-gray-400 mr-3" />
                      <span className="text-gray-700 font-medium">{lesson.title}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      {lesson.isFreePreview && <span className="text-[10px] font-bold bg-green-50 text-green-600 px-2 py-0.5 rounded uppercase">Preview</span>}
                      <button className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
                
                {selectedSectionId === section._id && (
                  <div className="p-6 bg-indigo-50/30 animate-in fade-in slide-in-from-top-2">
                    <form onSubmit={handleAddLesson} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input 
                          type="text"
                          required
                          placeholder="Lesson Title"
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newLesson.title}
                          onChange={e => setNewLesson({...newLesson, title: e.target.value})}
                        />
                        <div className="relative border border-dashed border-gray-300 rounded-xl p-2 bg-white flex items-center justify-center text-xs text-gray-500 hover:border-indigo-400 min-h-[42px]">
                          <input 
                            type="file" 
                            accept="video/*" 
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={e => setNewLesson({...newLesson, video: e.target.files?.[0] || null})}
                          />
                          <Video className="w-4 h-4 mr-2" />
                          <span className="truncate max-w-[150px]">{newLesson.video ? newLesson.video.name : 'Choose Video File'}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="flex items-center text-xs text-gray-600 cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="mr-2" 
                            checked={newLesson.isFree}
                            onChange={e => setNewLesson({...newLesson, isFree: e.target.checked})}
                          />
                          Free Preview Lesson
                        </label>
                        <div className="flex space-x-2">
                          <button type="button" onClick={() => setSelectedSectionId(null)} className="px-4 py-2 text-sm text-gray-500 font-bold">Cancel</button>
                          <button 
                            type="submit" 
                            disabled={addingLesson}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-md shadow-indigo-100 flex items-center disabled:opacity-50"
                          >
                            {addingLesson ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Upload Lesson'}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* New Section Form */}
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-6">
            <form onSubmit={handleAddSection} className="flex gap-4">
              <input 
                type="text"
                required
                placeholder="New Section Title (e.g. Introduction)"
                className="flex-grow px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newSectionTitle}
                onChange={e => setNewSectionTitle(e.target.value)}
              />
              <button 
                type="submit"
                disabled={addingSection || !newSectionTitle.trim()}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center disabled:opacity-50"
              >
                {addingSection ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus className="w-5 h-5 mr-1" /> Add Section</>}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center">
              <Info className="w-4 h-4 mr-2 text-indigo-600" /> Tips
            </h4>
            <ul className="text-sm text-gray-500 space-y-3">
              <li>• Break your course into logical sections.</li>
              <li>• Keep videos under 10-15 minutes for better engagement.</li>
              <li>• Provide at least one free preview lesson.</li>
              <li>• Use clear, descriptive lesson titles.</li>
            </ul>
          </div>
          <Link to={`/course/${course._id}`} className="block text-center w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all">
            Preview Public Page
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ManageCourse;
