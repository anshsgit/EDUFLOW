
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userApi, authApi } from '../services/api';
import { Course, Lesson } from '../types';
import { useRecoilState } from 'recoil';
import { userState } from '../recoil/atoms';
import { Play, CheckCircle, Clock, ShoppingBag, Loader2, Video, X } from 'lucide-react';

const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [currentUser, setCurrentUser] = useRecoilState(userState);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const navigate = useNavigate();

  const fetchCourse = async () => {
    try {
      const res = await userApi.getCourse(id!);
      setCourse(res.data);
    } catch (err) {
      console.error('Error fetching course:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [id]);

  // Enhanced enrollment check with aggressive string normalization
  const isEnrolled = useMemo(() => {
    if (!currentUser || !course) return false;
    
    const currentCourseId = String(course._id).trim();

    // Check if user is the instructor
    const instructorId = typeof course.instructor === 'object' ? course.instructor._id : course.instructor;
    if (String(instructorId).trim() === String(currentUser._id).trim()) return true;

    // Check enrollment array (handles both string IDs and objects)
    return currentUser.enrolledCourses?.some(item => {
      const enrolledId = typeof item === 'string' ? item : item._id;
      return String(enrolledId).trim() === currentCourseId;
    });
  }, [currentUser, course]);

  const handlePurchase = async () => {
    if (!currentUser) return navigate('/login');
    if (currentUser.points < (course?.price || 0)) {
      return alert('Insufficient points to enroll in this course.');
    }

    setPurchasing(true);
    try {
      // 1. Execute purchase in backend
      await userApi.purchaseCourse(id!);
      
      // 2. Refresh user profile - this is crucial for updating enrolledCourses and points
      const userRes = await authApi.getMe();
      
      // Update global recoil state
      setCurrentUser(userRes.data);
      
      // 3. Optional: Manually update local course state if needed or re-fetch
      await fetchCourse();
      
      alert('Enrollment successful! Access the content in your classroom.');
    } catch (err: any) {
      console.error('Purchase error:', err);
      // If points were deducted but backend enrollment is slow, still refresh profile
      try {
        const userRes = await authApi.getMe();
        setCurrentUser(userRes.data);
      } catch (e) {}
      
      alert(err.response?.data?.message || 'Enrollment failed. Please contact support.');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
    </div>
  );

  if (!course) return <div className="text-center py-20 text-gray-500">Course not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-sm mb-4">
              <span className="bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">{course.category}</span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-6">{course.title}</h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              {course.description}
            </p>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Curriculum</h2>
            <div className="space-y-4">
              {course.sections.map((section, idx) => (
                <div key={section._id} className="border border-gray-100 rounded-2xl bg-white overflow-hidden shadow-sm">
                  <div className="p-5 bg-gray-50 flex justify-between items-center border-b border-gray-100">
                    <h3 className="font-bold text-gray-800 flex items-center">
                      <span className="w-7 h-7 bg-indigo-600 text-white rounded-lg flex items-center justify-center mr-3 text-sm">
                        {idx + 1}
                      </span>
                      {section.title}
                    </h3>
                    <span className="text-sm text-gray-400 font-medium">{section.lessons.length} lessons</span>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {section.lessons.map(lesson => (
                      <div 
                        key={lesson._id} 
                        className={`p-4 flex items-center justify-between transition-colors ${lesson.isFreePreview || isEnrolled ? 'cursor-pointer hover:bg-indigo-50/50' : 'opacity-70'}`}
                        onClick={() => {
                          if (isEnrolled) {
                             navigate(`/learn/${course._id}?lesson=${lesson._id}`);
                          } else if (lesson.isFreePreview) {
                             setPreviewLesson(lesson);
                          }
                        }}
                      >
                        <div className="flex items-center">
                          <Play className={`w-4 h-4 mr-3 ${lesson.isFreePreview || isEnrolled ? 'text-indigo-600' : 'text-gray-400'}`} />
                          <span className="text-gray-700 font-medium">{lesson.title}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          {lesson.isFreePreview && !isEnrolled && (
                            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">Preview</span>
                          )}
                          <span className="text-sm text-gray-400">{lesson.duration ? `${lesson.duration}m` : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-28 bg-white border border-gray-100 rounded-3xl p-6 shadow-xl shadow-gray-100">
            <img 
              src={course.coverImage} 
              alt={course.title} 
              className="w-full h-48 object-cover rounded-2xl mb-6 shadow-md"
            />
            <div className="mb-6 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-gray-900">
                {course.price === 0 ? 'Free' : `${course.price} pts`}
              </span>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center text-gray-600">
                <Clock className="w-5 h-5 mr-3 text-indigo-500" />
                <span>Lifetime access</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Video className="w-5 h-5 mr-3 text-indigo-500" />
                <span>{course.sections.reduce((acc, s) => acc + s.lessons.length, 0)} Lectures</span>
              </div>
              <div className="flex items-center text-gray-600">
                <CheckCircle className="w-5 h-5 mr-3 text-indigo-500" />
                <span>Certificate of completion</span>
              </div>
            </div>

            {isEnrolled ? (
              <button 
                onClick={() => navigate(`/learn/${course._id}`)}
                className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all flex items-center justify-center shadow-lg shadow-gray-200"
              >
                Go to Classroom
              </button>
            ) : (
              <button 
                onClick={handlePurchase}
                disabled={purchasing}
                className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center disabled:opacity-50"
              >
                {purchasing ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    <ShoppingBag className="w-5 h-5 mr-2" /> 
                    Enroll Now
                  </>
                )}
              </button>
            )}
            
            {!isEnrolled && currentUser && (
              <p className="mt-4 text-center text-xs text-gray-400 font-medium">
                Your Balance: <span className="text-indigo-600">{currentUser.points} pts</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewLesson && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 flex items-center justify-between border-b border-gray-100">
              <div className="flex flex-col">
                 <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Free Preview</span>
                 <h3 className="font-bold text-gray-900 truncate pr-4">{previewLesson.title}</h3>
              </div>
              <button onClick={() => setPreviewLesson(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            <div className="aspect-video bg-black relative">
              <video 
                src={previewLesson.videoUrl} 
                controls 
                autoPlay 
                className="w-full h-full"
                poster={course.coverImage}
              />
            </div>
            <div className="p-6 bg-gray-50 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-gray-900 font-bold">Ready to unlock the full course?</p>
                <p className="text-sm text-gray-500">Access {course.sections.reduce((acc, s) => acc + s.lessons.length, 0)} more lessons and materials.</p>
              </div>
              <button 
                onClick={() => { setPreviewLesson(null); handlePurchase(); }}
                className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
              >
                Enroll for {course.price} pts
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
