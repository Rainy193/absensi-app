import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, faClock, faCalendarAlt, faWallet, 
  faSignOutAlt, faBars, faTimes, faBuilding, 
  faFileInvoiceDollar, faCalendarCheck, faUser,
  faEllipsisV, faUsers, faCheckDouble, faFileCsv, 
  faBullhorn, faSitemap, faTable, faLock, faUserShield, faBox, faTicketAlt,
  faProjectDiagram 
} from '@fortawesome/free-solid-svg-icons';

// Import Logo
import logo from "../assets/surveyor-logo.png"; 

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user?.role; 
  const permissions = user?.access_rights || []; 
  const displayName = user?.name || user?.full_name || "User";
  const userRoleDisplay = role || "Employee";

  const hasPerm = (perm) => {
      return role === 'Super Admin' || permissions.includes(perm);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
        if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
            setShowUserMenu(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => location.pathname === path 
    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
    : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600";

  return (
    <>
      <div className="fixed top-0 left-0 w-full bg-white h-16 shadow-sm z-30 flex items-center px-4 md:hidden">
         <button onClick={() => setIsOpen(true)} className="text-gray-600 hover:text-indigo-600 p-2 text-2xl">
            <FontAwesomeIcon icon={faBars} />
         </button>
         <span className="ml-4 font-bold text-lg text-gray-800">HR System</span>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity" onClick={() => setIsOpen(false)}></div>
      )}

      <aside className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-100 shadow-xl transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        
        {/* HEADER LOGO */}
        <div className="flex flex-col items-center px-6 pt-6 pb-4 border-b border-gray-50 flex-shrink-0 text-center">
            <img 
              src={logo} 
              alt="Surveyor Indonesia Logo" 
              className="w-24 mb-2 object-contain" 
            />
            
            <div className="w-full text-left pl-1">
                <h2 className="font-bold text-gray-800 text-lg leading-tight">Balikpapan Branch</h2>
                <p className="text-[11px] text-gray-500 uppercase tracking-wider font-bold mt-0.5">
                    {role || 'Portal'}
                </p>
            </div>

            <button onClick={() => setIsOpen(false)} className="md:hidden absolute top-4 right-4 text-gray-400 hover:text-red-500">
                <FontAwesomeIcon icon={faTimes} size="lg" />
            </button>
        </div>

        {/* MENU SCROLLABLE */}
        <nav className="p-4 space-y-1.5 overflow-y-auto flex-1 custom-scrollbar">
            
            {/* Main Section */}
            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mt-2 mb-2">Main</p>
            
            <Link to="/dashboard" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/dashboard')}`}>
                <FontAwesomeIcon icon={faHome} className="w-5 text-center mr-3" /> Dashboard
            </Link>

            {/* Aktivitas Section */}
            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mt-5 mb-2">Aktivitas</p>

            {(hasPerm('create_attendance') || hasPerm('view_attendance')) && (
                <Link to="/attendance" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/attendance')}`}>
                    <FontAwesomeIcon icon={faClock} className="w-5 text-center mr-3" /> Absensi Harian
                </Link>
            )}

            {(hasPerm('create_overtime') || hasPerm('view_overtime')) && (
                <Link to="/overtime" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/overtime')}`}>
                    <FontAwesomeIcon icon={faBuilding} className="w-5 text-center mr-3" /> Lembur
                </Link>
            )}

            {(hasPerm('create_leave') || hasPerm('view_leaves')) && (
                <Link to="/leaves" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/leaves')}`}>
                    <FontAwesomeIcon icon={faCalendarAlt} className="w-5 text-center mr-3" /> Cuti & Izin
                </Link>
            )}

            {(hasPerm('create_ticket') || hasPerm('view_all_tickets')) && (
                <Link to="/tickets" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/tickets')}`}>
                    <FontAwesomeIcon icon={faTicketAlt} className="w-5 text-center mr-3" /> Helpdesk / Tiket
                </Link>
            )}

            {(hasPerm('view_assets') || hasPerm('create_asset_request') || hasPerm('manage_assets')) && (
                <Link to="/assets" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/assets')}`}>
                    <FontAwesomeIcon icon={faBox} className="w-5 text-center mr-3" /> Management Asset
                </Link>
            )}

            {/* Finance Section */}
            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mt-5 mb-2">Finance</p>

            {hasPerm('create_reimbursement') && (
                <Link to="/reimbursement" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/reimbursement')}`}>
                    <FontAwesomeIcon icon={faWallet} className="w-5 text-center mr-3" /> Reimbursement
                </Link>
            )}
            
            {hasPerm('view_own_payslip') && (
                <Link to="/my-payslips" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/my-payslips')}`}>
                    <FontAwesomeIcon icon={faFileInvoiceDollar} className="w-5 text-center mr-3" /> Slip Gaji Saya
                </Link>
            )}

            {/* HR Admin Section */}
            {/* PERBAIKAN: Menambahkan hasPerm('manage_projects') di sini agar menu tidak tersembunyi */}
            {(hasPerm('manage_employees') || hasPerm('create_payroll') || hasPerm('approve_requests') || hasPerm('manage_tickets') || hasPerm('manage_projects')) && (
                <>
                    <div className="border-t border-gray-100 my-4"></div>
                    <p className="px-4 text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">
                        HR Management
                    </p>

                    {hasPerm('view_attendance') && (
                        <Link to="/hr/attendance-recap" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/hr/attendance-recap')}`}>
                            <FontAwesomeIcon icon={faFileCsv} className="mr-3 w-5 text-center" /> Rekap Absensi
                        </Link>
                    )}

                    {hasPerm('approve_requests') && (
                        <Link to="/hr/approvals" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/hr/approvals')}`}>
                            <FontAwesomeIcon icon={faCheckDouble} className="w-5 text-center mr-3" /> Persetujuan
                        </Link>
                    )}

                    {/* PERBAIKAN: MASTER PROJECT LINK */}
                    {(hasPerm('manage_tickets') || hasPerm('manage_projects')) && (
                        <Link to="/admin/projects" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/admin/projects')}`}>
                            <FontAwesomeIcon icon={faProjectDiagram} className="w-5 text-center mr-3" /> Master Project
                        </Link>
                    )}

                    {hasPerm('create_payroll') && (
                        <Link to="/hr/payroll/create" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/hr/payroll/create')}`}>
                            <FontAwesomeIcon icon={faFileInvoiceDollar} className="w-5 text-center mr-3" /> Input Gaji
                        </Link>
                    )}

                    {hasPerm('manage_employees') && (
                        <Link to="/hr/employees" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/hr/employees')}`}>
                            <FontAwesomeIcon icon={faUsers} className="w-5 text-center mr-3" /> Data Karyawan
                        </Link>
                    )}

                    {hasPerm('manage_departments') && (
                        <Link to="/departments" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/departments')}`}>
                            <FontAwesomeIcon icon={faSitemap} className="w-5 text-center mr-3" /> Departemen
                        </Link>
                    )}

                    {hasPerm('manage_events') && (
                        <Link to="/hr/events" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${isActive('/hr/events')}`}>
                            <FontAwesomeIcon icon={faBullhorn} className="mr-3 w-5 text-center" /> Kelola Pengumuman
                        </Link>
                    )}
                </>
            )}

            {/* Super Admin Section */}
            {hasPerm('manage_access') && (
                <div className="mt-4 mb-4 p-2 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl mx-2 shadow-lg">
                    <p className="px-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 mt-1">Super Admin</p>
                    <Link to="/admin/access-control" className="flex items-center px-2 py-2 rounded-lg text-white hover:bg-gray-700 transition font-bold text-sm">
                        <FontAwesomeIcon icon={faUserShield} className="mr-2 text-yellow-400" /> Hak Akses User
                    </Link>
                </div>
            )}
            
            <div className="h-6"></div>
        </nav>

        {/* FOOTER */}
        <div className="border-t border-gray-100 p-4 relative" ref={userMenuRef}>
            <div onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center border border-gray-300 flex-shrink-0">
                    {user?.foto_url ? (
                        <img src={user.foto_url} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <span className="font-bold text-gray-500 text-base">{displayName.charAt(0)}</span>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{displayName}</p>
                    <p className="text-xs text-gray-500 truncate">{userRoleDisplay}</p>
                </div>
                <FontAwesomeIcon icon={faEllipsisV} className="text-gray-400 text-sm"/>
            </div>
            {showUserMenu && (
                <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-fadeIn z-50">
                    <Link to="/profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600">
                        <FontAwesomeIcon icon={faUser} className="w-4" /> Edit Profile
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 text-left">
                        <FontAwesomeIcon icon={faSignOutAlt} className="w-4" /> Logout Account
                    </button>
                </div>
            )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;