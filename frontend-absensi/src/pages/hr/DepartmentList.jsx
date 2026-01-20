import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axiosInstance";
import Swal from 'sweetalert2';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faPlus, faBuilding } from "@fortawesome/free-solid-svg-icons";

const DepartmentList = () => {
    const [departments, setDepartments] = useState([]);
    const [newDept, setNewDept] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const res = await api.get("/departments");
            setDepartments(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if(!newDept) return;
        
        try {
            await api.post("/departments", { name: newDept });
            Swal.fire("Sukses", "Departemen ditambahkan", "success");
            setNewDept("");
            fetchDepartments();
        } catch (error) {
            Swal.fire("Gagal", error.response?.data?.message || "Error", "error");
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Hapus departemen?',
            text: "Data tidak bisa dikembalikan",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/departments/${id}`);
                fetchDepartments();
                Swal.fire('Terhapus!', 'Departemen dihapus.', 'success');
            } catch (error) {
                Swal.fire('Gagal', 'Gagal menghapus.', 'error');
            }
        }
    };

    return (
        <div className="flex bg-gray-50 min-h-screen font-sans text-gray-800">
            <Sidebar />
            <main className="flex-1 md:ml-64 p-6 md:p-10 mt-16 md:mt-0">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Manajemen Departemen</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* FORM TAMBAH */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                            <FontAwesomeIcon icon={faPlus} className="text-blue-600"/> Tambah Baru
                        </h3>
                        <form onSubmit={handleAdd} className="flex gap-2">
                            <input 
                                type="text" 
                                className="flex-1 p-3 border rounded-xl bg-gray-50"
                                placeholder="Nama Departemen..."
                                value={newDept}
                                onChange={(e) => setNewDept(e.target.value)}
                                required
                            />
                            <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700">
                                Simpan
                            </button>
                        </form>
                    </div>

                    {/* LIST DEPARTEMEN */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-100 font-bold text-gray-700">
                            Daftar Departemen ({departments.length})
                        </div>
                        <div className="divide-y divide-gray-100">
                            {loading ? <p className="p-4 text-center">Loading...</p> : 
                             departments.map((dept) => (
                                <div key={dept.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                                            <FontAwesomeIcon icon={faBuilding} size="xs"/>
                                        </div>
                                        <span className="font-medium text-gray-700">{dept.name}</span>
                                    </div>
                                    <button onClick={() => handleDelete(dept.id)} className="text-gray-300 hover:text-red-500">
                                        <FontAwesomeIcon icon={faTrash}/>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DepartmentList;