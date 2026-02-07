
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useRecoilState } from 'recoil';
import { userState, authLoadingState } from './recoil/atoms';
import { authApi, userApi } from './services/api';
import { AlertCircle, WifiOff, X, BookOpen, Clock, Loader2 } from 'lucide-react';
import { Course } from './types';

// Pages
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import CourseDetail from './pages/CourseDetail';
import InstructorDashboard from './pages/InstructorDashboard';
import CreateCourse from './pages/CreateCourse';
import BrowseCourses from './pages/BrowseCourses';
import ManageCourse from './pages/ManageCourse';
import Profile from './pages/Profile';
import Classroom from './pages/Classroom';

const Footer: React.FC = () => {
  const location = useLocation();
  // Hide footer in classroom for focus mode
  if (location.pathname.startsWith('/learn/')) return null;

  return (
    <footer className="bg-white border-t border-gray-100 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
        <div>
          <h3 className="font-bold text-gray-900 mb-4">EDUFLOW Academy</h3>
          <p className="text-gray-500 text-sm">Empowering learners and instructors through a modern, seamless education platform.</p>
        </div>
        <div>
          <h4 className="font-bold text-gray-900 mb-4">Quick Links</h4>
          <ul className="text-gray-500 text-sm space-y-2">
            <li><a href="#" className="hover:text-indigo-600">About Us</a></li>
            <li><a href="#" className="hover:text-indigo-600">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-indigo-600">Contact Support</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-gray-900 mb-4">Stay Connected</h4>
          <p className="text-gray-500 text-sm mb-4">Join our newsletter for updates.</p>
          <div className="flex">
            <input type="email" placeholder="Email" className="bg-gray-50 border border-gray-100 rounded-l-lg px-4 py-2 text-sm w-full outline-none focus:ring-1 focus:ring-indigo-500" />
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-r-lg text-sm font-bold hover:bg-indigo-700 transition-colors">Join</button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-gray-50 text-center">
        <p className="text-gray-400 text-xs">© 2024 EDUFLOW LMS Platform. All rights reserved.</p>
      </div>
    </footer>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useRecoilState(userState);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await authApi.getMe();
        setUser(res.data.user || res.data);
        setConnectionError(false);
      } catch (err: any) {
        setUser(null);
        if (!err.response) {
          setConnectionError(true);
        }
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [setUser]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium animate-pulse">Initializing EDUFLOW LMS...</p>
      </div>
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#fcfcfc]">
        {connectionError && (
          <div className="bg-amber-50 border-b border-amber-100 px-4 py-3 sticky top-0 z-[60]">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center">
                <WifiOff className="text-amber-600 w-5 h-5 mr-3" />
                <p className="text-amber-800 text-sm font-medium">
                  <span className="font-bold">Backend Unreachable:</span> We're having trouble connecting to the server. Please ensure your backend is running at http://localhost:5000.
                </p>
              </div>
              <button onClick={() => setConnectionError(false)} className="text-amber-500 hover:text-amber-700">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        <Navbar />

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
            <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" />} />
            <Route path="/browse" element={<BrowseCourses />} />
            <Route path="/course/:id" element={<CourseDetail />} />
            <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />

            {/* Instructor Routes */}
            <Route path="/instructor/dashboard" element={user?.role === 'instructor' ? <InstructorDashboard /> : <Navigate to="/" />} />
            <Route path="/instructor/create" element={user?.role === 'instructor' ? <CreateCourse /> : <Navigate to="/" />} />
            <Route path="/instructor/manage/:id" element={user?.role === 'instructor' ? <ManageCourse /> : <Navigate to="/" />} />

            {/* Student Routes */}
            <Route path="/my-learning" element={user ? <MyLearning /> : <Navigate to="/login" />} />
            <Route path="/learn/:id" element={user ? <Classroom /> : <Navigate to="/login" />} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
};

const MyLearning = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const res = await userApi.getEnrolledCourses();
        // Robust check for different data structures
        const data = res.data;
        if (Array.isArray(data)) {
          setCourses(data);
        } else if (data.courses && Array.isArray(data.courses)) {
          setCourses(data.courses);
        } else if (data.enrolledCourses && Array.isArray(data.enrolledCourses)) {
          setCourses(data.enrolledCourses);
        } else {
          setCourses([]);
        }
      } catch (err) {
        console.error("Failed to fetch enrolled courses", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyCourses();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900">My Learning</h1>
        <p className="text-gray-500 mt-2">Pick up where you left off.</p>
      </div>

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map(course => (
            <Link
              key={course._id}
              to={`/learn/${course._id}`}
              className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                    {course.title}
                  </h3>
                  <div className="flex items-center text-gray-400 text-sm mb-4">
                    <BookOpen className="w-4 h-4 mr-1" />
                    {course.sections?.length || 0} Sections
                  </div>
                </div>
                <button className="w-full py-3 bg-indigo-50 text-indigo-600 font-bold rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  Continue Learning
                </button>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <WifiOff className="text-gray-300 w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No courses enrolled yet</h3>
          <p className="text-gray-500 max-w-sm mx-auto mb-8">Start exploring our catalog to find the perfect course for your professional growth.</p>
          <Link to="/browse" className="inline-flex items-center justify-center px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
            Browse Catalog
          </Link>
        </div>
      )}
    </div>
  );
};

export default App;
