import React, { useState, useEffect } from "react"
import Swal from 'sweetalert2';
export default function Dashboard() {
    const [month, setMonth] = useState("")
    const [name, setName] = useState("Alvi")
    const [date, setDate] = useState("")
    const [description, setDescription] = useState("")
    const [price, setPrice] = useState("")
    const [expenses, setExpenses] = useState([])

    useEffect(() => {
    fetch('https://month-exp.vercel.app/expenses')
        .then(res => res.json())
        .then(data => {
            setExpenses(data);
        })
        .catch(error => {
            console.log("Fetch Error:", error);
        });
}, []);


// const handleSubmit = async (e) => {
//     e.preventDefault();

//     const newExpense = {
//         id: Date.now(),
//         date,
//         name,
//         product: description,
//         price: Number(price)
//     };

//     try {
//         const response = await fetch('https://month-exp.vercel.app//addExpense', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json'
//             },
//             body: JSON.stringify(newExpense)
//         });

//         const data = await response.json();

//         if (data.insertedId) {
//             alert("Expense Added Successfully!");

//             setExpenses([...expenses, {
//                 ...newExpense,
//                 _id: data.insertedId
//             }]);

//             setDate("");
//             setDescription("");
//             setPrice("");
//         }

//     } catch (error) {
//         console.log("Error:", error);
//         alert("Data Save Failed!");
//     }
// };

const handleSubmit = async (e) => {
    e.preventDefault();

    const newExpense = {
        id: Date.now(),
        date,
        name,
        product: description,
        price: Number(price)
    };

    try {
        const response = await fetch('https://month-exp.vercel.app/addExpense', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newExpense)
        });

        const data = await response.json();

        if (response.ok && data.insertedId) {
            setExpenses([...expenses, {
                ...newExpense,
                _id: data.insertedId
            }]);

            setDate("");
            setDescription("");
            setPrice("");

            Swal.fire({
                icon: 'success',
                title: 'Success!',
                timer: 1800,
                showConfirmButton: false
            });
        } else {
            throw new Error(data.message || 'Data Save Failed!');
        }

    } catch (error) {
        console.log("Error:", error);

        Swal.fire({
            icon: 'error',
            title: 'Failed!',
            text: 'Unable to save expense. Please try again.'
        });
    }
};

// const handleDelete = async (id) => {
//     try {
//         const response = await fetch(
//             `https://month-exp.vercel.app//deleteExpense/${id}`,
//             {
//                 method: 'DELETE'
//             }
//         );

//         const data = await response.json();

//         if (data.deletedCount > 0) {
//             setExpenses(expenses.filter(item => item._id !== id));
//             alert("Expense Deleted Successfully!");
//         }

//     } catch (error) {
//         console.log("Delete Error:", error);
//         alert("Delete Failed!");
//     }
// };
const handleDelete = async (id) => {

    const result = await Swal.fire({
        title: 'Are you sure?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete it!',
        cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) {
        return;
    }

    try {
        const response = await fetch(
            `https://month-exp.vercel.app/deleteExpense/${id}`,
            {
                method: 'DELETE'
            }
        );

        const data = await response.json();

        if (response.ok && data.deletedCount > 0) {

            setExpenses(expenses.filter(item => item._id !== id));

            Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                timer: 1800,
                showConfirmButton: false
            });

        } else {
            throw new Error(data.message || 'Delete Failed!');
        }

    } catch (error) {
        console.log("Delete Error:", error);

        Swal.fire({
            icon: 'error',
            title: 'Failed!',
            text: 'Unable to delete expense. Please try again.'
        });
    }
};

const formatDate = (dateString) => {
    const [year, month, day] = dateString.split('-');

    const dateObj = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    const monthName = dateObj.toLocaleString('en-US', {
        month: 'short'
    });

    return `${monthName}-${day}`;
};

const monthlyTotal = month
    ? expenses
        .filter((item) => item.date?.startsWith(month))
        .reduce((total, item) => total + Number(item.price), 0)
    : 0;
        const sortedExpenses = expenses
    .filter((item) => month && item.date?.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date));
    return (
        <div className="min-h-screen bg-gray-100 pb-10">
            
            {/* Main Container */}
            <div className="max-w-5xl mx-auto px-4 py-8">

                {/* Form Card */}
                <div className="bg-white p-6 rounded-xl shadow-md mb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
                        {/* <h2 className="text-xl font-bold text-gray-800">Monthly Expense</h2> */}
                        <div className="text-right">
                            <span className="text-sm text-gray-500">Total: </span>
                            <span className="text-xl font-bold text-green-600">
                                {monthlyTotal.toLocaleString("en-BD")} BDT
                            </span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        
                        {/* Month & Name Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Month</label>
                              <input
    type="month"
    value={month}
    onChange={(e) => {
        setMonth(e.target.value);
        setDate("");
    }}
    required
    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Person</label>
                                <select
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="Alvi">Alvi</option>
                                    <option value="Jubayer">Jubayer</option>
                                </select>
                            </div>
                        </div>

                        {/* Date, Product, Price Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                            <div className="sm:col-span-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                               <input
    type="date"
    value={date}
    onChange={(e) => setDate(e.target.value)}
    disabled={!month}
    min={month ? `${month}-01` : undefined}
    max={
        month
            ? `${month}-${new Date(
                Number(month.split('-')[0]),
                Number(month.split('-')[1]),
                0
            ).getDate()}`
            : undefined
    }
    required
    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
/>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                <input
                                    type="number"
                                    placeholder="0.00"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full sm:w-auto px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
                        >
                            Add Expense
                        </button>

                    </form>
                </div>

                {/* Expense Table */}
                <div className="bg-white p-6 rounded-xl shadow-md overflow-hidden">
                    <h2 className="text-xl font-bold mb-4 text-center text-gray-800">Expense List</h2>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse min-w-[600px]">
                            <thead>
                                <tr className="bg-slate-800 text-white">
                                    <th className="p-3 text-left">Date</th>
                                    <th className="p-3 text-left">Name</th>
                                    <th className="p-3 text-left">Product</th>
                                    <th className="p-3 text-right">Price</th>
                                    <th className="p-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                             {!month || sortedExpenses.length === 0 ? (
    <tr>
        <td colSpan="5" className="text-center p-4 text-gray-500">
            {!month
                ? "Please select a month to view expenses."
                : "No expenses found for this month."
            }
        </td>
    </tr>
) : (
                                    sortedExpenses.map((item) => (
                                        <tr key={item._id} className="border-b hover:bg-gray-50">
                                            <td className="p-3">{formatDate(item.date)}</td>
                                            <td className="p-3">{item.name}</td>
                                            <td className="p-3">{item.product}</td>
                                            <td className="p-3 text-right font-medium">{item.price.toLocaleString("en-BD")}</td>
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
        </div>
    )
}