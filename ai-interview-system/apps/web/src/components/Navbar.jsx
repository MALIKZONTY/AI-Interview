import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <div className="flex gap-6">
            <Link to="/" className="text-gray-800 font-medium hover:text-indigo-600">
              Dashboard
            </Link>
            <Link to="/resume" className="text-gray-600 hover:text-indigo-600">
              Upload Resume
            </Link>
            <Link to="/interview" className="text-gray-600 hover:text-indigo-600">
              Interview
            </Link>
            <Link to="/result" className="text-gray-600 hover:text-indigo-600">
              Results
            </Link>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-gray-600 hover:text-red-600 text-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
