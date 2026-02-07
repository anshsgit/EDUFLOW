
import React from 'react';
import { useRecoilState } from 'recoil';
import { userState } from '../recoil/atoms';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { LogOut, BookOpen, Layout, User as UserIcon, PlusCircle, BarChart3, Coins } from 'lucide-react';

const Navbar: React.FC = () => {
  const [user, setUser] = useRecoilState(userState);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <BookOpen className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                EDUFLOW
              </span>
            </Link>

            {user && (
              <div className="hidden md:flex items-center space-x-6">
                <Link to="/browse" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                  Browse
                </Link>
                {user.role === 'user' && (
                  <Link to="/my-learning" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                    My Learning
                  </Link>
                )}
                {user.role === 'instructor' && (
                  <>
                    <Link to="/instructor/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                      Instructor Panel
                    </Link>
                    <Link to="/instructor/create" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors flex items-center gap-1">
                      <PlusCircle className="w-4 h-4" /> Create
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="flex items-center space-x-2 bg-indigo-50 px-3 py-1 rounded-full text-indigo-700">
                  <Coins className="w-4 h-4" />
                  <span className="font-semibold text-sm">{user.points} pts</span>
                </div>
                <div className="relative group">
                  <button className="flex items-center space-x-2 p-1 focus:outline-none">
                    <img
                      src={user.photo || `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff`}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full border border-gray-200"
                    />
                    <span className="hidden sm:block text-sm font-medium text-gray-700">{user.name}</span>
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto py-2">
                    <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <UserIcon className="w-4 h-4 mr-2" /> Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-x-4">
                <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium">
                  Login
                </Link>
                <Link to="/signup" className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
