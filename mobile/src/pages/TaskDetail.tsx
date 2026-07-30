import React, { useState, useEffect } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonBackButton, IonButtons, IonButton, IonBadge, IonModal,
  IonInput, IonTextarea, IonToast, IonSpinner, IonIcon
} from '@ionic/react';
import { useParams } from 'react-router-dom';
import { addOutline, timeOutline, documentTextOutline, calendarOutline } from 'ionicons/icons';
import { taskService } from '../services/task.service';
import { Task, TaskStatus } from '../types';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [hours, setHours] = useState<number>(1);
  const [note, setNote] = useState<string>('');
  const [toastMsg, setToastMsg] = useState('');

  const loadTask = async () => {
    try {
      setLoading(true);
      const data = await taskService.getTaskDetail(Number(id));
      
      // Console log untuk debugging (Bisa kamu cek di Inspect F12 -> Console)
      console.log('=== DATA TASK DARI BACKEND ===', data);
      
      setTask(data);
    } catch (err) {
      console.error('Gagal memuat detail task:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadTask();
  }, [id]);

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!task) return;
    try {
      setUpdating(true);
      const updated = await taskService.updateStatus(task.id, newStatus);
      setTask(updated);
      setToastMsg(`Status diperbarui ke ${newStatus.replace('_', ' ')}`);
    } catch (err: any) {
      setToastMsg(err.response?.data?.message || 'Gagal memperbarui status');
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveTimeLog = async () => {
    if (!task || hours <= 0) {
      setToastMsg('Masukkan jam kerja yang valid');
      return;
    }
    try {
      setUpdating(true);
      await taskService.addTimeLog(task.id, hours, note);
      setToastMsg('Log waktu berhasil dicatat!');
      setIsLogModalOpen(false);
      setNote('');
      setHours(1);
      loadTask();
    } catch (err: any) {
      setToastMsg(err.response?.data?.message || 'Gagal menyimpan log');
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !task) {
    return (
      <IonPage>
        <IonContent className="ion-padding text-center py-20">
          <IonSpinner name="crescent" color="primary" />
        </IonContent>
      </IonPage>
    );
  }

  // Mengambil daftar time log baik bertipe time_logs maupun timeLogs (Fallback)
  const logsList = task.time_logs || (task as any).timeLogs || [];
  
  // Total jam kerja yang sudah dicatat
  const totalLoggedHours = logsList.reduce((acc: number, item: any) => acc + Number(item.hours || 0), 0);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/app/tasks" />
          </IonButtons>
          <IonTitle>Detail Task #{task.id}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding" style={{ '--background': '#f8fafc' }}>
        {/* Card Header Task */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wide text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
              {task.category}
            </span>
            <IonBadge color={task.status === 'done' ? 'success' : task.status === 'in_progress' ? 'warning' : 'medium'}>
              {task.status.toUpperCase()}
            </IonBadge>
          </div>

          <h2 className="text-lg font-bold text-gray-800">{task.title}</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{task.description || 'Tidak ada deskripsi.'}</p>

          {/* Info Estimasi & Total Jam */}
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex justify-between items-center text-xs text-gray-600 mt-2">
            <div className="flex items-center gap-1.5">
              <IonIcon icon={timeOutline} className="text-indigo-600" />
              <span>Estimasi: <strong>{task.estimated_hours || 0} Jam</strong></span>
            </div>
            <div>
              <span>Terpakai: <strong className="text-indigo-600">{totalLoggedHours} Jam</strong></span>
            </div>
          </div>
        </div>

        {/* Card Ubah Status */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-4">
          <h3 className="text-xs font-bold text-gray-500 uppercase mb-3">Ubah Status Task</h3>
          <div className="grid grid-cols-2 gap-2">
            {(['todo', 'in_progress', 'review', 'done'] as TaskStatus[]).map((st) => (
              <button
                key={st}
                disabled={updating || task.status === st}
                onClick={() => handleStatusChange(st)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                  task.status === st
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {st.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Card Log Waktu Kerja */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase">Log Waktu Kerja</h3>
            <IonButton
              size="small"
              fill="outline"
              shape="round"
              onClick={() => setIsLogModalOpen(true)}
            >
              <IonIcon slot="start" icon={addOutline} />
              Log Jam
            </IonButton>
          </div>

          {logsList.length === 0 ? (
            <p className="text-xs text-gray-400 py-3 text-center border border-dashed border-gray-200 rounded-xl">
              Belum ada catatan log waktu.
            </p>
          ) : (
            <div className="space-y-2">
              {logsList.map((log: any) => (
                <div key={log.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-start">
                  <div>
                    <p className="text-xs font-semibold text-gray-800 flex items-center gap-1">
                      <IonIcon icon={documentTextOutline} className="text-gray-400" />
                      {log.note || 'Pengerjaan task'}
                    </p>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                      <IonIcon icon={calendarOutline} />
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                    +{log.hours} Jam
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Form Tambah Log */}
        <IonModal isOpen={isLogModalOpen} onDidDismiss={() => setIsLogModalOpen(false)}>
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-800">Tambah Catatan / Log Waktu</h2>

            <div>
              <label className="text-xs font-bold text-gray-600 uppercase block mb-1">Durasi Kerja (Jam)</label>
              <IonInput
                type="number"
                min="0.5"
                step="0.5"
                value={hours}
                onIonInput={(e) => setHours(Number(e.detail.value) || 0)}
                className="border rounded-xl px-3 bg-gray-50"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-600 uppercase block mb-1">Catatan Progres</label>
              <IonTextarea
                rows={3}
                value={note}
                onIonInput={(e) => setNote(e.detail.value!)}
                placeholder="Deskripsikan pekerjaan..."
                className="border rounded-xl px-3 bg-gray-50"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <IonButton expand="block" fill="outline" onClick={() => setIsLogModalOpen(false)} className="flex-1">
                Batal
              </IonButton>
              <IonButton expand="block" onClick={handleSaveTimeLog} disabled={updating} className="flex-1">
                Simpan Log
              </IonButton>
            </div>
          </div>
        </IonModal>

        <IonToast
          isOpen={!!toastMsg}
          message={toastMsg}
          duration={2500}
          onDidDismiss={() => setToastMsg('')}
        />
      </IonContent>
    </IonPage>
  );
};

export default TaskDetail;