
import React, { useEffect, useState } from 'react';
import { userApi } from '../services/api';
import { Course } from '../types';
import { Search, Filter, Clock, Star, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const BrowseCourses: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await userApi.getAllCourses();
        setCourses(res.data.courses);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const categories = ['All', 'Development', 'Design', 'Business', 'Marketing'];

  const filteredCourses = courses.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6">Explore Courses</h1>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Search for courses, skills, or teachers..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'bg-white text-gray-600 border border-gray-100 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCourses.map(course => (
            <Link 
              key={course._id} 
              to={`/course/${course._id}`}
              className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative h-44">
                <img src={course.coverImage} className="w-full h-full object-cover" />
                <div className="absolute top-4 right-4">
                  <span className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-widest">{course.price === 0 ? 'Free' : `${course.price} pts`}</span>
                </div>
              </div>
              <div className="p-5">
                <span className="text-indigo-600 text-[10px] font-black uppercase tracking-widest mb-1 block">{course.category}</span>
                <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 line-clamp-2 h-12 transition-colors mb-3">
                  {course.title}
                </h3>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-1 text-yellow-400">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-gray-700 text-xs font-bold">4.9</span>
                    <span className="text-gray-400 text-xs font-medium">(1.2k)</span>
                  </div>
                  <div className="flex items-center text-gray-400 text-xs">
                    <Clock className="w-4 h-4 mr-1" />
                    {course.sections.length} Sections
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {filteredCourses.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-400">
              No courses found matching your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BrowseCourses;
