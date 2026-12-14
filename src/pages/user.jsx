
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../provider/AuthProvider';
import Swal from 'sweetalert2';

export default function User() {

    const { user } = useContext(AuthContext);

    const [month, setMonth] = useState(
        new Date().toISOString().slice(0, 7)
    );

    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Fetch Only Logged-in User Expenses
    const fetchExpenses = async () => {
        if (!user) return;

        setLoading(true);

        try {
            const token = await user.getIdToken();

            const response = await fetch(
                'https://month-ivrknd5gm-fardin-alvis-projects.vercel.app/userExpenses',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch expenses');
            }

            const data = await response.json();
            setExpenses(data);

        } catch (error) {
            Swal.fire({
    icon: 'error',
    title: 'Fetch Failed!',
    text: error.message,
    confirmButtonColor: '#2563eb'
});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, [user]);

    // Monthly Total
    const monthlyTotal = expenses
        .filter(item => item.date.startsWith(month))
        .reduce((total, item) => total + Number(item.price), 0);

    // Add Expense
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            Swal.fire({
    icon: 'warning',
    title: 'Login Required!',
    text: 'login first for add expense.',
    confirmButtonColor: '#2563eb'
});
            return;
        }

        setSaving(true);

        const newExpense = {
            date,
            product: description,
            price: Number(price)
        };

        try {
            const token = await user.getIdToken();

            const response = await fetch(
                'https://month-ivrknd5gm-fardin-alvis-projects.vercel.app/userExpenses',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(newExpense)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Data Save Failed');
            }

            Swal.fire({
    icon: 'success',
    title: 'Success!',
    timer: 1800,
    showConfirmButton: false
});

            setDate('');
            setDescription('');
            setPrice('');

            await fetchExpenses();

        } catch (error) {
            console.log('Save Error:', error);
            Swal.fire({
    icon: 'error',
    title: 'Failed!',
    text: error.message,
    confirmButtonColor: '#2563eb'
});
        } finally {
            setSaving(false);
        }
    };

    // Delete Expense
    const handleDelete = async (id) => {

const result = await Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to recover this expense!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, Delete it!',
    cancelButtonText: 'Cancel'
});

if (!result.isConfirmed) return;

        try {
            const token = await user.getIdToken();

            const response = await fetch(
                `https://month-ivrknd5gm-fardin-alvis-projects.vercel.app/userExpenses/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Delete Failed');
            }

            Swal.fire({
    icon: 'success',
    title: 'Deleted!',
    timer: 1800,
    showConfirmButton: false
});

            setExpenses(prev =>
                prev.filter(item => item._id !== id)
            );

        } catch (error) {
            console.log('Delete Error:', error);
            Swal.fire({
    icon: 'error',
    title: 'Delete Failed!',
    text: error.message,
    confirmButtonColor: '#2563eb'
});
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4">
                            {/* Monthly Expense Form */}
                <div className="bg-white p-6 rounded-xl shadow-md mb-6">

                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">

                        <h2 className="text-xl font-bold text-gray-800">
                            Monthly Expense
                        </h2>

                        <div className="text-right">
                            <span className="text-sm text-gray-500">
                                Total:{' '}
                            </span>

                            <span className="text-xl font-bold text-green-600">
                                {monthlyTotal.toLocaleString("en-BD")} BDT
                            </span>
                        </div>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Month Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Select Month
                                </label>

                                <input
                                    type="month"
                                    value={month}
                                    onChange={(e) => setMonth(e.target.value)}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                        </div>

                        {/* Date, Product, Price Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">

                            <div className="sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Date
                                </label>

                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Product Name
                                </label>

                                <input
                                    type="text"
                                    placeholder="What did you buy?"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Price
                                </label>

                                <input
                                    type="number"
                                    placeholder="0.00"
                                    min="0"
                                    step="0.01"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className={`w-full sm:w-auto px-8 py-2 text-white rounded-lg transition font-semibold ${
                                saving
                                    ? 'bg-blue-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                        >
                            {saving ? 'Saving...' : 'Add Expense'}
                        </button>

                    </form>
                </div>

                {/* Expense Table */}
                <div className="bg-white p-6 rounded-xl shadow-md overflow-hidden">

                    <h2 className="text-xl font-bold mb-4 text-center text-gray-800">
                        Expense List
                    </h2>

                    <div className="overflow-x-auto">

                        <table className="w-full border-collapse min-w-[600px]">

                            <thead>
                                <tr className="bg-slate-800 text-white">
                                    <th className="p-3 text-left">Date</th>
                                    <th className="p-3 text-left">Product</th>
                                    <th className="p-3 text-right">Price</th>
                                    <th className="p-3 text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td colSpan="4" className="text-center p-4">
                                            Loading Expenses...
                                        </td>
                                    </tr>

                                ) : expenses.filter(item =>
                                    item.date.startsWith(month)
                                ).length === 0 ? (

                                    <tr>
                                        <td colSpan="4" className="text-center p-4 text-gray-500">
                                            No expenses added yet.
                                        </td>
                                    </tr>

                                ) : (

                                    expenses
                                        .filter(item => item.date.startsWith(month))
                                        .map((item) => (

                                            <tr key={item._id} className="border-b hover:bg-gray-50">

                                                <td className="p-3">
                                                    {item.date}
                                                </td>

                                                <td className="p-3">
                                                    {item.product}
                                                </td>

                                                <td className="p-3 text-right font-medium">
                                                    {Number(item.price).toLocaleString("en-BD")}
                                                </td>

                                                <td className="p-3 text-center">

                                                    <button
                                                        onClick={() => handleDelete(item._id)}
                                                        className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 text-sm font-semibold"
                                                    >
                                                        Delete
                                                    </button>

                                                </td>

                                            </tr>

                                        ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>
        </div>
    );
}
