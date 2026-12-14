
import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaUserCircle } from "react-icons/fa";
import { AuthContext } from '../provider/AuthProvider';
import Swal from 'sweetalert2';

export default function Navbar() {
    const contextData = useContext(AuthContext);

    if (!contextData) {
        return <div className="p-4 text-center">Loading...</div>;
    }

    const { user, logOut } = contextData;
    const navigate = useNavigate();
    const location = useLocation();

const handleLogout = async () => {
    try {
        await logOut();

        await Swal.fire({
            icon: 'success',
            title: 'Logged Out!',
            text: 'Logged out successfully.',
            timer: 1500,
            showConfirmButton: false
        });

        navigate('/login');

    } catch (error) {
        console.error('Logout Error:', error);

        Swal.fire({
            icon: 'error',
            title: 'Logout Failed!',
            text: error.message,
            confirmButtonColor: '#2563eb'
        });
    }
};

    const isLoginPage = location.pathname === '/login';
    const isSignUpPage = location.pathname === '/signup';

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-3">

                <div className="flex justify-between items-center">

                    {/* LEFT: Logo */}
                    <Link
                        to="/"
                        className="text-base md:text-2xl font-bold text-blue-600 tracking-wide"
                    >
                        Expense Tracker
                    </Link>

                    {/* RIGHT: Buttons and User Icon */}
                    <div className="flex items-center gap-3">

                        {user ? (
                            <button
                                onClick={handleLogout}
                                className="md:px-3 md:py-1.5 px-2 py-1 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition font-medium"
                            >
                                Logout
                            </button>
                        ) : (
                            <>
                                {!isSignUpPage && (
                                    <Link
                                        to="/signup"
                                        className="md:px-3 md:py-1.5 px-2 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition font-medium"
                                    >
                                        SignUp
                                    </Link>
                                )}

                                {!isLoginPage && (
                                    <Link
                                        to="/login"
                                        className="md:px-3 md:py-1.5 px-2 py-1 bg-gray-200 text-gray-800 text-sm rounded-lg hover:bg-gray-300 transition font-medium"
                                    >
                                        Login
                                    </Link>
                                )}
                            </>
                        )}

                        {/* User Icon */}
                        {user ? (
                            <div className="flex items-center gap-2">
                                <FaUserCircle
                                    size={28}
                                    className="text-blue-600"
                                />
                                <span className="text-sm font-medium text-gray-600">
                                    {user.displayName?.split(' ')[0] || "User"}
                                </span>
                            </div>
                        ) : (
                            <Link to="/login">
                                <FaUserCircle
                                size={20}
                                    md:size={28}
                                    className="text-gray-400 hover:text-blue-600 transition"
                                />
                            </Link>
                        )}

                    </div>
                </div>
            </div>
        </nav>
    );
}
