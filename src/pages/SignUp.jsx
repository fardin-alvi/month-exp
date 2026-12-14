import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updateProfile, sendEmailVerification } from 'firebase/auth';
import { auth } from '../Firebase/Firebase.init';
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { AuthContext } from '../provider/AuthProvider';
import Swal from 'sweetalert2';

export default function SignUp() {
    const { CreateUser } = useContext(AuthContext);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const navigate = useNavigate();

    // const handleRegister = async (e) => {
    //     e.preventDefault();
    //     setError('');
        
    //     const name = e.target.name.value;
    //     const email = e.target.email.value;
    //     const password = e.target.password.value;

    //     // Validation First
    //     if (password.length < 6) {
    //         setError('Password should be at least 6 characters');
    //         return;
    //     }

    //     setLoading(true);

    //     try {
    //         // 1. Create User via Context
    //         const result = await CreateUser(email, password);
            
    //         // 2. Update Name
    //         await updateProfile(result.user, { displayName: name });

    //         // 3. Send Verification Email
    //         await sendEmailVerification(result.user);

    //         alert("Account Created! Please verify your email.");
    //         navigate('/login');

    //     } catch (err) {
    //         setError(err.message);
    //     } finally {
    //         setLoading(false);
    //     }
    // };

const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;

    // Password Validation
    if (password.length < 6) {
        setError('Password should be at least 6 characters');

        Swal.fire({
            icon: 'warning',
            title: 'Invalid Password!',
            text: 'Password must be at least 6 characters long.',
            confirmButtonColor: '#2563eb'
        });

        return;
    }

    setLoading(true);

    try {
        // 1. Create User
        const result = await CreateUser(email, password);

        // 2. Update User Name
        await updateProfile(result.user, {
            displayName: name
        });

        // 3. Send Verification Email
        await sendEmailVerification(result.user);

        await Swal.fire({
            icon: 'success',
            title: 'Account Created!',
            text: 'check email and verify account.',
            confirmButtonText: 'Go to Login',
            confirmButtonColor: '#2563eb'
        });

        navigate('/login');

    } catch (err) {
        setError(err.message);

        Swal.fire({
            icon: 'error',
            title: 'Registration Failed!',
            text: err.message,
            confirmButtonColor: '#2563eb'
        });

    } finally {
        setLoading(false);
    }
};

    return (
        <div className="flex justify-center items-center bg-gray-100 min-h-[80vh] py-12 px-4">
            <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Sign Up</h2>
                <form onSubmit={handleRegister} className="space-y-4">
                    <input type="text" name="name" placeholder="Full Name" className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    <input type="email" name="email" placeholder="Email Address" className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    
                    <div className="relative">
                        <input type={showPass ? 'text' : 'password'} name="password" placeholder="Password (Min 6 chars)" className="w-full border border-gray-300 p-3 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" minLength={6} required />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600">
                            {showPass ? <IoEyeOutline size={20} /> : <IoEyeOffOutline size={20} />}
                        </button>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <button type="submit" disabled={loading} className={`w-full text-white p-3 rounded-lg font-semibold ${loading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'}`}>
                        {loading ? 'Please wait...' : 'Sign Up'}
                    </button>
                </form>
                <p className="text-center mt-4 text-gray-600">
                    Already have an account? <Link to="/login" className="text-blue-600 ml-1 hover:underline">Login</Link>
                </p>
            </div>
        </div>
    );
}