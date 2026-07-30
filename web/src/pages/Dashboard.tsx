import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { projectService } from '../services/projectService';
import { clientService } from '../services/clientService';
import { userService } from '../services/userService';
import type { Project } from '../services/projectService';

export const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalClients, setTotalClients] = useState<number>(0);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [projectsData, clientsData, usersData] = await Promise.all([
        projectService.getAll().catch(() => []),
        clientService.getAll().catch(() => []),
        userService.getAll().catch(() => []),
      ]);
      setProjects(projectsData);
      setTotalClients(clientsData.length);
      setTotalUsers(usersData.length);
    } catch (err) {
      console.error('Gagal memuat data dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Hitung ringkasan status proyek
  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;
  const planningProjects = projects.filter((p) => p.status === 'planning').length;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar - Mengirimkan currentPath untuk highlight menu */}
      <Sidebar currentPath="/dashboard" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar />

        <main className="p-6 flex-1 space-y-6">
          {/* Header Title */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-gray-600 text-sm">
                Ringkasan performa proyek, klien, dan aktivitas tim
              </p>
            </div>
            <a
              href="/projects"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm transition flex items-center gap-2"
            >
              <span>+ Kelola Proyek</span>
            </a>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-500">Memuat statistik dashboard...</div>
          ) : (
            <>
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Stat 1: Total Proyek */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Total Proyek
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 mt-1">{projects.length}</h3>
                    <p className="text-xs text-blue-600 mt-1">{planningProjects} dalam perencanaan</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center text-xl">
                    📁
                  </div>
                </div>

                {/* Stat 2: Proyek Aktif */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Proyek Aktif
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 mt-1">{activeProjects}</h3>
                    <p className="text-xs text-amber-600 mt-1">Sedang berjalan</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center text-xl">
                    ⚡
                  </div>
                </div>

                {/* Stat 3: Proyek Selesai */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Proyek Selesai
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 mt-1">{completedProjects}</h3>
                    <p className="text-xs text-green-600 mt-1">Selesai dikerjakan</p>
                  </div>
                  <div className="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center text-xl">
                    ✅
                  </div>
                </div>

                {/* Stat 4: Klien & Tim */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Klien & Team
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 mt-1">
                      {totalClients} <span className="text-sm font-normal text-gray-500">/ {totalUsers} Dev</span>
                    </h3>
                    <p className="text-xs text-indigo-600 mt-1">Terhubung aktif</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center text-xl">
                    👥
                  </div>
                </div>
              </div>

              {/* Main Section Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Proyek Terbaru */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Proyek Terbaru</h2>
                    <a href="/projects" className="text-xs text-indigo-600 hover:underline font-semibold">
                      Lihat Semua →
                    </a>
                  </div>

                  {projects.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-6">Belum ada data proyek.</p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {projects.slice(0, 5).map((project) => (
                        <div key={project.id} className="py-3.5 flex justify-between items-center">
                          <div>
                            <h4 className="text-sm font-bold text-gray-800">{project.name}</h4>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                              {project.description || 'Tidak ada deskripsi'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`px-2.5 py-1 text-[11px] font-semibold rounded-full uppercase ${
                                project.status === 'active'
                                  ? 'bg-blue-100 text-blue-800'
                                  : project.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {project.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Quick AI Actions & Info */}
                <div className="space-y-6">
                  {/* AI Quick Banner */}
                  <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-xl p-5 text-white shadow-md">
                    <span className="text-[10px] font-bold tracking-widest bg-purple-500/30 text-purple-200 px-2 py-0.5 rounded uppercase">
                      AI Assistant
                    </span>
                    <h3 className="text-lg font-bold mt-2">Breakdown Task Proyek</h3>
                    <p className="text-xs text-indigo-200 mt-1 leading-relaxed">
                      Gunakan AI untuk memecah brief klien menjadi estimasi jam & daftar task teknis secara otomatis.
                    </p>
                    <a
                      href="/projects"
                      className="inline-block mt-4 text-xs bg-white text-indigo-900 font-bold px-3.5 py-2 rounded-lg hover:bg-indigo-50 transition"
                    >
                      Buka Fitur AI ✨
                    </a>
                  </div>

                  {/* System Overview */}
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                    <h3 className="text-sm font-bold text-gray-900 mb-3">Status Sistem Workspace</h3>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Database Engine</span>
                        <span className="font-semibold text-green-600">● Online</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">AI Generator Service</span>
                        <span className="font-semibold text-green-600">● Ready</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Kapasitas Tim</span>
                        <span className="font-semibold text-gray-800">{totalUsers} Developer</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;