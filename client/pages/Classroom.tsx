
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { userApi } from '../services/api';
import { Course, Lesson, Section } from '../types';
import { Play, ChevronLeft, CheckCircle, Menu, X, BookOpen, Clock, FileText } from 'lucide-react';

const Classroom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await userApi.getCourse(id!);
        const courseData = res.data;
        setCourse(courseData);
        
        // Find lesson from query param or default to first lesson
        const lessonId = searchParams.get('lesson');
        let initialLesson: Lesson | null = null;
        
        if (lessonId) {
          courseData.sections.forEach((s: Section) => {
            const found = s.lessons.find(l => l._id === lessonId);
            if (found) initialLesson = found;
          });
        }
        
        if (!initialLesson && courseData.sections[0]?.lessons[0]) {
          initialLesson = courseData.sections[0].lessons[0];
        }
        
        setCurrentLesson(initialLesson);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id, searchParams]);

  const selectLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setSearchParams({ lesson: lesson._id });
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
    </div>
  );

  if (!course) return <div className="p-20 text-center">Course not found.</div>;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-white">
      {/* Sidebar Toggle for Mobile */}
      {!sidebarOpen && (
        <button 
          onClick={() => setSidebarOpen(true)}
          className="fixed bottom-6 right-6 z-50 p-4 bg-indigo-600 text-white rounded-full shadow-2xl md:hidden"
        >
          <Menu className="w-6 h-6" />
        </button>
      )}

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col min-w-0 h-full overflow-hidden">
        {/* Video Container - Balanced size */}
        <div className="bg-gray-950 w-full flex-shrink-0 flex items-center justify-center">
          <div className="w-full max-w-[1200px] max-h-[55vh] aspect-video relative shadow-2xl">
            {currentLesson ? (
              <video 
                key={currentLesson._id}
                src={currentLesson.videoUrl} 
                controls 
                className="w-full h-full object-contain"
                poster={course.coverImage}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-white bg-gray-900">
                <p>Select a lesson to start learning</p>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Lesson Details Area */}
        <div className="flex-grow overflow-y-auto px-6 py-8 md:px-12 md:py-10 bg-[#fdfdfd]">
          <div className="max-w-4xl mx-auto space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
              <div>
                <button 
                  onClick={() => navigate(`/course/${course._id}`)}
                  className="text-indigo-600 font-bold flex items-center text-xs mb-3 hover:text-indigo-700 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back to Course Info
                </button>
                <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                  {currentLesson?.title || 'Welcome'}
                </h1>
              </div>
              <div className="flex items-center space-x-3">
                <button className="flex items-center px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-sm">
                   <CheckCircle className="w-4 h-4 mr-2 text-indigo-500" /> Mark as Complete
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center space-x-6 text-sm text-gray-400 font-medium">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-indigo-500" />
                  {currentLesson?.duration || '10'} minutes
                </div>
                <div className="flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-indigo-500" />
                  Resources Available
                </div>
              </div>

              <div className="prose prose-indigo max-w-none">
                <h3 className="text-xl font-bold text-gray-900 mb-4">About this lesson</h3>
                <div className="text-gray-600 leading-relaxed space-y-4">
                  <p>
                    {currentLesson?.description || "In this lesson, we dive deep into the core concepts covered in this section. Follow along with the video and feel free to pause as needed to practice."}
                  </p>
                  <p>
                    Ensure you have the necessary tools installed and follow the step-by-step guidance provided in the video. If you encounter any issues, refer to the documentation in the resources section.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum Sidebar */}
      <div className={`${sidebarOpen ? 'w-80 md:w-96 border-l' : 'w-0'} border-gray-100 transition-all duration-300 flex flex-col bg-gray-50 h-full`}>
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white flex-shrink-0">
          <h2 className="font-bold text-gray-900 flex items-center">
            <BookOpen className="w-5 h-5 mr-3 text-indigo-600" /> Course Content
          </h2>
          <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <div className="flex-grow overflow-y-auto custom-scrollbar">
          {course.sections.map((section, sIdx) => (
            <div key={section._id} className="mb-2">
              <div className="px-5 py-4 bg-gray-100/50 font-bold text-gray-800 text-xs border-y border-gray-100 flex justify-between uppercase tracking-widest">
                <span>Section {sIdx + 1}: {section.title}</span>
              </div>
              <div className="divide-y divide-gray-50">
                {section.lessons.map(lesson => (
                  <button
                    key={lesson._id}
                    onClick={() => selectLesson(lesson)}
                    className={`w-full px-5 py-5 flex items-start text-left transition-all border-r-4 ${
                      currentLesson?._id === lesson._id 
                        ? 'bg-indigo-50 border-indigo-600' 
                        : 'bg-white border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="mt-1 mr-4 flex-shrink-0">
                      {currentLesson?._id === lesson._id ? (
                        <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-200">
                          <Play className="w-2.5 h-2.5 text-white fill-current" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 border-2 border-gray-200 rounded-full flex items-center justify-center">
                           <Play className="w-2 h-2 text-gray-300 fill-current" />
                        </div>
                      )}
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className={`text-sm font-bold truncate ${currentLesson?._id === lesson._id ? 'text-indigo-800' : 'text-gray-700'}`}>
                        {lesson.title}
                      </p>
                      <div className="flex items-center text-[10px] text-gray-400 mt-2 uppercase tracking-wider font-bold">
                        <Clock className="w-3 h-3 mr-1" /> {lesson.duration || '5'}m
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Classroom;
