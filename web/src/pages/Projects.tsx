import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { projectService } from '../services/projectService';
import { clientService } from '../services/clientService';
import { aiTaskService } from '../services/aiTaskService';
import { taskService } from '../services/taskService';
import { userService } from '../services/userService';
import type { User } from '../services/userService';
import type { Project, CreateProjectInput } from '../services/projectService';
import type { Client } from '../services/clientService';
import type { GeneratedTask } from '../services/aiTaskService';
import type { Task } from '../services/taskService';

export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<User[]>([]); // Data daftar developer
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // State Modal Project Baru / Edit
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState<CreateProjectInput>({
    client_id: 0,
    name: '',
    description: '',
    deadline: '',
    status: 'planning',
  });

  // State AI Task Generator
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [clientBrief, setClientBrief] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [suggestedTasks, setSuggestedTasks] = useState<GeneratedTask[]>([]);
  const [isSavingTasks, setIsSavingTasks] = useState<boolean>(false);

  // State Modal Detail List Task
  const [isTaskListModalOpen, setIsTaskListModalOpen] = useState<boolean>(false);
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState<boolean>(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [projectsData, clientsData, usersData] = await Promise.all([
        projectService.getAll(),
        clientService.getAll(),
        userService.getAll().catch(() => []), // Ambil list user
      ]);
      setProjects(projectsData);
      setClients(clientsData);
      setUsers(usersData);
      if (clientsData.length > 0 && projectForm.client_id === 0) {
        setProjectForm((prev) => ({ ...prev, client_id: clientsData[0].id }));
      }
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handler Open/Save Project
  const handleOpenModal = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setProjectForm({
        client_id: project.client_id,
        name: project.name,
        description: project.description || '',
        deadline: project.deadline || '',
        status: project.status,
      });
    } else {
      setEditingProject(null);
      setProjectForm({
        client_id: clients[0]?.id || 0,
        name: '',
        description: '',
        deadline: '',
        status: 'planning',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await projectService.update(editingProject.id, projectForm);
      } else {
        await projectService.create(projectForm);
      }
      fetchData();
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan proyek');
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (window.confirm('Yakin ingin menghapus proyek ini?')) {
      try {
        await projectService.delete(id);
        setProjects(projects.filter((p) => p.id !== id));
      } catch (err: any) {
        alert(err.response?.data?.message || 'Gagal menghapus proyek');
      }
    }
  };

  // AI Generator Handlers
  const handleOpenAiModal = (project: Project) => {
    setSelectedProject(project);
    setClientBrief(project.description || '');
    setSuggestedTasks([]);
    setIsAiModalOpen(true);
  };

  const handleGenerateAiTasks = async () => {
    if (!selectedProject || !clientBrief.trim()) {
      alert('Masukkan brief kebutuhan proyek terlebih dahulu.');
      return;
    }
    try {
      setIsAiGenerating(true);
      const result = await aiTaskService.generateTasks(selectedProject.id, clientBrief);
      setSuggestedTasks(result);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal membuat breakdown task via AI.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSaveGeneratedTasks = async () => {
    if (!selectedProject || suggestedTasks.length === 0) return;
    try {
      setIsSavingTasks(true);

      // Simpan semua task beserta detail estimasi jam, deskripsi, dan assignee-nya
      const promises = suggestedTasks.map((t) =>
        taskService.create({
          project_id: selectedProject.id,
          title: t.title,
          description: t.description || '',
          category: t.category,
          estimated_hours: Math.max(1, Number(t.estimated_hours) || 1),
          assignee_id: t.assignee_id ? Number(t.assignee_id) : null,
          status: 'todo',
        })
      );

      await Promise.all(promises);
      alert('Berhasil mengimpor daftar task!');
      setIsAiModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan task');
    } finally {
      setIsSavingTasks(false);
    }
  };
  // Task Handlers
  const handleViewTasks = async (project: Project) => {
    setSelectedProject(project);
    setIsTaskListModalOpen(true);
    setIsLoadingTasks(true);
    try {
      const tasks = await taskService.getByProject(project.id);
      setProjectTasks(tasks);
    } catch (err: any) {
      alert('Gagal mengambil daftar task');
    } finally {
      setIsLoadingTasks(false);
    }
  };

  // Handler Ubah Status Task
  const handleTaskStatusChange = async (taskId: number, newStatus: Task['status']) => {
    try {
      await taskService.updateStatus(taskId, newStatus);
      setProjectTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengubah status task');
    }
  };

  // Handler Ubah Assignee/Developer Task
  const handleAssigneeChange = async (taskId: number, assigneeId: number | null) => {
    try {
      const updatedTask = await taskService.assign(taskId, assigneeId);
      setProjectTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, assignee_id: assigneeId, assignee: updatedTask.assignee } : t))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal meng-assign developer');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      planning: 'bg-gray-100 text-gray-800',
      active: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${styles[status] || 'bg-gray-100'}`}>
        {status.toUpperCase().replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar />

        <main className="p-6 flex-1">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Manajemen Proyek</h1>
              <p className="text-gray-600 text-sm">Kelola proyek, status, dan breakdown task AI</p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition"
            >
              + Proyek Baru
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-10 text-gray-500">Memuat proyek...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.length === 0 ? (
                <div className="col-span-full bg-white p-8 text-center text-gray-500 rounded-lg shadow border">
                  Belum ada proyek yang terdaftar.
                </div>
              ) : (
                projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          {project.client?.name || `Client #${project.client_id}`}
                        </span>
                        {getStatusBadge(project.status)}
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{project.name}</h3>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {project.description || 'Tidak ada deskripsi.'}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleViewTasks(project)}
                          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-1.5 rounded text-xs font-semibold transition"
                        >
                          📋 Lihat Task
                        </button>
                        <button
                          onClick={() => handleOpenAiModal(project)}
                          className="w-full bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 py-1.5 rounded text-xs font-semibold transition"
                        >
                          ✨ AI Task
                        </button>
                      </div>

                      <div className="flex justify-between items-center text-xs pt-2">
                        <button
                          onClick={() => handleOpenModal(project)}
                          className="text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="text-red-600 hover:text-red-900 font-medium"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Modal List Task & Assignment */}
          {isTaskListModalOpen && selectedProject && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
              <div className="bg-white rounded-lg p-6 w-full max-w-3xl shadow-xl flex flex-col max-h-[85vh]">
                <div className="border-b pb-3 mb-4 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">Daftar Task Proyek</h2>
                    <p className="text-xs text-gray-500">{selectedProject.name}</p>
                  </div>
                  <button
                    onClick={() => setIsTaskListModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600 text-lg"
                  >
                    ✕
                  </button>
                </div>

                <div className="overflow-y-auto flex-1 pr-1">
                  {isLoadingTasks ? (
                    <div className="text-center py-8 text-gray-500">Memuat task...</div>
                  ) : projectTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 border border-dashed rounded-lg">
                      Belum ada task tersimpan di proyek ini.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {projectTasks.map((t) => (
                        <div key={t.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex flex-col md:flex-row justify-between md:items-center gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-900">{t.title}</span>
                              <span className="text-[10px] bg-gray-200 text-gray-700 font-mono px-1.5 py-0.5 rounded uppercase">
                                {t.category}
                              </span>
                            </div>
                            {t.description && (
                              <p className="text-xs text-gray-600 mb-2">{t.description}</p>
                            )}

                            <div className="text-xs text-gray-500">
                              Estimasi: <strong className="text-gray-700">{t.estimated_hours} Jam</strong>
                            </div>
                          </div>

                          {/* Controls: Dropdown Developer & Dropdown Status */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* Dropdown Assign Developer */}
                            <div className="flex flex-col">
                              <label className="text-[10px] text-gray-500 font-medium mb-0.5">Developer:</label>
                              <select
                                /* 
                                  1. Jika t.assignee_id bernilai null/undefined, value menjadi '' (Menampilkan '-- Belum Ditugaskan --')
                                  2. Jika t.assignee_id ada harganya, otomatis akan terpilih sesuai ID user 
                                */
                                value={t.assignee_id ?? ''}
                                onChange={(e) => {
                                  const val = e.target.value ? Number(e.target.value) : null;
                                  handleAssigneeChange(t.id, val);
                                }}
                                className="text-xs font-medium border border-gray-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="">-- Belum Ditugaskan --</option>
                                {users.map((u) => (
                                  <option key={u.id} value={u.id}>
                                    👤 {u.name} ({u.role})
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Dropdown Status Task */}
                            <div className="flex flex-col">
                              <label className="text-[10px] text-gray-500 font-medium mb-0.5">Status:</label>
                              <select
                                value={t.status}
                                onChange={(e) => handleTaskStatusChange(t.id, e.target.value as Task['status'])}
                                className="text-xs font-semibold border border-gray-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="todo">🟡 TO DO</option>
                                <option value="in_progress">🔵 IN PROGRESS</option>
                                <option value="review">🟣 REVIEW</option>
                                <option value="done">🟢 DONE</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t pt-3 mt-4 flex justify-end">
                  <button
                    onClick={() => setIsTaskListModalOpen(false)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-sm font-medium text-gray-800"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal CRUD Proyek */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                <h2 className="text-xl font-bold mb-4">
                  {editingProject ? 'Edit Proyek' : 'Tambah Proyek Baru'}
                </h2>
                <form onSubmit={handleSaveProject} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Klien *</label>
                    <select
                      value={projectForm.client_id}
                      onChange={(e) => setProjectForm({ ...projectForm, client_id: Number(e.target.value) })}
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="" disabled>Pilih Klien</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.company})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Proyek *</label>
                    <input
                      type="text"
                      required
                      value={projectForm.name}
                      onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Deskripsi / Brief Klien</label>
                    <textarea
                      rows={3}
                      value={projectForm.description || ''}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Deadline</label>
                    <input
                      type="date"
                      value={projectForm.deadline || ''}
                      onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={projectForm.status}
                      onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as any })}
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 border rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal AI Task Breakdown */}
          {isAiModalOpen && selectedProject && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
              <div className="bg-white rounded-lg p-6 w-full max-w-3xl shadow-xl flex flex-col max-h-[90vh]">
                <div className="border-b pb-3 mb-4 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-purple-800 flex items-center gap-2">
                      ✨ AI-Assisted Task Breakdown
                    </h2>
                    <p className="text-xs text-gray-500">Proyek: {selectedProject.name}</p>
                  </div>
                  <button
                    onClick={() => setIsAiModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Brief/Requirement Klien:
                    </label>
                    <textarea
                      rows={3}
                      value={clientBrief}
                      onChange={(e) => setClientBrief(e.target.value)}
                      placeholder="Tempel dokumen/catatan brief proyek dari klien di sini..."
                      className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateAiTasks}
                      disabled={isAiGenerating}
                      className="mt-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition flex items-center gap-2 disabled:opacity-50"
                    >
                      {isAiGenerating ? 'Memproses dengan LLM...' : 'Generate Task Suggestions'}
                    </button>
                  </div>
                  {suggestedTasks.length > 0 && (
                    <div className="mt-6">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-semibold text-gray-800">
                          Saran Task ({suggestedTasks.length})
                        </h3>
                        <span className="text-xs text-gray-500">
                          Silakan sesuaikan data task di bawah sebelum disimpan.
                        </span>
                      </div>

                      <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                        {suggestedTasks.map((task, idx) => (
                          <div
                            key={idx}
                            className="border border-purple-200 p-4 rounded-lg bg-purple-50/50 space-y-3"
                          >
                            {/* Row 1: Judul Task & Kategori */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              <div className="md:col-span-2">
                                <label className="text-[10px] text-gray-600 font-bold uppercase block">
                                  Judul Task
                                </label>
                                <input
                                  type="text"
                                  value={task.title || ''}
                                  onChange={(e) => {
                                    const updated = [...suggestedTasks];
                                    updated[idx].title = e.target.value;
                                    setSuggestedTasks(updated);
                                  }}
                                  className="w-full border rounded px-2 py-1 text-sm font-semibold bg-white"
                                  placeholder="Nama task..."
                                />
                              </div>

                              <div>
                                <label className="text-[10px] text-gray-600 font-bold uppercase block">
                                  Kategori
                                </label>
                                <select
                                  value={task.category || 'frontend'}
                                  onChange={(e) => {
                                    const updated = [...suggestedTasks];
                                    updated[idx].category = e.target.value as any;
                                    setSuggestedTasks(updated);
                                  }}
                                  className="w-full border rounded px-2 py-1 text-sm bg-white"
                                >
                                  <option value="frontend">Frontend</option>
                                  <option value="backend">Backend</option>
                                  <option value="design">Design</option>
                                  <option value="qa">QA / Testing</option>
                                  <option value="devops">DevOps</option>
                                </select>
                              </div>
                            </div>

                            {/* Row 2: Deskripsi Task */}
                            <div>
                              <label className="text-[10px] text-gray-600 font-bold uppercase block">
                                Deskripsi Task
                              </label>
                              <textarea
                                rows={2}
                                value={task.description || ''}
                                onChange={(e) => {
                                  const updated = [...suggestedTasks];
                                  updated[idx].description = e.target.value;
                                  setSuggestedTasks(updated);
                                }}
                                className="w-full border rounded p-2 text-xs bg-white"
                                placeholder="Rincian pengerjaan task..."
                              />
                            </div>

                            {/* Row 3: Estimasi Jam Kerja & Assignee (Opsional) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              <div>
                                <label className="text-[10px] text-gray-600 font-bold uppercase block">
                                  Estimasi (Jam)
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  value={task.estimated_hours || 1}
                                  onChange={(e) => {
                                    const updated = [...suggestedTasks];
                                    updated[idx].estimated_hours = Math.max(1, Number(e.target.value) || 1);
                                    setSuggestedTasks(updated);
                                  }}
                                  className="w-full border rounded px-2 py-1 text-xs bg-white"
                                />
                              </div>

                              <div>
                                <label className="text-[10px] text-gray-600 font-bold uppercase block">
                                  Assign Developer (Opsional)
                                </label>
                                <select
                                  value={task.assignee_id ? String(task.assignee_id) : ''}
                                  onChange={(e) => {
                                    const updated = [...suggestedTasks];
                                    updated[idx].assignee_id = e.target.value ? Number(e.target.value) : null;
                                    setSuggestedTasks(updated);
                                  }}
                                  className="w-full border rounded px-2 py-1 text-xs bg-white"
                                >
                                  <option value="">-- Tugaskan Nanti --</option>
                                  {users.map((u) => (
                                    <option key={u.id} value={String(u.id)}>
                                      👤 {u.name} ({u.role})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4 mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAiModalOpen(false)}
                    className="px-4 py-2 border rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveGeneratedTasks}
                    disabled={suggestedTasks.length === 0 || isSavingTasks}
                    className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 disabled:opacity-50"
                  >
                    {isSavingTasks ? 'Menyimpan...' : 'Simpan ke Daftar Task'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Projects;