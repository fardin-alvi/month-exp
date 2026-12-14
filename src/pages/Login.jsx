import React, { useContext, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../Firebase/Firebase.init';
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { AuthContext } from '../provider/AuthProvider';
import Swal from 'sweetalert2';


export default function Login() {
    const { signInUser } = useContext(AuthContext);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const navigate = useNavigate();
    const emailRef = useRef();

    // const handleLogin = async (e) => {
    //     e.preventDefault();
    //     setError('');
    //     setLoading(true);

    //     const email = e.target.email.value;
    //     const password = e.target.password.value;

    //     try {
    //         await signInUser(email, password);
    //         alert("Login Successful!");
    //         navigate('/user'); 
    //     } catch (err) {
    //         setError(err.message);
    //     } finally {
    //         setLoading(false);
    //     }
    // };
const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
        await signInUser(email, password);

        await Swal.fire({
            icon: 'success',
            title: 'Login Successful!',
            timer: 1500,
            showConfirmButton: false
        });

        navigate('/user');

    } catch (err) {
        setError(err.message);

        Swal.fire({
            icon: 'error',
            title: 'Login Failed!',
            text: err.message,
            confirmButtonColor: '#2563eb'
        });

    } finally {
        setLoading(false);
    }
};


    // const handleForget = () => {
    //     const email = emailRef.current.value;
    //     if (!email) {
    //         alert("Please provide an email first");
    //         return;
    //     }
    //     sendPasswordResetEmail(auth, email)
    //         .then(() => alert("Check your email for reset link"))
    //         .catch((err) => alert(err.message));
    // };

const handleForget = async () => {
    const email = emailRef.current.value;

    if (!email) {
        Swal.fire({
            icon: 'warning',
            title: 'Email Required!',
            text: 'Please provide your email address first.',
            confirmButtonColor: '#2563eb'
        });
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);

        Swal.fire({
            icon: 'success',
            title: 'Reset Link Sent!',
            text: 'Please check your email',
            confirmButtonColor: '#2563eb'
        });

    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Failed!',
            text: err.message,
            confirmButtonColor: '#2563eb'
        });
    }
};

    return (
        <div className="flex justify-center items-center bg-gray-100 min-h-[80vh] py-12 px-4">
            <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Login</h2>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input type="email" name="email" placeholder="Email Address" className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required ref={emailRef} />
                    
                    <div className="relative">
                        <input type={showPass ? 'text' : 'password'} name="password" placeholder="Password" className="w-full border border-gray-300 p-3 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600">
                            {showPass ? <IoEyeOutline size={20} /> : <IoEyeOffOutline size={20} />}
                        </button>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</p>}
                    
                    <p onClick={handleForget} className="text-blue-600 ml-1 text-center hover:underline cursor-pointer text-sm">
                        Forget Password?
                    </p>

                    <button type="submit" disabled={loading} className={`w-full text-white p-3 rounded-lg font-semibold ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <Link to="/" className="block text-center text-gray-500 mt-4 text-sm hover:text-gray-700">Back to Home</Link>
            </div>
        </div>
    );
}