
import React, { useEffect, useState } from 'react';
import { instructorApi } from '../services/api';
import { InstructorStats, Course } from '../types';
import { BarChart3, Users, BookPlus, Layout, Plus, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const InstructorDashboard: React.FC = () => {
  const [stats, setStats] = useState<InstructorStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, coursesRes] = await Promise.all([
          instructorApi.getStats(),
          instructorApi.getCourses()
        ]);
        setStats(statsRes.data);
        setCourses(coursesRes.data.courses);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Instructor Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your knowledge empire and track student progress.</p>
        </div>
        <Link to="/instructor/create" className="flex items-center justify-center bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
          <Plus className="w-5 h-5 mr-2" /> Create New Course
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <Layout className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Total Courses</p>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalCourses || 0}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Total Students</p>
            <p className="text-2xl font-bold text-gray-900">{stats?.totalStudents || 0}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Course Rating</p>
            <p className="text-2xl font-bold text-gray-900">4.8</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
            <BookPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Drafts</p>
            <p className="text-2xl font-bold text-gray-900">2</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">My Published Courses</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-8 py-4 font-bold">Course</th>
                <th className="px-8 py-4 font-bold">Category</th>
                <th className="px-8 py-4 font-bold">Price</th>
                <th className="px-8 py-4 font-bold">Status</th>
                <th className="px-8 py-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {courses.map(course => (
                <tr key={course._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-8 py-4">
                    <div className="flex items-center">
                      <img src={course.coverImage} className="w-12 h-8 object-cover rounded mr-3" />
                      <span className="font-bold text-gray-900">{course.title}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 text-gray-500">{course.category}</td>
                  <td className="px-8 py-4 font-semibold text-gray-900">{course.price} pts</td>
                  <td className="px-8 py-4">
                    <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold uppercase tracking-widest">Active</span>
                  </td>
                  <td className="px-8 py-4">
                    <Link to={`/instructor/manage/${course._id}`} className="text-indigo-600 font-bold hover:text-indigo-800">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {courses.length === 0 && (
            <div className="text-center py-20 text-gray-400">You haven't published any courses yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
